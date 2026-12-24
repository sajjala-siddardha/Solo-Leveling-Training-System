import assert from "node:assert/strict";
import { canRefresh, isNewBundle } from "./services/releases.ts";
import { readFileSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
const path = html.match(/src="(\/assets\/index-[\w-]+\.js)"/)[1];
assert(!isNewBundle(path, html));
assert(isNewBundle("/assets/index-old.js", html));
assert(!isNewBundle(path, "<html>offline</html>"));
const ok = {
  online: true,
  visible: true,
  saved: true,
  busy: false,
  idle: 60000,
};
assert(canRefresh(ok));
for (const blocked of [
  { online: false },
  { visible: false },
  { saved: false },
  { busy: true },
  { idle: 59000 },
])
  assert(!canRefresh({ ...ok, ...blocked }));
console.log("Live entry detection and idle refresh guards passed");
