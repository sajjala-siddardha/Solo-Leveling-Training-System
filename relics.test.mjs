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

import {
  upgradeRelic,
  upgradePrice,
  relicLevel,
  cast,
} from "./services/relics.ts";
import { play } from "./services/raids.ts";
const poor = { ...sun, gold: 99 };
assert.equal(upgradeRelic(poor, "sun", 1), poor);
const rich = { ...active, gold: 1750 };
assert.equal(upgradeRelic(rich, "night", 1), rich);
let saved = rich;
for (const [i, price] of [100, 250, 500, 900].entries()) {
  assert.equal(upgradePrice(saved, "sun"), price);
  const before = saved.gold;
  saved = upgradeRelic(saved, "sun", i + 1);
  assert.equal(saved.gold, before - price);
  assert.equal(relicLevel(saved, "sun"), i + 2);
  assert.equal(upgradeRelic(saved, "sun", i + 1), saved);
}
assert.equal(saved.gold, 0);
assert.equal(saved.campaign.run.relic.level, 1);
assert.equal(upgradeRelic(saved, "sun", 5), saved);
assert.equal(relicLevel(saved, "night"), 1);
const invoke = (x) => play(x, [], "Relic", date).user;
const blank = start(u, 0, {}, date);
assert.equal(invoke(blank), blank);
for (const player of [
  sun,
  tide,
  equipRelic(army, "night"),
  equipRelic(record, "spark"),
]) {
  const hunter = start(player, 0, {}, date);
  const r = hunter.campaign.run;
  r.enemy = 1000;
  r.turn = 2;
  r.hp = 7;
  const fx = cast(r.relic, r.build.attack, r.build.max, r.allies.length);
  const outcome = invoke(hunter);
  const after = outcome.campaign.run;
  assert.equal(after.enemy, 1000 - fx.damage);
  assert.equal(
    after.hp,
    7 + (player.relic === "tide" ? Math.ceil(r.build.max * 0.2) : 0),
  );
  assert.equal(after.energy, player.relic === "spark" ? 4 : r.energy);
  assert.equal(fx.hits, player.relic === "night" ? 2 : 1);
  assert.equal(invoke(outcome), outcome);
  assert.ok(
    cast({ ...r.relic, level: 5 }, r.build.attack, r.build.max, r.allies.length)
      .damage > fx.damage,
  );
  r.enemy = 1;
  assert.equal(invoke(hunter).campaign.run.relicSpent, false);
  r.enemy = 1000;
  r.hp = r.build.max - 1;
  r.energy = 5;
  const capped = invoke(hunter).campaign.run;
  assert.equal(capped.energy, 5);
  assert.equal(capped.hp, player.relic === "tide" ? r.build.max : r.hp);
}
console.log(
  "All four casts, charges, room resets, caps, level snapshots and gold prices passed",
);

import { legends, rollBoss, bossProgress } from "./services/relics.ts";
import { intent } from "./services/raids.ts";
for (const [i, l] of legends.entries()) {
  const base = {
    ...u,
    gold: 200,
    campaign: { ...army.campaign, paid: [], best: [], essence: 0 },
  };
  assert.equal(upgradeRelic(base, l.id, 1), base);
  assert.equal(rollBoss(base, i * 2, 0.099).legendary[l.id], 10);
  let hunter = base;
  for (let k = 1; k <= 10; k++) {
    const drop = rollBoss(hunter, 2 * i + (k % 2), 0.99);
    hunter = {
      ...hunter,
      campaign: { ...hunter.campaign, legendary: drop.legendary },
    };
    assert.equal(bossProgress(hunter, l.id), k);
    if (k < 10) assert.equal(equipRelic(hunter, l.id), hunter);
  }
  assert.equal(rollBoss(hunter, i * 2, 0), undefined);
  const ready = upgradeRelic(equipRelic(hunter, l.id), l.id, 1);
  assert.equal(ready.gold, 100);
  const game = start(ready, 0, {}, date);
  const run = game.campaign.run;
  assert.equal(run.relic.level, 2);
  run.hp = 1;
  run.enemy = 999;
  const after = invoke(game);
  const next = after.campaign.run;
  if (i === 0) assert.equal(next.hp, 1 + Math.ceil((999 - next.enemy) * 0.4));
  if (i === 1) {
    assert.equal(intent(next).damage, 0);
    const thaw = play(after, [], "Strike", date).user.campaign.run;
    assert.equal(thaw.hp, 1);
    assert(!thaw.frozen);
  }
  if (i === 2)
    assert.equal(
      cast(run.relic, 30, 100, 0, 49, 100).damage,
      2 * cast(run.relic, 30, 100, 0, 50, 100).damage,
    );
}
const boss = start({ ...u, gold: 0 }, 0, {}, date);
boss.campaign.legendary = { ruby: 9 };
boss.campaign.run.room = 2;
boss.campaign.run.enemy = 1;
const win = play(boss, [], "Strike", date).user;
assert.equal(win.campaign.legendary.ruby, 10);
assert.match(win.campaign.run.reward, /Crimson Fang/);
boss.campaign.paid = [date];
assert.equal(play(boss, [], "Strike", date).user.campaign.legendary.ruby, 9);
console.log(
  "Legendary rolls, guarantees, practice exclusions and powers passed",
);
