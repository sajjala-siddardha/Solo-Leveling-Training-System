import { RelicEffect } from "./RelicEffect";
import { activeRelic, cast, legends, bossProgress } from "../services/relics";
import { scout } from "../services/journey";
const Arena = React.lazy(() =>
  import("./Arena").catch(() => ({ default: () => <></> })),
);
import { BattleStage, type Exchange } from "./BattleStage";
import React, { useState } from "react";
import type { User, Stats } from "../types";
import type { InventoryItem } from "../services/inventoryService";
import {
  gates,
  army,
  play,
  start,
  enemyMax,
  intent,
  build,
  campaign,
  bounty,
  unlocked,
  Move,
} from "../services/raids";
import "./raids.css";
const horns = [
  "M43 43Q8 37 25 18Q-5 22 8 53L37 62Z",
  "M39 44L10 12 19 56 34 63Z",
  "M40 46L24 24 29 5 19 21 6 9 13 33 7 29 25 52Z",
  "M43 49L3 18 14 48 7 45 29 67Z",
  "M44 52L12 60 4 29 24 45 20 26Z",
  "M41 44Q12 18 38 3Q-9 26 28 60Z",
];
function Beast({ i, room = 2 }: { i: number; room?: number }) {
  return (
    <svg viewBox="0 0 100 100" className="beast" aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="42"
        stroke="currentColor"
        opacity=".45"
        strokeDasharray="1 4"
        fill="none"
      />
      {room === 0 ? (
        <path
          d="M50 9Q49 33 70 34L64 22Q99 70 50 90Q3 75 26 40L31 53Z"
          fill="currentColor"
        />
      ) : (
        <>
          {[0, 1].map((x) => (
            <g key={x} transform={x ? "translate(100 0) scale(-1 1)" : ""}>
              <path
                fill="currentColor"
                d={room === 1 ? "M44 33L15 20 13 48 38 62Z" : horns[i]}
              />
              <path
                fill="#111324"
                stroke="currentColor"
                d="M9 85L17 66 40 55 51 96Z"
              />
            </g>
          ))}
          <path
            d="M50 14L78 39 68 71 50 89 32 71 22 39Z"
            fill="#101025"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M50 14L61 37 50 53 39 37ZM34 66L50 76 66 66 50 87Z"
            fill="currentColor"
          />
        </>
      )}
      <path
        d="M27 46L47 55 41 60 31 55ZM73 46L53 55 59 60 69 55Z"
        fill="white"
        stroke="#0a1224"
      />
    </svg>
  );
}
export function Raids({
  user: u,
  bag,
  bonus,
  date,
  save,
  armyView,
}: {
  user: User;
  bag: InventoryItem[];
  bonus: Partial<Stats>;
  date: string;
  save: (u: User, b: InventoryItem[]) => void;
  armyView: boolean;
}) {
  const c = campaign(u),
    savedRun = c.run,
    stats = build(u, bonus, date),
    target = bounty(u, date);
  const [flat, flatMode] = useState(false);
  const [now, time] = useState(Date.now);
  React.useEffect(() => {
    if (!armyView || !c.scout) return;
    const id = setInterval(() => time(Date.now()), 1000);
    return () => clearInterval(id);
  }, [armyView, c.scout]);
  const [warn, set] = useState(false);
  const [clip, animate] = useState<Exchange>(),
    [last, remember] = useState<Exchange>();
  const [still, reduce] = useState(
    () =>
      typeof window !== "undefined" &&
      (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
        window.localStorage?.getItem("hunter-still") === "yes"),
  );
  const r = clip?.before ?? savedRun;
  React.useEffect(() => {
    if (!clip) return;
    const id = setTimeout(() => animate(undefined), 1260);
    return () => clearTimeout(id);
  }, [clip]);
  const currentGear = bag.filter((i) =>
    Object.values(u.equipment).includes(i.id),
  );
  function dismiss() {
    animate(undefined);
    remember(undefined);
    save({ ...u, campaign: { ...c, run: undefined } }, bag);
    set(false);
  }
  function fight(move: Move) {
    const next = play(u, bag, move, date);
    if (!r || clip || !next.user.campaign?.run || next.user === u) return;
    set(false);
    const sequence = {
      before: r,
      after: next.user.campaign.run,
      move,
      id: Date.now(),
    };
    remember(sequence);
    if (!still) animate(sequence);
    save(next.user, next.bag);
  }
  if (armyView)
    return (
      <section className="arena raid">
        <small>SHADOW ARMY　/　{c.essence} ESSENCE</small>
        <h2>{c.squad.length} of 3 deployed</h2>
        <p>
          Defeat a boss to recruit its shadow. Promote shadows with essence from
          daily victories. Deployed allies boost stats and unlock Legion.
        </p>
        {r && !r.result && (
          <p>
            Finish or retreat from your active dungeon before changing the
            squad.
          </p>
        )}
        <div className="gateGrid">
          {gates.map((g, i) => {
            const active = c.squad.includes(i),
              rank = c.ranks[i],
              value = (i + 2) * rank;
            return (
              <article style={{ color: g[4] }} key={i}>
                <Beast i={i} />
                <h3>
                  {c.names?.[i] || g[2]} · {g[3]}
                </h3>
                {rank ? (
                  <>
                    <button
                      onClick={() => {
                        const n = prompt("Shadow name", c.names?.[i] || g[2])
                          ?.trim()
                          .slice(0, 20);
                        if (n)
                          save(
                            {
                              ...u,
                              campaign: { ...c, names: { ...c.names, [i]: n } },
                            },
                            bag,
                          );
                      }}
                    >
                      Rename
                    </button>
                    {!active && (!c.scout || c.scout.id === i) && (
                      <button
                        disabled={!!c.scout && now < c.scout.end}
                        onClick={() => save(scout(u, i, Date.now()), bag)}
                      >
                        {!c.scout
                          ? "Scout · 30 min · +1 essence"
                          : now < c.scout.end
                            ? "Scouting · " +
                              Math.ceil((c.scout.end - now) / 1000) +
                              "s"
                            : "Collect essence"}
                      </button>
                    )}
                    <p>
                      Rank {rank} ·{" "}
                      {
                        [
                          "+" + value + " attack",
                          "Legion heals " + value * 2 + " HP",
                          "+" + value + " armor",
                          "+" + value + " starting energy (max 5)",
                        ][["Fury", "Mend", "Ward", "Focus"].indexOf(g[3])]
                      }
                    </p>
                    <button
                      disabled={
                        c.scout?.id === i ||
                        (!!r && !r.result) ||
                        (!active && c.squad.length >= 3)
                      }
                      onClick={() => save(army(u, i), bag)}
                    >
                      {active ? "Recall" : "Deploy"}
                    </button>
                    <button
                      disabled={
                        c.scout?.id === i ||
                        (!!r && !r.result) ||
                        rank >= 5 ||
                        c.essence < rank * 2
                      }
                      onClick={() => save(army(u, i, true), bag)}
                    >
                      {rank >= 5 ? "Max rank" : "Promote · " + rank * 2}
                    </button>
                  </>
                ) : (
                  <p>Clear {g[0]}</p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    );
  if (r) {
    const g = gates[r.gate],
      b = r.build,
      a = intent(r),
      p = bag.filter((i) => i.name === "Insight Elixir").length;
    const bar = (label: string, n: number, max: number, color: string) => (
      <div className="life">
        <span>
          {label}　{n} / {max}
        </span>
        <div>
          <div style={{ width: (n / max) * 100 + "%", background: color }} />
        </div>
      </div>
    );
    const special = r.relic
      ? cast(
          r.relic,
          b.attack,
          b.max,
          r.allies?.length ?? 0,
          r.enemy,
          enemyMax(r.gate, r.room),
        )
      : undefined;
    return (
      <section
        className="arena raid battle"
        style={{ "--aura": g[4] } as React.CSSProperties}
      >
        <div className="topLine">
          <small>
            {g[0]}　/　ROOM {r.room + 1} OF 3　/　TURN {r.rounds + 1}
          </small>
          <button
            aria-pressed={!still}
            onClick={() => {
              localStorage.setItem("hunter-still", still ? "no" : "yes");
              reduce(!still);
              animate(undefined);
            }}
          >
            Motion {still ? "off" : "on"}
          </button>
        </div>
        <button aria-pressed={!flat} onClick={() => flatMode(!flat)}>
          {flat ? "Try 3D" : "Use 2D"}
        </button>
        <div style={{ position: "relative" }}>
          <BattleStage
            run={r}
            event={clip}
            gear={r.gear || currentGear}
            squad={r.allies || c.squad}
            still={still}
          />
          {!flat && (
            <React.Suspense fallback={null}>
              <Arena
                run={r}
                clip={clip}
                gear={r.gear || currentGear}
                squad={r.allies || c.squad}
                still={still}
                aura={u.aura}
              />
            </React.Suspense>
          )}
          {clip?.move === "Relic" && r.relic && !still && (
            <RelicEffect key={clip.id} run={r} />
          )}
        </div>
        <div className="battleHeader">
          <div>
            <small>{["SCOUT", "ELITE", "BOSS"][r.room]}</small>
            <h2>
              {r.result ||
                ["Gate Wisp", "Iron Sentinel", g[2] + ", the " + g[1]][r.room]}
            </h2>
            {!r.result && (
              <p>
                {a.rage ? "Enraged · " : ""}
                {a.label} incoming · {a.damage} damage{" "}
                {a.barrier
                  ? "· Strike halved. Use Burst."
                  : a.label === "Heavy blow"
                    ? "· Guard recommended."
                    : ""}
              </p>
            )}
          </div>
        </div>
        <div className="fieldVitals">
          {bar("Hunter", r.hp, b.max, "#5cf5cb")}
          {bar("Enemy", r.enemy, enemyMax(r.gate, r.room), g[4])}
        </div>
        <p role="status" className={r.result ? "resultPanel" : ""}>
          {clip
            ? (clip.move === "Relic" ? special?.name : clip.move) + "…"
            : r.reward || r.log[0]}
        </p>
        <div className="party">
          {(r.gear || currentGear).find((i) => i.slot === "weapon")?.name ||
            "Unarmed"}{" "}
          ·{" "}
          {(r.allies || c.squad)
            .map((j) => c.names?.[j] || gates[j][2])
            .join(" + ") || "Solo"}
        </div>
        {r.result ? (
          <>
            <p>
              {r.result === "Victory"
                ? "Cleared in " + r.rounds + " turns."
                : "Retry for free. Use guard before a heavy blow."}
            </p>
            <button className="prime" onClick={dismiss}>
              Return to gates
            </button>
          </>
        ) : (
          <>
            <div className="energyBar">
              <span>
                Energy　{"◆".repeat(r.energy)}
                {"◇".repeat(5 - r.energy)}
              </span>
              <small>
                {(r.rounds + 1) % b.crit === 0
                  ? "Critical strike ready"
                  : "Crit in " + (b.crit - (r.rounds % b.crit)) + " turns"}
              </small>
            </div>
            {special && r.relic && (
              <button
                className="relicCast"
                style={{ color: r.relic.color, borderColor: r.relic.color }}
                disabled={!!clip || !!r.relicSpent}
                onClick={() => fight("Relic")}
              >
                <strong>
                  ◆ {r.relic.name} · Lv {r.relic.level} · {special.name}
                </strong>
                <span>
                  {r.relicSpent
                    ? "Spent · Recharges next room"
                    : special.damage +
                      " damage" +
                      (special.hits > 1
                        ? " over " + special.hits + " hits"
                        : "") +
                      (special.heal ? " · Heal up to " + special.heal : "") +
                      (special.energy
                        ? " · +" + special.energy + " energy"
                        : "") +
                      " · No counter"}
                </span>
              </button>
            )}
            <div className="moves">
              {(["Strike", "Guard", "Burst", "Legion", "Elixir"] as Move[]).map(
                (m, i) => (
                  <button
                    key={m}
                    className={
                      (m === "Strike" && (r.rounds + 1) % b.crit === 0) ||
                      (m === "Legion" && r.energy === 5 && b.legion)
                        ? "primed"
                        : ""
                    }
                    disabled={
                      !!clip ||
                      [
                        false,
                        false,
                        r.energy < 3,
                        !b.legion || r.energy < 5,
                        !p || r.hp === b.max,
                      ][i]
                    }
                    onClick={() => fight(m)}
                  >
                    {m}
                    <span>
                      {
                        [
                          (r.rounds + 1) % b.crit === 0
                            ? b.attack * 2 + " crit · +1"
                            : b.attack + " dmg · +1",
                          "Block 85% · +2",
                          b.burst + " dmg · −3",
                          b.legion ? b.legion + " dmg · −5" : "Deploy allies",
                          "Heal 45% · ×" + p,
                        ][i]
                      }
                    </span>
                  </button>
                ),
              )}
            </div>
            <details>
              <summary>Battle notes</summary>
              {r.log.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
              <p>
                Training and equipment are fixed at entry. Elixir consumes one
                unused Insight Elixir instead of granting workout XP. You can
                leave this tab and resume later.
              </p>
            </details>
            <button
              disabled={!!clip}
              onClick={() => (warn ? dismiss() : set(true))}
            >
              {warn ? "Confirm retreat · end this run" : "Retreat"}
            </button>
            {warn && <button onClick={() => set(false)}>Stay</button>}
          </>
        )}
        {last && !still && (
          <button
            disabled={!!clip}
            onClick={() => animate({ ...last, id: Date.now() })}
          >
            ↻ Replay last turn
          </button>
        )}
      </section>
    );
  }
  return (
    <section className="arena raid">
      <small>DUNGEONS　/　{c.ranks.length} OF 6 CLEARED</small>
      <h2>Choose a gate</h2>
      <p>
        {activeRelic(u)
          ? activeRelic(u)!.name + " · " + activeRelic(u)!.effect
          : "Visit the Vault to equip a relic."}
      </p>
      <p>
        Attack {stats.attack} · Health {stats.max} · Armor {stats.armor} · Burst{" "}
        {stats.burst}
      </p>
      <p>
        Today’s completed sets add {stats.sets} attack. Clears in the last seven
        days add {stats.clears * 5} health.
      </p>
      <details>
        <summary>How battles work</summary>
        <p>
          Clear three rooms in one run. Strike or guard to charge energy. Burst
          breaks barriers. Guard heavy blows. At half health, bosses enrage.
          Strength boosts damage, agility improves armor and burst, vitality
          adds health and armor, intelligence powers burst and sense speeds up
          critical hits.
        </p>
        <p>
          Each first clear grants a unique item and recruits a shadow. Each gate
          pays gold and essence once a day. Replays and retries are free.
        </p>
      </details>
      <div className="gateGrid">
        {gates.map((g, i) => (
          <article key={i} style={{ color: g[4] }}>
            <small>
              {"EDCBAS"[i]} RANK · LV {g[5]}
            </small>
            <Beast i={i} />
            <h3>{g[0]}</h3>
            <p>
              {g[2]} · {g[1]}
            </p>
            <p>
              {c.best[i] ? "Best · " + c.best[i] + " turns" : "Loot · " + g[9]}
            </p>
            <p style={{ color: legends[Math.floor(i / 2)].color }}>
              ★ {legends[Math.floor(i / 2)].name} ·{" "}
              {bossProgress(u, legends[Math.floor(i / 2)].id) >= 10
                ? "Owned"
                : c.paid[i] === date
                  ? "Next roll tomorrow"
                  : bossProgress(u, legends[Math.floor(i / 2)].id) === 9
                    ? "Guaranteed"
                    : "10% chance"}
            </p>
            {target === i && c.bounty !== date && <b>Daily bounty +250 G</b>}
            <button
              disabled={!unlocked(u, i)}
              onClick={() => save(start(u, i, bonus, date, bag), bag)}
            >
              {unlocked(u, i)
                ? c.paid[i] === date
                  ? "Practice →"
                  : "Enter gate →"
                : u.level < g[5]
                  ? "Level " + g[5] + " required"
                  : "Clear previous gate"}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
