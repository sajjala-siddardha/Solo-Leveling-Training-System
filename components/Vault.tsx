import React, { useEffect, useRef, useState } from "react";
import type { User } from "../types";
import {
  activeRelic,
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
            {relics.filter((r) => r.value >= r.target).length} / 4 unlocked
          </small>
        </header>
        <p>
          Equip one relic for your next dungeon. Active battles keep their
          starting stats. Energy caps at five.
        </p>
        <div className="relicGrid">
          {relics.map((r, i) => {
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
                <svg viewBox="0 0 140 100" aria-hidden>
                  <g fill="none" stroke="currentColor">
                    <circle cx="70" cy="50" r="41" strokeDasharray="1 4" />
                    <circle cx="70" cy="50" r="35" opacity=".5" />
                    <path d="M6 50H35M105 50H134M70 1V10M70 90V99" />
                  </g>
                  <g fill="currentColor" stroke="currentColor">
                    <path
                      d="M70 15 94 42 83 68 70 84 57 68 46 42Z"
                      fillOpacity=".21"
                    />
                    <path d="M46 42 70 15 58 44 70 84Z" opacity=".75" />
                    <path d="M94 42 70 84 82 44 70 15Z" opacity=".4" />
                  </g>
                  <path
                    d={
                      [
                        "M70 32V64M56 48H84M60 38L80 58M80 38L60 58",
                        "M56 49Q63 42 70 49T84 49M59 56Q65 50 70 56T81 56",
                        "M74 34Q55 47 78 61Q53 59 61 42Z",
                        "M76 31 61 50H71L65 66 80 45H70Z",
                      ][i]
                    }
                    stroke="white"
                    strokeWidth="2"
                    fill="none"
                  />
                </svg>
                <strong>
                  {r.name} {open ? "· Lv " + relicLevel(u, r.id) : ""}
                </strong>
                <small>{power(r.id, 1).name}</small>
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
