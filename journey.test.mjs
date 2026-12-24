import assert from "node:assert/strict";
import { study, scout, recall } from "./services/journey.ts";
import { army } from "./services/raids.ts";
import { stance } from "./services/stance.ts";
const u = {
  stats: { intelligence: 17 },
  campaign: { ranks: [1, 1], squad: [1], essence: 2 },
};
const active = study(u, "day", 1000);
assert.equal(study(active, "day", 600999), active);
const done = study(active, "day", 601000);
assert.equal(done.stats.intelligence, 18);
assert.equal(study(done, "day", 900000), done);
assert.equal(scout(u, 1, 1), u);
const away = scout(u, 0, 1);
assert.equal(army(away, 0), away);
assert.equal(scout(away, 0, 1800000), away);
const back = scout(away, 0, 1800001);
assert.equal(back.campaign.essence, 3);
assert.equal(back.campaign.scout, undefined);
assert.equal(scout(back, 0, 1800002).campaign.essence, 3);
const note = recall(u, "remember early workouts").user;
assert.equal(recall(note, "What do you remember?").text, "early workouts");
assert.deepEqual(recall(note, "forget my notes").user.notes, []);
const p = [];
p[11] = { x: 0.1, y: 0.5 };
p[23] = { x: 0.45, y: 0.5 };
p[25] = { x: 0.8, y: 0.5, visibility: 1 };
assert.equal(stance(16, p, 0, 640, 480).tip, "");
assert.ok(stance(10, p, 0, 640, 480).tip);
p[25].y = 0.95;
assert.ok(stance(16, p, 0, 640, 480).tip);
