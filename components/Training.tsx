import { route, supported } from "../services/motion";
import { confirmHunter } from "../services/cloud";
import type { WorkoutControl } from "./VoiceControl";
import { PoseGuide } from "./PoseGuide";
import { routine, logRep } from "../services/training";
import React, { useEffect, useRef, useState } from "react";
import {
  moves,
  daily,
  tiers,
  focuses,
  unlocked,
  Plan,
  Task,
  pool,
} from "../services/training";
import { Camera } from "./Camera";
import { User, DailyProgress } from "../types";
import { generateSystemMessage } from "../services/geminiService";
export function Training({
  preview,
  control,
  user,
  day,
  update,
  claim,
  payout,
}: {
  preview: boolean;
  control: React.MutableRefObject<WorkoutControl | null>;
  payout: { xp: number; gold: number };
  user: User;
  day: DailyProgress;
  update: (plan: Plan, fromCamera?: boolean) => void;
  claim: () => void;
}) {
  const hunter = "hunter-camera-v1:" + user.email.toLowerCase();
  const [registered, register] = useState(() => {
    try {
      return !!localStorage.getItem(hunter);
    } catch {
      return false;
    }
  });
  const [pending, wait] = useState(false),
    [notice, notify] = useState("");
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  async function setup(remove = false) {
    if (pending || document.hidden) return;
    notify("");
    wait(true);
    try {
      if (
        remove &&
        !confirm(
          "Remove this browser’s saved face template? Camera access will require registration again.",
        )
      )
        return;
      await confirmHunter(user.email);
      if (!alive.current || document.hidden) return;
      if (remove) {
        localStorage.removeItem(hunter);
        register(false);
        return;
      }
      camera(true);
      talk(true);
    } catch {
      notify(
        "Verify your signed-in Gmail to register or remove a hunter. Allow pop-ups and browser storage.",
      );
    } finally {
      wait(false);
    }
  }
  const plan = day.plan || daily(day.date, user.level, user.focus, user.size);
  const [idx, select] = useState(() =>
      Math.max(
        0,
        plan.items.findIndex((t) => t.count < t.goal),
      ),
    ),
    [cam, camera] = useState(false),
    [voice, talk] = useState(false);
  const { items, tier, focus } = plan,
    task = items[idx] || items[0],
    [name, cue, mode] = moves[task.id];
  const ready = items.every((t) => t.count >= t.goal),
    locked = !!day.completed,
    started = items.some((t) => t.count);
  const pct = Math.round(
    (items.reduce((n, t) => n + t.count / t.goal, 0) * 100) / items.length,
  );
  const change = (patch: Partial<Task>) => {
    if (!locked)
      update({
        ...plan,
        items: items.map((t, i) => (i === idx ? { ...t, ...patch } : t)),
      });
  };
  const [pause, rest] = useState(false);
  const custom = focus === "Personal routine" || focus === "Camera circuit";
  function add(n: number, byCamera = false) {
    if (locked || (task.count >= task.goal && n > 0)) return;
    const next = logRep(plan, idx, n, byCamera);
    update(next, byCamera);
    if (byCamera && next.items[idx].count >= task.goal) {
      camera(false);
      rest(true);
    }
  }
  function choose(i: number) {
    camera(false);
    rest(false);
    select(i);
  }
  function build(f = focus, n = items.length, k = tier) {
    choose(0);
    update(daily(day.date, user.level, f, n, k));
  }
  function speak(s: string, queue = false) {
    if (!window.speechSynthesis) return;
    if (!queue) speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(s);
    if (/^\d+$/.test(s)) line.rate = 1.22;
    speechSynthesis.speak(line);
  }
  useEffect(() => {
    if (!voice) return;
    if (cam) {
      if (locked || ready)
        speak(locked ? "Gate cleared" : "Session complete", true);
      return;
    }
    if (locked || ready) return;
    speak(
      locked
        ? "Gate cleared"
        : ready
          ? "Session complete. Claim your rewards."
          : task.count === task.goal
            ? "Set complete. Rest when needed."
            : task.count
              ? String(task.count)
              : name + ". " + task.goal + " reps. " + cue,
    );
    return () => window.speechSynthesis?.cancel();
  }, [voice, idx, name, task.count, task.goal, locked, ready, cam]);
  useEffect(() => {
    if (ready || locked) camera(false);
  }, [ready, locked]);
  useEffect(() => {
    control.current = {
      index: idx,
      handle: (s) => {
        if (s === "stop" || s === "change") {
          camera(false);
          talk(false);
          return "Stopped.";
        }
        if (locked) return;
        if (s === "repeat") return name + ". " + cue;
        if (s === "next" || s === "back") {
          const i =
            (idx + (s === "next" ? 1 : items.length - 1)) % items.length;
          choose(i);
          return moves[items[i].id][0];
        }
        if (s === "add one" || s === "undo") {
          if (cam) return "Camera counting is on.";
          const n = s === "undo" ? -1 : 1;
          add(n);
          return (
            String(Math.max(0, Math.min(task.goal, task.count + n))) + " reps."
          );
        }
      },
    };
    return () => {
      control.current = null;
    };
  });
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        camera(false);

        talk(false);
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);
  return (
    <section className="arena">
      <div className="banner">
        <div>
          <small>DAILY GATE　 /　 {day.date}</small>
          <h2>{locked ? "Gate cleared" : focus + " training"}</h2>
          <p>
            {tiers[tier]} · {items.length} exercises ·{" "}
            {locked
              ? "Rewards claimed"
              : payout.xp + " XP · " + payout.gold.toLocaleString() + " G"}
          </p>
        </div>
        <strong
          style={{
            background: "conic-gradient(#5ff6dc " + pct + "%,#323254 0)",
          }}
        >
          <span>{pct}%</span>
        </strong>
      </div>
      {!locked && !started && (
        <div>
          <div className="controls">
            <button aria-pressed={!custom} onClick={() => build("Balanced", 4)}>
              Daily rotation
            </button>
            <button
              aria-pressed={focus === "Camera circuit"}
              onClick={() => {
                choose(0);
                update(routine(user.level, true));
              }}
            >
              Camera circuit
            </button>
            <button
              aria-pressed={focus === "Personal routine"}
              onClick={() => {
                choose(0);
                update(routine(user.level));
              }}
            >
              Personal routine
            </button>
          </div>
          <p>
            {focus === "Personal routine"
              ? "Optional 100 push-up goal across the day. Adjust targets before starting. Dumbbell curls, leg raises, squats and triceps kickbacks start at 10 each."
              : "Choose a camera circuit for four trackable moves or your personal routine for weights and 100 push-ups."}
          </p>
        </div>
      )}
      {!locked && !custom && (
        <fieldset disabled={started} className="controls">
          <label>
            Focus
            <select value={focus} onChange={(e) => build(e.target.value)}>
              {focuses.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <label>
            Difficulty
            <select
              value={tier}
              onChange={(e) => build(focus, items.length, +e.target.value)}
            >
              {tiers.map((t, i) => (
                <option key={i} value={i} disabled={i > unlocked(user.level)}>
                  {t} · Lv {[1, 5, 10, 20][i]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Exercises
            <select
              value={items.length}
              onChange={(e) => build(focus, +e.target.value)}
            >
              {[3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </fieldset>
      )}
      <details className="my-3">
        <summary>Exercise library · {moves.length} pose guides</summary>
        {moves.map(([title, text], i) => (
          <div key={i} className="border-b border-slate-700 py-3">
            <b>
              {title} · {supported(i) ? "Auto" : "Manual"}
            </b>
            <p>{text}</p>
            <PoseGuide id={i} />
          </div>
        ))}
      </details>
      <div className="station">
        <div>
          {items.map((t, i) => (
            <button
              className={idx === i ? "row chosen" : "row"}
              key={i}
              onClick={() => (cam ? select(i) : choose(i))}
            >
              <small>{t.count === t.goal ? "✓" : "0" + (i + 1)}</small>
              <b>
                {moves[t.id][0]}
                {supported(t.id) ? " ◉" : ""}
              </b>
              <span>
                {t.count} / {t.goal}
              </span>
            </button>
          ))}
        </div>
        <div className="coach">
          <small>
            INSTRUCTOR　/　
            {supported(task.id) ? "◉ CAMERA READY" : "MANUAL LOG"}
          </small>
          <h3>{name}</h3>
          <p>{cue}</p>
          {!cam && (
            <p>
              For front push-ups, put the phone low, centered in front of your
              hands. Keep both shoulders, elbows, wrists and hips visible. Side
              view also works. Begin at the top. Say “System, add 10 push-ups”
              to add a missing goal.
            </p>
          )}
          {!cam && <PoseGuide id={task.id} />}
          {!!task.cameraCount && <p>Camera · {task.cameraCount} reps</p>}
          {pause && !ready && (
            <div className="controls">
              <p>Set complete. Camera off. Rest until ready.</p>
              <button
                onClick={() => choose(items.findIndex((t) => t.count < t.goal))}
              >
                Next unfinished set →
              </button>
            </div>
          )}
          {!locked && (
            <>
              {cam && (
                <Camera
                  hunter={hunter}
                  enroll={!registered}
                  registered={() => register(true)}
                  coach={(msg) => {
                    if (voice) speak(msg, true);
                  }}
                  rep={(id) => {
                    const i = route(id, items);
                    if (i < 0)
                      return id === 16
                        ? "Push-ups · no open quest target"
                        : moves[id][0] + " pattern · no open goal";
                    const next = logRep(plan, i, 1, true);
                    select(i);
                    update(next, true);
                    return (
                      moves[items[i].id][0] +
                      " · " +
                      next.items[i].count +
                      " / " +
                      items[i].goal
                    );
                  }}
                />
              )}
              <div className="controls">
                <button
                  aria-label="Undo rep"
                  disabled={cam}
                  onClick={() => add(-1)}
                >
                  −
                </button>
                <b>
                  {task.count} / {task.goal}
                </b>
                <button
                  disabled={cam || task.count >= task.goal}
                  onClick={() => add(1)}
                >
                  + Manual rep
                </button>
                {!preview && (
                  <button
                    className="prime"
                    disabled={pending || ready}
                    onClick={() => {
                      if (cam) {
                        camera(false);
                        window.speechSynthesis?.cancel();
                        talk(false);
                        return;
                      }
                      if (!registered) {
                        void setup();
                        return;
                      }
                      camera(true);
                      talk(true);
                    }}
                  >
                    {cam
                      ? "Stop camera"
                      : registered
                        ? "Start auto camera"
                        : "Agree & register my face"}
                  </button>
                )}
              </div>
              {preview ? (
                <p>Sign in with Gmail to use hunter verification.</p>
              ) : (
                <>
                  <p>
                    ◉ Auto camera · Do any marked exercise in any order. Face
                    forward for arm sweeps and side steps, sideways for squats
                    and most floor work. For shoulder rolls, use a side view
                    with your ear visible. Similar variants credit the first
                    unfinished match. The final target clears your quest.
                  </p>
                  <p>
                    Only register yourself. Your first face template stays in
                    this browser for this Gmail until removed. No video or
                    template is uploaded. Verify once, then look where
                    comfortable. Losing the tracked person or detecting someone
                    else pauses counting and requires a new check. Continuous
                    tracking can make mistakes. Voice counts start at one per
                    movement each camera session. Manual reps are separate.
                  </p>
                  {registered && !cam && (
                    <button disabled={pending} onClick={() => void setup(true)}>
                      Remove local face template
                    </button>
                  )}
                  <p role="status">{notice}</p>
                </>
              )}
              <div className="controls">
                <label>
                  Swap movement
                  <select
                    disabled={cam || !!task.count}
                    value={task.id}
                    onChange={(e) => {
                      camera(false);
                      change({
                        id: +e.target.value,
                        goal: Math.min(task.goal, 10),
                        cameraCount: 0,
                      });
                    }}
                  >
                    {[
                      ...new Set([
                        task.id,
                        ...pool(tier, "Balanced"),
                        20,
                        21,
                        22,
                      ]),
                    ]
                      .filter(
                        (id) =>
                          id === task.id || !items.some((t) => t.id === id),
                      )
                      .map((id) => (
                        <option key={id} value={id}>
                          {moves[id][0]}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  Reps
                  <select
                    disabled={cam}
                    value={task.goal}
                    onChange={(e) => change({ goal: +e.target.value })}
                  >
                    {Array.from({ length: 100 }, (_, i) => i + 1)
                      .filter((n) => n >= task.count)
                      .map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                  </select>
                </label>
              </div>
              <div className="controls">
                <button
                  disabled={!window.speechSynthesis}
                  aria-pressed={voice}
                  onClick={() => {
                    if (voice) window.speechSynthesis?.cancel();
                    talk(!voice);
                  }}
                >
                  Voice {voice ? "on" : "off"}
                </button>

                <button onClick={() => choose((idx + 1) % items.length)}>
                  Next →
                </button>
              </div>
              <p>
                With System mic on, say “next”, “back”, “repeat”, “add one”,
                “undo” or “stop”.
              </p>
            </>
          )}
        </div>
      </div>
      {!locked && (
        <button
          className="prime w-full"
          disabled={!ready}
          onClick={() => claim()}
        >
          {ready ? "Claim rewards →" : "Complete all sets to claim rewards"}
        </button>
      )}
      <details className="mt-3">
        <summary>Progression · titles and training paths</summary>
        {[
          "Newly Awakened · Foundation",
          "First Blood",
          "Gate Scout · Builder",
          "Wolf Slayer · Vanguard",
          "Advanced training",
          "Silent Killer",
          "Mage of Death",
          "King of the Dead",
        ].map((title, i) => {
          const lv = [1, 2, 5, 10, 20, 25, 45, 75][i];
          return (
            <p key={lv}>
              {user.level >= lv ? "✓" : "◇"} Level {lv} · {title}
            </p>
          );
        })}
      </details>
      <p className="mt-3">
        Rest whenever needed. Stop if uncomfortable. You can skip a day without
        a penalty.
      </p>
    </section>
  );
}
