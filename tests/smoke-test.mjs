import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const [indexHtml, appJs, stylesCss, readme] = await Promise.all([
  readFile(new URL("../index.html", import.meta.url), "utf8"),
  readFile(new URL("../src/app.js", import.meta.url), "utf8"),
  readFile(new URL("../src/styles.css", import.meta.url), "utf8"),
  readFile(new URL("../README.md", import.meta.url), "utf8")
]);

assert.match(indexHtml, /Multi-Brain Dungeon Command Center/);
assert.match(indexHtml, /id="agentLayer"/);
assert.match(indexHtml, /type="module" src="\.\/src\/app\.js"/);

for (const agentId of ["leader", "research", "strategy", "copy", "automation", "qa"]) {
  assert.match(appJs, new RegExp(`id: "${agentId}"`), `Missing agent definition for ${agentId}`);
}

for (const room of ["command-room", "library-room", "war-room", "scribe-room", "forge-room", "gate-room"]) {
  assert.match(indexHtml, new RegExp(room), `Missing room markup for ${room}`);
}

assert.match(appJs, /function buildMissionPlan/);
assert.match(appJs, /function buildFinalPlan/);
assert.match(stylesCss, /\.agent-token/);
assert.match(readme, /npm run dev/);

console.log("Smoke test passed: visual multi-agent MVP files are present.");
