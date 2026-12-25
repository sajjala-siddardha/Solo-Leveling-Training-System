import type { User } from "../types";
export const legends = [
  {
    id: "ruby",
    name: "Crimson Fang",
    color: "#ff597e",
    goal: "Cinder Hollow or Glass Crypt",
    effect: "Drain 40% of damage dealt",
  },
  {
    id: "frost",
    name: "Winter Crown",
    color: "#95bcff",
    goal: "Thorn Chapel or Violet Rift",
    effect: "Freeze the enemy for another turn",
  },
  {
    id: "void",
    name: "Eclipse Eye",
    color: "#ffd573",
    goal: "Sunken Forge or Night Spire",
    effect: "Double damage below half enemy HP",
  },
];
export const forms = ["Shard", "Faceted", "Winged", "Crowned", "Ascendant"];
export function bossProgress(u: User, id: string) {
  return u.campaign?.legendary?.[id] ?? 0;
}
export function rollBoss(u: User, gate: number, roll: number) {
  const relic = legends[Math.floor(gate / 2)];
  const count = bossProgress(u, relic.id);
  if (count >= 10) return;
  const found = count >= 9 || roll < 0.1;
  return {
    legendary: { ...u.campaign?.legendary, [relic.id]: found ? 10 : count + 1 },
    text: found
      ? "★ Legendary drop · " + relic.name + " unlocked in the Vault"
      : relic.name + " · " + (count + 1) + "/10 clears",
  };
}
export function collection(u: User) {
  const clears = new Set(
    u.history.filter((h) => h.completed).map((h) => h.date),
  ).size;
  const army = u.campaign?.ranks.filter(Boolean).length ?? 0;
  return [
    {
      id: "sun",
      name: "Sunstone",
      color: "#ffb855",
      effect: "+4 attack",
      goal: "Reach level 5",
      value: u.level,
      target: 5,
    },
    {
      id: "tide",
      name: "Tideglass",
      color: "#50deff",
      effect: "+35 health",
      goal: "Clear 3 daily quests",
      value: clears,
      target: 3,
    },
    {
      id: "night",
      name: "Nightfall",
      color: "#c997ff",
      effect: "+25 legion damage",
      goal: "Recruit 2 shadows",
      value: army,
      target: 2,
    },
    {
      id: "spark",
      name: "Stormheart",
      color: "#63f5b8",
      effect: "+1 starting energy",
      goal: "Finish the reflex trial",
      value: u.reflexBest ? 1 : 0,
      target: 1,
    },
    ...legends.map((l) => ({ ...l, target: 10, value: bossProgress(u, l.id) })),
  ];
}
export function activeRelic(u: User) {
  return collection(u).find((x) => x.id === u.relic && x.value >= x.target);
}
export function equipRelic(u: User, id: string) {
  const next = { ...u, relic: id };
  return !id || activeRelic(next) ? next : u;
}
export function finishTrial(u: User, times: number[]) {
  if (
    times.length !== 3 ||
    times.some((n) => !Number.isFinite(n) || n < 80 || n > 10000)
  )
    return u;
  const score = times.slice().sort((a, b) => a - b)[1];
  return u.reflexBest && u.reflexBest <= score
    ? u
    : { ...u, reflexBest: score };
}

const prices = [100, 250, 500, 900];
export function relicLevel(u: User, id: string) {
  const n = u.relicLevels?.[id];
  return n && Number.isInteger(n) && n >= 1 && n <= 5 ? n : 1;
}
export function upgradePrice(u: User, id: string) {
  return prices[relicLevel(u, id) - 1] ?? 0;
}
export function upgradeRelic(u: User, id: string, expected: number) {
  const cost = upgradePrice(u, id);
  if (
    !cost ||
    !Number.isFinite(u.gold) ||
    u.gold < cost ||
    expected !== relicLevel(u, id) ||
    !collection(u).some((r) => r.id === id && r.value >= r.target)
  )
    return u;
  return {
    ...u,
    gold: u.gold - cost,
    relicLevels: { ...u.relicLevels, [id]: expected + 1 },
  };
}
export function power(id: string, level: number) {
  const step = level - 1;
  switch (id) {
    case "sun":
      return {
        name: "Solar Flare",
        percent: 165 + 25 * step,
        heal: 0,
        energy: 0,
      };
    case "tide":
      return {
        name: "Rising Tide",
        percent: 55 + 10 * step,
        heal: 20 + 5 * step,
        energy: 0,
      };
    case "night":
      return {
        name: "Phantom Rush",
        percent: 62 + 10 * step,
        heal: 0,
        energy: 0,
      };
    case "spark":
      return {
        name: "Thunderbolt",
        percent: 90 + 15 * step,
        heal: 0,
        energy: Math.min(5, 2 + step),
      };
    case "ruby":
      return {
        name: "Blood Moon",
        percent: 150 + 24 * step,
        heal: 0,
        energy: 0,
      };
    case "frost":
      return {
        name: "Glacial Prison",
        percent: 130 + 22 * step,
        heal: 0,
        energy: 0,
      };
    case "void":
      return {
        name: "Event Horizon",
        percent: 145 + 25 * step,
        heal: 0,
        energy: 0,
      };
    default:
      throw Error("Unknown relic");
  }
}
export function describePower(id: string, level: number) {
  const p = power(id, level);
  const rare = legends.find((x) => x.id === id);
  if (rare) return p.percent + "% attack · " + rare.effect;
  return (
    p.percent +
    "% attack" +
    (id === "night"
      ? " per hit · 1 hit + 1 per shadow"
      : p.heal
        ? " · heal " + p.heal + "% max HP"
        : p.energy
          ? " · +" + p.energy + " energy"
          : " · single impact")
  );
}
export function captureRelic(u: User) {
  const r = activeRelic(u);
  if (!r) return;
  return { id: r.id, name: r.name, color: r.color, level: relicLevel(u, r.id) };
}
export function cast(
  relic: NonNullable<ReturnType<typeof captureRelic>>,
  attack: number,
  max: number,
  allies: number,
  enemy = Infinity,
  enemyMax = 0,
) {
  const p = power(relic.id, relic.level);
  const hits = relic.id === "night" ? 1 + allies : 1;
  const damage =
    Math.ceil((attack * p.percent) / 100) *
    hits *
    (relic.id === "void" && enemy * 2 < enemyMax ? 2 : 1);
  return {
    name: p.name,
    damage,
    heal:
      relic.id === "ruby"
        ? Math.ceil(Math.min(enemy, damage) * 0.4)
        : Math.ceil((max * p.heal) / 100),
    energy: p.energy,
    hits,
  };
}
