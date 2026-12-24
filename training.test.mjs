import assert from "node:assert/strict";
import {
  daily,
  counter,
  focuses,
  unlocked,
  pool,
  dayKey,
} from "./services/training.ts";
let runs = 0;
for (const level of [1, 4, 5, 9, 10, 19, 20, 100])
  for (const focus of focuses)
    for (const size of [3, 4, 5, 6]) {
      let last = "";
      for (let i = 0; i < 31; i++) {
        const date = dayKey(new Date(2026, 11, i + 1));
        const plan = daily(date, level, focus, size);
        const ids = plan.items.map((t) => t.id);
        assert.equal(new Set(ids).size, size);
        assert.ok(ids.every((id) => pool(unlocked(level), focus).includes(id)));
        assert.notEqual(ids.join(), last);
        last = ids.join();
        runs++;
      }
    }
function count(angles, raise = false) {
  const check = counter();
  return angles.filter((a, i) => check(a, 1000 + i * 150, raise)).length;
}
assert.equal(count([165, 165, 92, 90, 160, 161, 165, 165]), 1);
assert.equal(count([165, 165, 92, 90, NaN, 165, 165]), 0);
assert.equal(count([170, 170, 90, 160, 170]), 0);
assert.equal(count([5, 5, 90, 90, 5, 5], true), 1);
assert.equal(count([90, 90, 160, 160]), 0);
console.log(runs, "daily plans and 5 motion sequences passed");
