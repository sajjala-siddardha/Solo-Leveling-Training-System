import { activeRelic, captureRelic, cast, rollBoss } from "./relics.ts";
import type { User, Stats } from "../types";
import type { InventoryItem } from "./inventoryService";
export const gates = [
  [
    "Cinder Hollow",
    "Ash Ram",
    "Rauk",
    "Fury",
    "#ff9766",
    1,
    95,
    13,
    "SSHB",
    "Ember Fang",
    "weapon",
    "strength",
  ],
  [
    "Glass Crypt",
    "Bell Witch",
    "Neris",
    "Mend",
    "#60e4ff",
    3,
    170,
    21,
    "SHBS",
    "Tideglass",
    "necklace",
    "intelligence",
  ],
  [
    "Thorn Chapel",
    "Iron Hart",
    "Briar",
    "Ward",
    "#88fbbb",
    5,
    275,
    29,
    "HSSB",
    "Briarplate",
    "armor",
    "vitality",
  ],
  [
    "Violet Rift",
    "Hollow Raven",
    "Vey",
    "Focus",
    "#ae98ff",
    8,
    390,
    34,
    "SHSBH",
    "Riftstep",
    "boots",
    "agility",
  ],
  [
    "Sunken Forge",
    "Golden Maw",
    "Orum",
    "Fury",
    "#ffd067",
    12,
    550,
    39,
    "BHSBH",
    "Furnace Fist",
    "gloves",
    "strength",
  ],
  [
    "Night Spire",
    "Star Eater",
    "Nyxar",
    "Mend",
    "#ff85bc",
    20,
    805,
    49,
    "SHBHHS",
    "Midnight Seal",
    "rune",
    "sense",
  ],
] as const;
export type Move = "Relic" | "Strike" | "Guard" | "Burst" | "Legion" | "Elixir";
export type Run = {
  frozen?: boolean;
  relic?: ReturnType<typeof captureRelic>;
  relicSpent?: boolean;
  gear?: InventoryItem[];
  allies?: number[];
  gate: number;
  room: number;
  turn: number;
  rounds: number;
  hp: number;
  enemy: number;
  energy: number;
  log: string[];
  build: ReturnType<typeof build>;
  result?: "Victory" | "Defeat";
  reward?: string;
};
export type Campaign = {
  legendary?: Record<string, number>;
  scout?: { id: number; end: number };
  names?: Record<number, string>;
  ranks: number[];
  squad: number[];
  essence: number;
  paid: string[];
  bounty?: string;
  run?: Run;
  best: number[];
};
export const campaign = (u: User): Campaign =>
  u.campaign ?? { ranks: [], squad: [], essence: 0, paid: [], best: [] };
export function build(u: User, bonus: Partial<Stats>, date: string) {
  const c = campaign(u);
  const relic = activeRelic(u)?.id;
  const tasks = u.history.find((h) => h.date === date)?.plan?.items ?? [];
  const sets = tasks.filter((t) => t.count >= t.goal).length;
  const clears = u.history.filter(
    (h) =>
      h.completed &&
      Date.parse(date) >= Date.parse(h.date) &&
      Date.parse(date) - Date.parse(h.date) < 7 * 86400000,
  ).length;
  const stat = (k: keyof Stats) => u.stats[k] + (bonus[k] || 0);
  const aid = (trait: string) =>
    c.squad.reduce(
      (n, i) => n + (gates[i][3] === trait ? c.ranks[i] * (i + 2) : 0),
      0,
    );
  const attack =
    6 +
    u.level * 2 +
    stat("strength") +
    sets +
    aid("Fury") +
    (relic === "sun" ? 4 : 0);
  return {
    attack,
    max:
      60 +
      stat("vitality") * 4 +
      u.level * 6 +
      clears * 5 +
      (relic === "tide" ? 35 : 0),
    armor: Math.floor((stat("vitality") + stat("agility")) / 5) + aid("Ward"),
    crit: Math.max(2, 6 - Math.floor(stat("sense") / 6)),
    burst: attack + stat("intelligence") * 2 + stat("agility"),
    legion: c.squad.length
      ? attack +
        c.squad.reduce((s, i) => s + 8 + c.ranks[i] * (i + 3) * 3, 0) +
        (relic === "night" ? 25 : 0) +
        stat("sense")
      : 0,
    heal: aid("Mend") * 2,
    initial: Math.min(
      5,
      1 + Math.floor(sets / 2) + aid("Focus") + (relic === "spark" ? 1 : 0),
    ),
    sets,
    clears,
  };
}
export function unlocked(u: User, i: number) {
  return (
    !!gates[i] &&
    u.level >= gates[i][5] &&
    (i === 0 || !!campaign(u).ranks[i - 1])
  );
}
export function bounty(u: User, date: string) {
  return (
    Math.floor(Date.parse(date) / 86400000) %
    gates.filter((_, i) => unlocked(u, i)).length
  );
}
export function army(u: User, i: number, promote = false): User {
  const c = campaign(u),
    rank = c.ranks[i];
  if (c.scout?.id === i || !rank || (c.run && !c.run.result)) return u;
  const ranks = [...c.ranks];
  if (promote) {
    if (rank >= 5 || c.essence < rank * 2) return u;
    ranks[i]++;
    return { ...u, campaign: { ...c, ranks, essence: c.essence - rank * 2 } };
  }
  if (!c.squad.includes(i) && c.squad.length >= 3) return u;
  return {
    ...u,
    campaign: {
      ...c,
      squad: c.squad.includes(i)
        ? c.squad.filter((j) => j !== i)
        : [...c.squad, i],
    },
  };
}
export function enemyMax(i: number, room: number) {
  return Math.ceil(gates[i][6] * [0.29, 0.51, 1][room]);
}
export function start(
  u: User,
  i: number,
  bonus: Partial<Stats>,
  date: string,
  bag?: InventoryItem[],
): User {
  const c = campaign(u);
  if (!unlocked(u, i) || (c.run && !c.run.result)) return u;
  const stats = build(u, bonus, date);
  const run: Run = {
    relic: captureRelic(u),
    gear: bag?.filter((i) => Object.values(u.equipment).includes(i.id)),
    allies: [...c.squad],
    gate: i,
    room: 0,
    turn: 0,
    rounds: 0,
    hp: stats.max,
    enemy: enemyMax(i, 0),
    energy: stats.initial,
    log: ["Gate opened. Guard heavy attacks."],
    build: stats,
  };
  return { ...u, campaign: { ...c, run } };
}
export function intent(r: Run) {
  const g = gates[r.gate],
    rage = r.room === 2 && r.enemy <= g[6] / 2;
  const pattern = ["SSB", "SHSB", g[8]][r.room];
  const code = pattern[r.turn % pattern.length];
  const raw = Math.round(
    g[7] *
      [0.55, 0.78, 1][r.room] *
      (rage ? 1.3 : 1) *
      (code === "H" ? 2.2 : code === "B" ? 0.55 : 1),
  );
  return {
    damage: r.frozen ? 0 : Math.max(1, raw - r.build.armor),
    label: r.frozen
      ? "Frozen"
      : code === "H"
        ? "Heavy blow"
        : code === "B"
          ? "Barrier"
          : "Slash",
    barrier: !r.frozen && code === "B",
    rage,
  };
}
export function play(
  user: User,
  bag: InventoryItem[],
  move: Move,
  date: string,
) {
  const c = campaign(user),
    old = c.run;
  const unchanged = { user, bag };
  if (!old || old.result) return unchanged;
  const r = { ...old },
    b = r.build,
    g = gates[r.gate],
    a = intent(r);
  const special =
    move === "Relic" && r.relic && !r.relicSpent
      ? cast(
          r.relic,
          b.attack,
          b.max,
          r.allies?.length ?? 0,
          r.enemy,
          enemyMax(r.gate, r.room),
        )
      : undefined;
  if (move === "Relic" && !special) return unchanged;
  const potion = bag.find((x) => x.name === "Insight Elixir");
  if (
    (move === "Elixir" && (!potion || r.hp >= b.max)) ||
    (move === "Burst" && r.energy < 3) ||
    (move === "Legion" && (!b.legion || r.energy < 5))
  )
    return unchanged;
  let next = bag;
  const critical = move === "Strike" && (r.rounds + 1) % b.crit === 0;
  let hit =
    move === "Strike"
      ? b.attack * (critical ? 2 : 1)
      : move === "Burst"
        ? b.burst
        : move === "Legion"
          ? b.legion
          : move === "Guard"
            ? Math.ceil(b.attack * 0.25)
            : 0;
  const restored = special ? Math.min(b.max - r.hp, special.heal) : 0;
  const gained = special ? Math.min(5 - r.energy, special.energy) : 0;
  r.frozen = !!special && r.relic?.id === "frost";
  if (special) {
    r.relicSpent = true;
    hit = special.damage;
    r.hp += restored;
  }
  if (!special && a.barrier && move !== "Burst" && move !== "Legion")
    hit = Math.floor(hit / 2);
  if (move === "Elixir" && potion) {
    next = bag.filter((i) => i.id !== potion.id);
    r.hp = Math.min(b.max, r.hp + Math.ceil(b.max * 0.45));
  }
  r.energy = Math.min(
    5,
    r.energy +
      { Relic: gained, Strike: 1, Guard: 2, Burst: -3, Legion: -5, Elixir: 0 }[
        move
      ],
  );
  r.enemy = Math.max(0, r.enemy - hit);
  r.turn++;
  r.rounds++;
  const loss =
    r.enemy === 0 || special || move === "Elixir"
      ? 0
      : move === "Guard"
        ? Math.ceil(a.damage * 0.15)
        : a.damage;
  r.hp = Math.max(
    0,
    Math.min(b.max, r.hp - loss + (move === "Legion" ? b.heal : 0)),
  );
  const msg = special
    ? special.name +
      " · " +
      hit +
      " damage" +
      (restored ? " · +" + restored + " HP" : "") +
      (gained ? " · +" + gained + " energy" : "")
    : move === "Elixir"
      ? "Elixir consumed · restored health"
      : move +
        (critical ? " critical" : "") +
        " · " +
        hit +
        " dealt · " +
        loss +
        " taken";
  r.log = [msg, ...r.log].slice(0, 3);
  const state = { ...c, run: r };
  let gold = user.gold;
  if (!r.hp) r.result = "Defeat";
  else if (!r.enemy) {
    if (r.room < 2) {
      r.room++;
      r.relicSpent = false;
      r.frozen = false;
      r.turn = 0;
      r.enemy = enemyMax(r.gate, r.room);
      r.hp = Math.min(b.max, r.hp + Math.ceil(b.max * 0.18));
      r.log = ["Room cleared · health restored", ...r.log.slice(0, 2)];
    } else {
      r.result = "Victory";
      const i = r.gate,
        first = !c.ranks[i],
        daily = c.paid[i] !== date,
        contract = daily && bounty(user, date) === i && c.bounty !== date;
      const coins = (daily ? 200 + 100 * i : 0) + (contract ? 250 : 0);
      const essence = (daily ? 2 + i : 0) + (contract ? 2 : 0);
      gold += coins;
      state.essence += essence;
      state.paid = [...c.paid];
      state.paid[i] = date;
      if (contract) state.bounty = date;
      state.best = [...c.best];
      state.best[i] = Math.min(state.best[i] || Infinity, r.rounds);
      if (first) {
        state.ranks = [...c.ranks];
        state.ranks[i] = 1;
        if (c.squad.length < 3) state.squad = [...c.squad, i];
        next = [
          ...next,
          {
            id: Math.max(Date.now(), ...bag.map((x) => x.id)) + 1,
            name: g[9],
            type: g[10] === "rune" ? "rune" : "gear",
            slot: g[10],
            bonuses: { [g[11]]: 4 + 3 * i },
            rarity: i < 2 ? "Rare" : i < 4 ? "Epic" : "Legendary",
            basePrice: 500 * (i + 1),
            desc: "First clear of " + g[0] + ". Unique drop.",
          },
        ];
      }
      const drop = daily ? rollBoss(user, i, Math.random()) : undefined;
      if (drop) state.legendary = drop.legendary;
      r.reward =
        (drop ? drop.text + " • " : "") +
        (first ? g[2] + " joined the army • " + g[9] + " acquired. " : "") +
        (daily
          ? "+" +
            coins +
            " G · +" +
            essence +
            " essence" +
            (contract ? " · Bounty claimed" : "")
          : "Practice clear · daily loot already collected");
    }
  }
  return { user: { ...user, gold, campaign: state }, bag: next };
}
