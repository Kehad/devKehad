import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { DatabaseSync } from "node:sqlite";

// Run against a separate production process. Never submit fixtures to the live giveaway.
const file = join(mkdtempSync(join(tmpdir(), "kehad-quest-")), "fixture.sqlite");
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start",
  "-H", "127.0.0.1", "-p", "0"], {
  env: { ...process.env, GIVEAWAY_DB: file, WHATSAPP_ACCESS_TOKEN: "", NO_COLOR: "1" },
  stdio: ["ignore", "pipe", "inherit"], windowsHide: true,
});

async function run() {
  const url = await new Promise((resolve, reject) => {
    server.once("exit", () => reject(new Error("Test server failed to start")));
    server.stdout.on("data", chunk => {
      const local = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/);
      if (local) resolve(local[0] + "/api/giveaway");
    });
  });
  for (let n = 0; n < 30; n++) {
    try { if ((await fetch(url)).ok) break; } catch { /* booting */ }
    await delay(250);
  }
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    const post = async (data, cookie = "") => {
      const res = await fetch(url, { method: "POST", headers: {
        "content-type": "application/json", cookie,
      }, body: JSON.stringify(data) });
      assert.equal(res.status, 200);
      return { data: await res.json(), cookie: res.headers.get("set-cookie")?.split(";")[0] };
    };

    const start = async () => {
      const { cookie, data } = await post({ action: "start" });
      assert.ok(data.quest && cookie && !data.quest.solution);
      const token = cookie.split("=")[1];
      const attempt = db.prepare("SELECT solution FROM attempts WHERE token=?").get(token);
      const correct = JSON.parse(attempt.solution);
      return async (phone, answers = correct) =>
        (await post({ action: "finish", phone, answers }, cookie)).data;
    };

    const bad = await start();
    assert.match((await bad("+12025550101", [])).message, /answers/);
    assert.match((await bad("+12025550101")).message, /expired/);
    assert.match((await (await start())("not a number")).message, /valid/);
    const first = await start();
    const { winner } = await first("08012345678");
    assert.equal(winner.rank, 1);
    assert.match(winner.reference, /^[0-9A-F]{12}$/);
    assert.ok(!("link" in winner) && !("phone" in winner));
    assert.equal(db.prepare("SELECT phone FROM winners WHERE rank = 1").get().phone, "+2348012345678");
    assert.deepEqual((await first("08012345678")).winner, winner);
    assert.match((await (await start())("+234 801 234 5678")).message, /already/);

    const participants = await Promise.all(Array.from({ length: 10 }, start));
    const results = await Promise.all(participants.map((finish, i) => finish("+1202555010" + i)));
    const ranks = results.filter(r => r.winner).map(r => r.winner.rank).sort();
    assert.deepEqual(ranks, [2, 3, 4, 5]);
    assert.deepEqual((await post({ action: "start" })).data, { count: 5 });
    assert.deepEqual(await (await fetch(url)).json(), { count: 5 });
    assert.equal(db.prepare("SELECT count(DISTINCT phone) AS n FROM winners").get().n, 5);
    assert.equal(db.prepare("SELECT count(*) AS n FROM notifications WHERE accepted IS NULL").get().n, 5);
    console.log("Passed invalid entry, replay, duplicate, simultaneous finish, five-place cap and public privacy checks.");
  } finally {
    db.close();
  }
}

const timeout = setTimeout(() => server.kill(), 120000);
try { await run(); } finally { clearTimeout(timeout); server.kill(); }
