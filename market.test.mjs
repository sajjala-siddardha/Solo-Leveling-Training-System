import { trade, catalog, price, rewards } from "./services/market.ts";
import assert from "node:assert/strict";
const date = "2026-12-24";
let u = {
    gold: 0,
    level: 1,
    equipment: { weapon: null },
    stats: { availablePoints: 0 },
  },
  items = [];
function act(action, id) {
  const result = trade(u, items, action, id, date);
  u = result.user;
  items = result.items;
}
assert.throws(() => act("buy", 1));
act("gift", -1);
assert.throws(() => act("gift", -1));
assert.equal(items.length, 2);
let sword = items[0].id;
act("equip", sword);
assert.equal(u.equipment.weapon, sword);
assert.throws(() => act("sell", sword));
act("use", items[1].id);
assert.equal(rewards(u, items[0].bonuses).xp, 202);
u = { ...u, gold: 10000 };
assert.throws(() => act("buy", 12));
assert.throws(() => act("buy", 1));
for (let i = 0; i < 3; i++) act("upgrade", sword);
assert.equal(items[0].bonuses.strength, 5);
assert.equal(catalog[0].bonuses.strength, 2);
assert.throws(() => act("upgrade", sword));
act("equip", sword);
act("sell", sword);
assert.equal(items.length, 0);
u = { ...u, level: 15 };
const deal = catalog.find((i) => price(i, date) < i.price);
const before = u.gold;
act("buy", deal.id);
assert.equal(u.gold, before - price(deal, date));
act("buy", 15);
act("use", items.at(-1).id);
assert.equal(u.stats.availablePoints, 1);
console.log("Market checks passed");
