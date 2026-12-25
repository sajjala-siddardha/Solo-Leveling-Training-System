import type { User } from "../types";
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
    default:
      throw Error("Unknown relic");
  }
}
export function describePower(id: string, level: number) {
  const p = power(id, level);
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
) {
  const p = power(relic.id, relic.level);
  const hits = relic.id === "night" ? 1 + allies : 1;
  return {
    name: p.name,
    damage: Math.ceil((attack * p.percent) / 100) * hits,
    heal: Math.ceil((max * p.heal) / 100),
    energy: p.energy,
    hits,
  };
}
