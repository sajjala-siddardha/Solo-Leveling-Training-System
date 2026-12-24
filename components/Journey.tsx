import React from "react";
import type { User } from "../types";
import { study } from "../services/journey";
export function Journey({
  u,
  date,
  save,
}: {
  u: User;
  date: string;
  save: (u: User) => void;
}) {
  const [now, set] = React.useState(Date.now);
  React.useEffect(() => {
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const days = u.studyDays || [],
    done = days.includes(date),
    start = u.studyStart || 0,
    left = Math.ceil((start + 600000 - now) / 1000);
  const week = Array.from({ length: 7 }, (_, i) =>
    new Date(Date.parse(date) - (6 - i) * 86400000).toISOString().slice(0, 10),
  );
  const trained = week.filter((d) =>
    u.history.some((h) => h.completed && h.date === d),
  );
  return (
    <section className="bg-slate-900 border border-cyan-800 p-5 space-y-4 text-slate-200">
      <h2 className="text-cyan-300 text-xl">Discipline · Last 7 days</h2>
      <div className="flex gap-1">
        {week.map((d) => (
          <div key={d} className="flex-1 text-center bg-slate-800 py-2">
            {d.slice(-2)}
            <div className="text-cyan-300">
              {trained.includes(d) ? "◆" : "–"}
            </div>
            <div className="text-purple-300">
              {days.includes(d) ? "◆" : "–"}
            </div>
          </div>
        ))}
      </div>
      <p>
        Training {trained.length} · Study{" "}
        {week.filter((d) => days.includes(d)).length} · Both{" "}
        {trained.filter((d) => days.includes(d)).length}
      </p>
      <button
        className="border border-purple-400 p-3"
        disabled={done || left > 0}
        onClick={() => save(study(u, date, Date.now()))}
      >
        {done
          ? "Study complete · INT +1"
          : left > 0
            ? "Study · " +
              Math.floor(left / 60) +
              ":" +
              String(left % 60).padStart(2, "0")
            : start && now - start <= 86400000
              ? "Confirm study · INT +1"
              : "Start 10 min study · INT +1"}
      </button>
      <h3>Hunter aura · 3D battles</h3>
      {["#52edff", "#d499ff", "#ff9860", "#70ffae"].map((color, i) => (
        <button
          key={color}
          style={{
            color,
            border: (u.aura || "#52edff") === color ? "1px solid" : "none",
            padding: 8,
          }}
          onClick={() => save({ ...u, aura: color })}
        >
          {["Ice", "Void", "Ember", "Jade"][i]}
        </button>
      ))}
      <h3>System memory · Last 8 notes</h3>
      <p>
        Say “System, remember I train at six” or “System, awaken” for a briefing
        with your latest note. Notes sync with your profile. Avoid sensitive
        details.
      </p>
      {u.notes?.map((n, i) => (
        <div key={i} style={{ overflowWrap: "anywhere" }}>
          {n}{" "}
          <button
            className="text-red-300"
            onClick={() =>
              save({ ...u, notes: u.notes?.filter((_, j) => j !== i) })
            }
          >
            Remove
          </button>
        </div>
      ))}
    </section>
  );
}
