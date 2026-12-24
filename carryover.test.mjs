import assert from "node:assert/strict";
import { applyCarryover } from "./services/carryover.ts";
import { nextStreak } from "./services/training.ts";
const data = {
  user: {
    email: "test@example.invalid",
    level: 2,
    streak: 1,
    gold: 75,
    equipment: { weapon: 12 },
    history: [{ completed: true, date: "2026-01-01" }],
  },
  inventory: [{ id: 12, name: "Blade", slot: "weapon" }],
};
const grant = {
  days: 8,
  level: 5,
  streak: 8,
  gold: 70,
  gear: [{ id: 16, slot: "weapon", bonuses: { strength: 2 } }],
};
const result = applyCarryover(data, grant, "2026-01-07");
assert.equal(result.user.email, data.user.email);
assert.equal(result.user.priorDays, 7);
assert.equal(result.user.gold, 75);
assert.equal(result.inventory[0].name, "Blade");
assert.equal(result.inventory[0].bonuses.strength, 2);
assert.equal(nextStreak(result.user, "2026-01-07"), 9);
assert.equal(nextStreak(result.user, "2026-01-08"), 1);
assert.equal(applyCarryover(result, grant, "2026-01-08"), result);
console.log("Private carryover tests passed");
