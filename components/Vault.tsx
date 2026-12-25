import { Gem } from "./Gem";
import React, { useEffect, useRef, useState } from "react";
import type { User } from "../types";
import {
  activeRelic,
  forms,
  legends,
  upgradeRelic,
  upgradePrice,
  relicLevel,
  power,
  describePower,
  collection,
  equipRelic,
  finishTrial,
} from "../services/relics";
import "./vault.css";
type Props = { u: User; save: (next: User) => void };
function Trial({ u, save }: Props) {
  const [phase, set] = useState<
    "idle" | "wait" | "strike" | "early" | "late" | "done"
  >("idle");
  const [scores, record] = useState<number[]>([]);
  const mark = useRef(0);
  useEffect(() => {
    if (phase !== "wait" && phase !== "strike") return;
    const wait = phase === "wait";
    const timer = window.setTimeout(
      () => {
        if (wait) set("strike");
        else set("late");
      },
      wait ? 1200 + Math.random() * 2300 : 10000,
    );
    function hide() {
      if (document.hidden) set("idle");
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [phase]);
  React.useLayoutEffect(() => {
    if (phase === "strike") mark.current = performance.now();
  }, [phase]);
  function tap() {
    if (phase === "wait") {
      set("early");
      return;
    }
    if (phase !== "strike") {
      if (phase === "done" || phase === "idle") record([]);
      set("wait");
      return;
    }
    const n = Math.round(performance.now() - mark.current);
    if (n < 80 || n > 10000) {
      set(n < 80 ? "early" : "late");
      return;
    }
    const times = [...scores, n];
    record(times);
    if (times.length < 3) {
      set("wait");
      return;
    }
    const next = finishTrial(u, times);
    if (next !== u) save(next);
    set("done");
  }
  return (
    <section>
      <header>
        <h3>Reflex trial</h3>
        <small>
          {u.reflexBest ? "Best · " + u.reflexBest + " ms" : "3 rounds"}
        </small>
      </header>
      <p>
        Tap when the diamond turns green and says Strike. Your middle time
        counts. Finish once to unlock Stormheart.
      </p>
      <button
        className={"reflex " + phase}
        onClick={tap}
        onKeyDown={(e) => {
          if (e.repeat) e.preventDefault();
        }}
        aria-live="polite"
      >
        <span aria-hidden>◇</span>
        {
          {
            idle: "Start trial",
            wait: "Wait…",
            strike: "Strike",
            early: "Too soon · Retry",
            late: "Timed out · Retry",
            done: "Play again",
          }[phase]
        }
      </button>
      <header>
        {[0, 1, 2].map((i) => (
          <small key={i}>
            {scores[i] ? scores[i] + " ms" : "Round " + (i + 1)}
          </small>
        ))}
      </header>
      {phase === "done" && (
        <p role="status">
          Trial cleared · {scores.slice().sort((a, b) => a - b)[1]} ms ·
          Stormheart unlocked
        </p>
      )}
    </section>
  );
}
export function Vault({ u, date, save }: Props & { date: string }) {
  const relics = collection(u),
    equipped = activeRelic(u);
  const days = Array.from({ length: 28 }, (_, i) =>
    new Date(Date.parse(date) - (27 - i) * 86400000).toISOString().slice(0, 10),
  );
  const data = days.map((d) => {
    const h = u.history.find((x) => x.date === d);
    const reps = h?.plan?.items.reduce((n, x) => n + x.count, 0) ?? 0;
    return { d, reps, done: h?.completed };
  });
  const [day, select] = useState(27);
  const current = data[day];
  const level = equipped ? relicLevel(u, equipped.id) : 1,
    cost = equipped ? upgradePrice(u, equipped.id) : 0;
  const [receipt, report] = useState("");
  return (
    <div className="relicVault">
      <section>
        <header>
          <h2>Relic vault</h2>
          <small>
            {relics.filter((r) => r.value >= r.target).length} / {relics.length}{" "}
            unlocked
          </small>
        </header>
        <p>
          Equip one relic for your next dungeon. Active battles keep their
          starting stats. Energy caps at five.
        </p>
        <p>
          ★ Legendary drops · First rewarded boss clear per gate each day. Each
          pair shares a 10% chance per clear and a guaranteed drop by clear 10.
        </p>
        <div className="relicGrid">
          {relics.map((r) => {
            const open = r.value >= r.target,
              on = equipped?.id === r.id;
            return (
              <button
                key={r.id}
                style={{ color: r.color }}
                disabled={!open}
                aria-pressed={on}
                onClick={() => {
                  report("");
                  save(equipRelic(u, on ? "" : r.id));
                }}
              >
                {legends.some((l) => l.id === r.id) && (
                  <small style={{ color: "#ffcf73" }}>★ LEGENDARY</small>
                )}
                <svg viewBox="-70 -50 140 100" aria-hidden>
                  <Gem id={r.id} level={relicLevel(u, r.id)} />
                </svg>
                <strong>
                  {r.name} {open ? "· Lv " + relicLevel(u, r.id) : ""}
                </strong>
                <small>
                  {forms[relicLevel(u, r.id) - 1]} · {power(r.id, 1).name}
                </small>
                <span>{r.effect}</span>
                <small>
                  {on
                    ? "Equipped · Remove"
                    : open
                      ? "Equip"
                      : r.goal + " · " + r.value + "/" + r.target}
                </small>
              </button>
            );
          })}
        </div>
        <div className="forge">
          <header>
            <h3>Relic forge</h3>
            <strong style={{ color: "#ffc463" }}>{u.gold} G</strong>
          </header>
          {equipped ? (
            <>
              <h3 style={{ color: equipped.color }}>
                {power(equipped.id, level).name} · Lv {level}/5
              </h3>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-around",
                  color: equipped.color,
                  textAlign: "center",
                }}
              >
                {(cost ? [level, level + 1] : [level]).map((l) => (
                  <div key={l} style={{ width: "44%", maxWidth: 170 }}>
                    <svg viewBox="-70 -50 140 100">
                      <Gem id={equipped.id} level={l} />
                    </svg>
                    <small>
                      {l === level ? "Current" : "Next"} · {forms[l - 1]}
                    </small>
                  </div>
                ))}
              </div>
              <p>{describePower(equipped.id, level)}</p>
              <p>
                Once per room · Ignores barriers and prevents a counterattack.
                Upgrades improve the power for future runs.
              </p>
              {cost ? (
                <>
                  <p>Next level · {describePower(equipped.id, level + 1)}</p>
                  <button
                    disabled={u.gold < cost}
                    onClick={() => {
                      const next = upgradeRelic(u, equipped.id, level);
                      if (next !== u) {
                        save(next);
                        report(
                          equipped.name +
                            " upgraded to level " +
                            (level + 1) +
                            " · Spent " +
                            cost +
                            " G",
                        );
                      }
                    }}
                  >
                    {u.gold < cost
                      ? "Need " + (cost - u.gold) + " more gold"
                      : "Upgrade for " + cost + " G"}
                  </button>
                </>
              ) : (
                <strong>Maximum level reached</strong>
              )}
              <div role="status">{receipt}</div>
            </>
          ) : (
            <p>Equip a relic above to preview and upgrade its power.</p>
          )}
        </div>
      </section>
      <Trial u={u} save={save} />
      <section>
        <header>
          <h3>Training calendar</h3>
          <small>{data.filter((x) => x.done).length} / 28 days cleared</small>
        </header>
        <p>Select a day to see recorded reps. Cyan marks a cleared quest.</p>
        <div className="relicDays">
          {data.map((x, i) => (
            <button
              key={x.d}
              aria-label={x.d}
              aria-pressed={i === day}
              className={x.done ? "complete" : x.reps ? "partial" : ""}
              onClick={() => select(i)}
            >
              {x.d.slice(-2)}
            </button>
          ))}
        </div>
        <p aria-live="polite">
          {current.d} ·{" "}
          {current.done
            ? "Cleared"
            : current.reps
              ? "Partial"
              : "No quest logged"}{" "}
          · {current.reps} recorded reps
        </p>
      </section>
    </div>
  );
}
