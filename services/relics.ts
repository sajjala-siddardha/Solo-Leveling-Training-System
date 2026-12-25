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
