import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const [port = "3195", label = "local"] = process.argv.slice(2);
assert.match(port, /^\d+$/);
assert.match(label, /^[a-zA-Z0-9_-]+$/);
// Isolated headless Chrome, no extra packages. Only the local build under test is loaded.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { cpus, tmpdir } from 'node:os';

// Record background load before Chrome starts so outliers are easier to recognize.
function hostTime() {
  let total = 0, idle = 0;
  for (const { times } of cpus()) {
    idle += times.idle;
    for (const time of Object.values(times)) total += time;
  }
  return { total, idle };
}
const before = hostTime();
await new Promise(resolve => setTimeout(resolve, 2000));
const after = hostTime();
const hostBusyPercent = Math.round(100 * (1 - (after.idle - before.idle) / (after.total - before.total)));
console.log('Host CPU before test', hostBusyPercent, '%');

mkdirSync('.bench', { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'kehad-perf-'));
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless', '--remote-debugging-port=0', '--user-data-dir=' + profile,
   '--no-first-run', '--no-default-browser-check', '--mute-audio', 'about:blank'],
  {windowsHide: true, stdio: ['ignore','ignore','pipe']});
const timer = setTimeout(() => { chrome.kill(); process.exit(1); }, 420000);
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    chrome.once('error', reject);
    chrome.once('exit', code => reject(Error('Chrome exited ' + code)));
    chrome.stderr.on('data', data => {
      const match = String(data).match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/\S+)/);
      if (match) resolve(match[1]);
    });
  });
  socket = new WebSocket(endpoint);
  await once(socket,'open');
  let seq = 0, sessionId;
  const pending = new Map();
  socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.method === 'Runtime.exceptionThrown') console.error(message.params.exceptionDetails.exception?.description);
    if (!pending.has(message.id)) return;
    const {resolve,reject} = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(Error(message.error.message));
    else resolve(message.result);
  };
  function send(method, params = {}) {
    return new Promise((resolve,reject) => {
      pending.set(++seq, {resolve,reject});
      socket.send(JSON.stringify({id:seq, method, params, sessionId}));
    });
  }
  const {targetId} = await send('Target.createTarget', {url:'about:blank'});
  ({sessionId} = await send('Target.attachToTarget', {targetId,flatten:true}));
  const evaluate = async fn => {
    const r = await send('Runtime.evaluate', {expression:'('+fn+')()',returnByValue:true,awaitPromise:true});
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  const wait = async fn => {
    const end = Date.now()+150000;
    while (Date.now()<end) {
      if (await evaluate(fn)) return;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    throw Error('Timeout: '+fn+' '+await evaluate(()=>document.body.innerText.slice(0,150)));
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,mobile:true,deviceScaleFactor:2});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  await send("Network.emulateNetworkConditions", {
    offline: false, latency: 150, downloadThroughput: 1600000/8,
    uploadThroughput: 750000/8, connectionType: "cellular4g",
  });
  const instrument = () => {
    window.sample = { tasks: [], frames: [], start: 0 };
    new PerformanceObserver(list => {
      for (const t of list.getEntries()) window.sample.tasks.push([t.startTime, t.duration]);
    }).observe({ type: "longtask", buffered: true });
    const observer = new MutationObserver(() => {
      if (document.querySelector('.scene-loader[data-ready="true"]')) {
        window.sample.ready = performance.now();
        observer.disconnect();
      }
    });
    observer.observe(document, {subtree: true, childList: true, attributes: true, attributeFilter: ["data-ready"]});
  };
  await send('Page.addScriptToEvaluateOnNewDocument',{source:'('+instrument+')()'});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/3d'});
  await wait(() => window.sample?.ready || document.querySelector(".scene-status h1"));
  assert.ok(await evaluate(() => window.sample.ready), "WebGL scene failed to initialize");
  console.log(label, "scene ready ms", await evaluate(() => window.sample.ready));
  await wait(()=>document.querySelector('.picker .go') !== null);
  await evaluate(()=>document.querySelector('.picker .go').click());
  await wait(()=>!document.querySelector('.picker'));
  await evaluate(() => {
    const s = window.sample;
    s.start = performance.now();
    function tick(t) {
      if (t > s.start) s.frames.push(t);
      if (t - s.start < 8000) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'});
  await wait(() => performance.now() - window.sample.start > 4000);
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'});
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft'});
  await wait(() => window.sample.frames.at(-1) - window.sample.start >= 8000);
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft'});
  const result = await evaluate(() => {
    const { ready, tasks, frames, start } = window.sample;
    const gaps = frames.slice(1).map((t,i) => t-frames[i]).sort((a,b)=>a-b);
    const canvas = document.querySelector(".tour canvas");
    return {
      sceneReadyMs: Math.round(ready), sceneWidth: canvas.width,
      startupBlockingMs: tasks.filter(([t]) => t < ready).reduce((n,[,d]) => n + Math.max(0,d-50),0),
      movementLongTasks: tasks.filter(([t])=>t>=start && t<=frames.at(-1)).length,
      frames: frames.length, frameP95Ms: Math.round(gaps[Math.floor(gaps.length*.95)]),
      fps: +(1000*(frames.length-1)/(frames.at(-1)-frames[0])).toFixed(1),
      jsTransfer: performance.getEntriesByType("resource").filter(r=>r.name.includes(".js")).reduce((n,r)=>n+r.transferSize,0),
    };
  });
  result.hostBusyPercent = hostBusyPercent;
  console.log(label, result);
  writeFileSync(".bench/"+label+".json", JSON.stringify(result,null,2));
} finally {
  clearTimeout(timer);
  socket?.close();
  chrome.kill();
}

