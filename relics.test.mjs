import assert from "node:assert/strict";
import { activeRelic, equipRelic, finishTrial } from "./services/relics.ts";
import { build, start } from "./services/raids.ts";
const date = "2026-12-24";
const u = {
  level: 14,
  history: [],
  stats: { strength: 12, agility: 11, sense: 10, intelligence: 9, vitality: 8 },
};
const stats = (x) => build(x, {}, date);
assert.equal(activeRelic(u), undefined);
assert.equal(equipRelic(u, "night"), u);
assert.equal(equipRelic(u, "spark"), u);
assert.equal(equipRelic(u, "tide"), u);
const sun = equipRelic(u, "sun");
assert.equal(stats(sun).attack, stats(u).attack + 4);
assert.deepEqual(stats(equipRelic(sun, "")), stats(u));
const active = start(sun, 0, {}, date);
assert.equal(
  equipRelic(active, "").campaign.run.build.attack,
  stats(sun).attack,
);
const daily = {
  ...sun,
  history: [21, 22, 23].map((day) => ({
    date: "2026-12-" + day,
    completed: true,
  })),
};
const tide = equipRelic(daily, "tide");
assert.equal(stats(tide).max, stats(daily).max + 35);
assert.equal(stats(tide).attack, stats(u).attack);
const army = { ...u, campaign: { ranks: [1, 1], squad: [0] } };
assert.equal(stats(equipRelic(army, "night")).legion, stats(army).legion + 25);
const record = finishTrial(u, [320, 210, 275]);
assert.equal(record.reflexBest, 275);
assert.equal(finishTrial(record, [90, 400, 500]), record);
assert.equal(finishTrial(u, [1, 210, 300]), u);
assert.equal(finishTrial(u, [99, 300]), u);
assert.equal(stats(equipRelic(record, "spark")).initial, stats(u).initial + 1);
console.log(
  "Relic unlocks, stats, frozen battle builds and reflex records passed",
);
