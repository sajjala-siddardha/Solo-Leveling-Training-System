import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { start, play } from "./services/raids.ts";
import { order } from "./services/commands.ts";
import { moves, routine } from "./services/training.ts";
import { catalog } from "./services/market.ts";
const user = {
  level: 14,
  stats: {
    strength: 12,
    agility: 12,
    vitality: 12,
    intelligence: 10,
    sense: 10,
  },
  history: [],
  equipment: { weapon: null },
  gold: 0,
  campaign: { squad: [0], ranks: [1], essence: 0, best: [], paid: [] },
};
const plan = routine(14),
  bag = [catalog[0], catalog[1]],
  labels = moves.map((i) => i[0]);
const ask = (s, u = user, p = plan, locked = false) =>
  order(s, u, bag, p, labels, locked, 0);
assert(ask("System").text.includes("listening"));
const equipped = ask("System, equip Dawn Fang").user;
assert.equal(equipped.equipment.weapon, bag[0].id);
assert.equal(ask("remove my sword", equipped).user.equipment.weapon, null);
assert(!ask("equip Nightpiercer").user);
assert.equal(ask("System, change squats to wall push ups").plan.items[3].id, 1);
assert.equal(ask("System set pushups to 20").plan.items[1].goal, 20);
assert(!ask("set pushups to 20", user, plan, true).plan);
assert(
  !ask("replace squats with wall push ups", user, {
    ...plan,
    items: plan.items.map((t) => ({ ...t, count: 1 })),
  }).plan,
);
assert.equal(ask("buy Dawnfang"), undefined);
const run = start(equipped, 0, { strength: 2 }, "2026-12-24", bag);
assert.deepEqual(run.campaign.run.gear, [bag[0]]);
assert.deepEqual(run.campaign.run.allies, [0]);
const swapped = ask("remove sword", run).user;
const attack = play(swapped, bag, "Strike", "2026-12-24");
assert.equal(attack.user.campaign.run.gear[0].name, "Dawnfang");
assert.equal(attack.user.campaign.run.rounds, 1);
assert.equal(run.campaign.run.rounds, 0);
const chrome = {
  storage: {
    local: {
      get: async () => state,
      set: async (v) => Object.assign(state, v),
    },
  },
  runtime: {
    onMessage: { addListener: (f) => (handler = f) },
    getURL: (x) => "chrome-extension://test/" + x,
    onStartup: { addListener() {} },
    onInstalled: { addListener() {} },
  },
  alarms: { clear() {}, create() {}, onAlarm: { addListener() {} } },
  action: { setBadgeText() {} },
  declarativeNetRequest: { updateSessionRules: (r) => (rules = r.addRules) },
};
let handler,
  rules,
  state = {};
runInNewContext(readFileSync("focus/worker.js", "utf8"), { chrome, URL, Date });
const cmd = (action, url = chrome.runtime.getURL("focus.html")) =>
  new Promise((resolve) => handler({ action }, { url }, resolve));
assert((await cmd("start")).active);
assert.equal(rules.length, 3);
assert(!(await cmd("pause")).active);
assert.equal(rules.length, 0);
await cmd("start");
await cmd("completed", "https://hunter-training-244333393.web.app/");
assert.equal(rules.length, 0);
await cmd("start");
await cmd("stop");
assert.equal(rules.length, 0);
assert.equal(
  handler({ action: "start" }, { url: "https://example.org/" }, () => {}),
  undefined,
);
console.log("Voice orders, loadout snapshot and focus session checks passed");

const short = routine(14, true);
const expanded = ask("System, add 15 push-ups", user, short).plan;
assert.deepEqual(expanded.items.at(-1), { id: 16, count: 0, goal: 15 });
assert.deepEqual(ask("drop pushups", user, expanded).plan, short);
assert(!ask("add 5 pushups", user, expanded).plan);
assert(!ask("add pushups", user, short, true).plan);
assert(
  !ask("drop pushups", user, {
    ...expanded,
    items: expanded.items.map((t) => ({ ...t, count: 1 })),
  }).plan,
);
assert(ask("equip best gear").user.equipment.weapon);
