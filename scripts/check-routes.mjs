import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Check the HTML and initial assets emitted by a production Next build.
function readRoute(file) {
  const html = readFileSync(`.next/server/app/${file}.html`, "utf8");
  const paths = [...html.matchAll(/(?:src|href)="\/_next\/(static\/[^"?]+)"/g)]
    .map(([, path]) => path);
  const bundle = (suffix) => [...new Set(paths)]
    .filter((path) => path.endsWith(suffix))
    .map((path) => readFileSync(`.next/${path}`, "utf8"))
    .join("\n");
  const css = bundle(".css");
  const js = bundle(".js");
  assert.ok(css && js, `Expected CSS and JS for ${file}`);
  return { html, css, js };
}

const home = readRoute("index");
const scene = readRoute("3d");

assert.match(home.html, /class="theme-2d"/);
assert.match(home.html, /href="\/3d"/);
assert.match(home.html, /id="heroWavesCanvas"/);
assert.match(home.html, /class="neighborhood"/);
for (const route of [home, scene]) {
  assert.match(route.html, /class="mode-veil"/);
  assert.match(route.css, /\.mode-veil/);
}
assert.doesNotMatch(home.html, /\/sfx\/|Select your explorer/);
assert.match(home.css, /\.hero-creative/);
// Both directions of the transition share a transform origin rule in mode.css.
assert.doesNotMatch(home.css, /\.theme-3d(?! \.mode-veil\b)|--tw-ring-offset-width|\.dock\b/);
assert.doesNotMatch(home.js, /WebGLRenderer|THREE\.WebGL|Select your explorer|\/sfx\//);

assert.match(scene.html, /class="theme-3d"/);
assert.match(scene.html, /Loading 3D portfolio/);
assert.doesNotMatch(scene.html, /<canvas|id="heroWavesCanvas"/);
assert.match(scene.css, /\.theme-3d/);
assert.match(scene.css, /\.dock\b/);
assert.doesNotMatch(scene.css, /\.theme-2d(?! \.mode-veil\b)|\.hero-creative/);

console.log("Both routes passed production asset isolation checks.");

