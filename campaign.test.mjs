import assert from "node:assert/strict";
import {
  play,
  start,
  build,
  army,
  unlocked,
  intent,
  campaign,
  gates,
} from "./services/raids.ts";
import {
  logRep,
  autoClear,
  nextStreak,
  routine,
  counter,
  moves,
} from "./services/training.ts";
import { trade } from "./services/market.ts";
const date = "2026-12-24";
let u = {
  level: 1,
  stats: {
    strength: 10,
    sense: 10,
    agility: 10,
    intelligence: 10,
    vitality: 10,
  },
  history: [],
  equipment: {},
  gold: 0,
  streak: 0,
};
let bag = [];
assert(!unlocked(u, 1));
assert.equal(start(u, 1, {}, date), u);
assert.equal(
  build(u, { strength: 4 }, date).attack,
  build(u, {}, date).attack + 4,
);
let plan = routine(14);
assert.deepEqual(
  plan.items.map((t) => t.goal),
  [10, 100, 10, 10, 10],
);
for (let i = 0; i < plan.items.length; i++) {
  const t = plan.items[i],
    check = counter();
  assert(moves[t.id][2]);
  let time = 1000;
  for (let k = 0; k < t.goal; k++)
    for (let angle of [170, 170, 85, 85, 170, 170]) {
      if (check(angle, time)) plan = logRep(plan, i, 1, true);
      time += 160;
    }
  if (i < 4) assert(!autoClear(plan, true));
}
assert(autoClear(plan, true));
assert.equal(plan.items[1].cameraCount, 100);
assert(!autoClear(logRep(plan, 1, -1), false));
assert.equal(
  build({ ...u, history: [{ date, completed: true, plan }] }, {}, date).sets,
  5,
);
assert.equal(
  nextStreak(
    { history: [{ date: "2026-12-23", completed: true }], streak: 6 },
    date,
  ),
  7,
);
assert.equal(
  nextStreak(
    { history: [{ date: "2026-12-22", completed: true }], streak: 6 },
    date,
  ),
  1,
);
let reward = trade(u, bag, "daily", 0, date);
assert.throws(() => trade(reward.user, reward.items, "daily", 0, date));
assert.equal(
  trade({ ...u, weeklyChests: 1 }, [], "weekly", 0, date).user.weeklyChests,
  0,
);
assert.throws(() => trade(u, [], "weekly", 0, date));
function turn(m) {
  const next = play(u, bag, m, date);
  u = next.user;
  bag = next.bag;
}
for (let i = 0; i < 6; i++) {
  const points = (gates[i][5] - 1) * 3;
  u = {
    ...u,
    level: gates[i][5],
    stats: {
      strength: 10 + Math.floor(points / 3),
      vitality: 10 + Math.floor(points / 3),
      intelligence: 10 + Math.floor(points / 3),
      agility: 10,
      sense: 10,
    },
  };
  const gear = i
    ? { strength: i * 3, agility: i * 2, vitality: i * 3, intelligence: i * 2 }
    : {};
  for (let loop = 0; loop < 2; loop++) {
    const before = u.gold;
    u = start(u, i, gear, date);
    for (let j = 0; j < 120 && !u.campaign.run.result; j++) {
      const r = u.campaign.run,
        a = intent(r);
      turn(
        r.enemy <= r.build.attack && !a.barrier
          ? "Strike"
          : a.label === "Heavy blow"
            ? "Guard"
            : r.energy === 5 && r.build.legion
              ? "Legion"
              : r.energy >= 3
                ? "Burst"
                : "Strike",
      );
    }
    const run = u.campaign.run;
    assert.equal(run.result, "Victory", gates[i][0]);
    assert.equal(bag.length, i + 1);
    assert(loop ? u.gold === before : u.gold > before);
    assert.equal(play(u, bag, "Strike", date).user, u);
    assert(u.campaign.squad.length <= 3);
  }
}
u = army(u, 0, true);
assert.equal(campaign(u).ranks[0], 2);
assert.equal(u.history.length, 0);
u = start(u, 5, {}, date);
turn("Strike");
bag = [...bag, { id: 123, name: "Insight Elixir" }];
turn("Elixir");
assert(!bag.some((i) => i.id === 123));
console.log(
  "All six gates, daily rewards, equipment, weekly streak, camera completion and shadow tests passed",
);
