import type { InventoryItem as Item } from "./inventoryService";
import type { User, Stats } from "../types";
type Rarity = Item["rarity"];
type Slot = NonNullable<Item["slot"]>;
type Entry = Item & { price: number; level: number };
function gear(
  id: number,
  name: string,
  slot: Slot,
  rarity: Rarity,
  price: number,
  level: number,
  bonuses: Partial<Stats>,
  desc: string,
): Entry {
  return {
    id,
    name,
    slot,
    type: slot === "rune" ? "rune" : "gear",
    rarity,
    price,
    level,
    bonuses,
    desc,
  };
}
export const catalog: Entry[] = [
  gear(
    1,
    "Dawnfang",
    "weapon",
    "Common",
    350,
    1,
    { strength: 2 },
    "A light blade issued to new hunters.",
  ),
  gear(
    2,
    "Ashguard",
    "armor",
    "Common",
    420,
    1,
    { vitality: 3 },
    "Iron scales recovered from a ruined gate.",
  ),
  gear(
    3,
    "Windstep",
    "boots",
    "Rare",
    680,
    1,
    { agility: 4 },
    "Woven from the silk of a storm moth.",
  ),
  gear(
    4,
    "Veil of Dusk",
    "cloak",
    "Rare",
    750,
    2,
    { sense: 3, agility: 2 },
    "A mantle that bends the evening light.",
  ),
  gear(
    5,
    "Frostbite",
    "gloves",
    "Rare",
    820,
    2,
    { strength: 3, vitality: 2 },
    "Cold steel with a heart of ice.",
  ),
  gear(
    6,
    "Oracle Eye",
    "necklace",
    "Epic",
    1450,
    3,
    { sense: 5, intelligence: 3 },
    "A crystal that remembers every gate.",
  ),
  gear(
    7,
    "Ember Signet",
    "ring1",
    "Rare",
    900,
    2,
    { strength: 3, sense: 2 },
    "The seal of a fallen fire guild.",
  ),
  gear(
    8,
    "Moon Band",
    "ring2",
    "Epic",
    1600,
    4,
    { agility: 4, intelligence: 5 },
    "A sliver of starlight set in silver.",
  ),
  gear(
    9,
    "Echo Stone",
    "rune",
    "Epic",
    1800,
    4,
    { intelligence: 7, sense: 3 },
    "A rune that resonates with your training.",
  ),
  gear(
    10,
    "Nightpiercer",
    "weapon",
    "Epic",
    2150,
    5,
    { strength: 9, agility: 3 },
    "An obsidian blade drawn from a silent vault.",
  ),
  gear(
    11,
    "Eclipse Plate",
    "armor",
    "Legendary",
    4200,
    8,
    { vitality: 14, strength: 6 },
    "Forged at the edge of an eclipse.",
  ),
  gear(
    12,
    "Sovereign Edge",
    "weapon",
    "Legendary",
    6000,
    10,
    { strength: 16, agility: 8 },
    "A blade that casts two shadows.",
  ),
  gear(
    13,
    "Astral Core",
    "rune",
    "Legendary",
    5400,
    12,
    { intelligence: 14, sense: 9 },
    "An ancient star sealed in a crystal.",
  ),
  {
    id: 14,
    name: "Insight Elixir",
    type: "potion",
    rarity: "Rare",
    price: 300,
    level: 1,
    desc: "Use here for +50 XP on your next daily clear, or keep it to heal 45% in combat.",
  },
  {
    id: 15,
    name: "Guild Cache",
    type: "box",
    rarity: "Epic",
    price: 1100,
    level: 2,
    desc: "Contains a guaranteed stat point. Open in your item box, then allocate it in Status.",
  },
];
export const gift: Item = {
  id: -1,
  name: "Awakening Chest",
  type: "box",
  rarity: "Rare",
  desc: "Your welcome gift. Contains Dawnfang and an Insight Elixir.",
};
export function price(item: Entry, date: string) {
  return item.id === 1 + (Math.floor(Date.parse(date) / 86400000) % 9)
    ? Math.floor(item.price * 0.7)
    : item.price;
}
export function enhanceCost(i: Item) {
  return 300 * ((i.upgrade || 0) + 1);
}
export function rewards(user: User, bonus: Partial<Stats>) {
  const power = Object.values(bonus).reduce((s, n) => s + (n || 0), 0);
  return {
    xp: 150 + (user.elixir ? 50 : 0) + Math.min(50, power),
    gold: 1000 + Math.min(500, power * 5),
    power,
  };
}
export function trade(
  user: User,
  bag: Item[],
  action:
    "buy" | "equip" | "use" | "upgrade" | "sell" | "gift" | "daily" | "weekly",
  id: number,
  date: string,
) {
  let u = { ...user, equipment: { ...user.equipment } },
    items = [...bag],
    message = "";
  let next = Math.max(Date.now(), ...bag.map((i) => i.id)) + 1;
  function give(entry: Entry) {
    const { price, level, ...item } = entry;
    items.push({ ...item, id: next++, basePrice: price });
  }
  function pay(amount: number) {
    if (u.gold < amount)
      throw Error("Earn " + (amount - u.gold) + " more gold to continue.");
    u.gold -= amount;
  }
  if (action === "daily") {
    if (u.chestDay === date) throw Error("Already opened today.");
    u.chestDay = date;
    const amount = 80 + (Math.floor(Date.parse(date) / 86400000) % 5) * 20;
    u.gold += amount;
    give(catalog[13]);
    message = "Daily chest · +" + amount + " G and one Insight Elixir";
  } else if (action === "weekly") {
    if (!u.weeklyChests)
      throw Error("Complete seven consecutive training days.");
    u.weeklyChests--;
    u.gold += 1500;
    give(catalog[14]);
    message = "Seven-day bonus · 1,500 G and a Guild Cache";
  } else if (action === "gift") {
    if (u.giftClaimed) throw Error("Chest already opened.");
    u.giftClaimed = true;
    give(catalog[0]);
    give(catalog[13]);
    message = "Dawnfang and Insight Elixir acquired!";
  } else if (action === "buy") {
    const item = catalog.find((e) => e.id === id);
    if (!item || u.level < item.level) throw Error("Item locked.");
    if (item.slot && items.some((i) => i.name === item.name))
      throw Error("Already owned.");
    pay(price(item, date));
    give(item);
    message = item.name + " acquired. Open Item Box to use it.";
  } else {
    const item = items.find((e) => e.id === id);
    if (!item) throw Error("Item unavailable.");
    const equipped = Object.values(u.equipment).includes(id);
    if (action === "equip" && item.slot) {
      u.equipment[item.slot] = equipped ? null : id;
      message = item.name + (equipped ? " removed." : " equipped.");
    } else if (action === "upgrade" && item.slot && item.bonuses) {
      const rank = item.upgrade || 0;
      if (rank >= 3) throw Error("Maximum enhancement.");
      pay(enhanceCost(item));
      const bonuses = Object.fromEntries(
        Object.entries(item.bonuses).map(([k, v]) => [k, v + 1]),
      );
      items = items.map((i) =>
        i.id === id ? { ...item, bonuses, upgrade: rank + 1 } : i,
      );
      message = item.name + " enhanced to +" + (rank + 1);
    } else if (action === "sell") {
      if (equipped) throw Error("Unequip first.");
      const value = Math.floor((item.basePrice || 100) * 0.4);
      u.gold += value;
      items = items.filter((i) => i.id !== id);
      message = "Sold " + item.name + " for " + value + " G.";
    } else if (action === "use" && !item.slot) {
      if (item.name === "Insight Elixir") {
        if (u.elixir) throw Error("Elixir already active.");
        u.elixir = true;
        message = "+50 XP on your next clear.";
      } else if (item.name === "Guild Cache") {
        u.stats = { ...u.stats, availablePoints: u.stats.availablePoints + 1 };
        message = "Stat point acquired.";
      } else throw Error("This is a collectible.");
      items = items.filter((i) => i.id !== id);
    } else throw Error("Action unavailable.");
  }
  return { user: u, items, message };
}
