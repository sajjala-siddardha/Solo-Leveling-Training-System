export const moves = [
  ["Chair squat", "Use a stable chair. Sit back gently, then stand.", "knee"],
  ["Wall push-up", "Face a wall. Bend your elbows, then press away.", "elbow"],
  ["Arm sweep", "Raise both arms out to the sides, then lower them.", "raise"],
  ["Calf raise", "Use support. Rise onto your toes, then slowly lower.", ""],
  ["Seated march", "Sit tall. Lift one knee at a time. Count each lift.", ""],
  ["Shoulder roll", "Roll both shoulders slowly backwards.", ""],
  ["Side step", "Step sideways, bring feet together and alternate.", ""],
  [
    "Standing curl",
    "Keep elbows by your sides. Curl both hands up and lower.",
    "elbow",
  ],
  ["Heel tap", "Tap one heel forward at a time. Count each tap.", ""],
  [
    "Wall slide",
    "Slide your arms up a wall in a comfortable range and return.",
    "",
  ],
  ["Squat", "Sit your hips back, then stand tall.", "knee"],
  [
    "Glute bridge",
    "Lie on your back with knees bent. Lift hips gently and lower.",
    "",
  ],
  [
    "Bird dog",
    "From all fours extend opposite arm and leg. Alternate sides.",
    "",
  ],
  [
    "Incline push-up",
    "Use a fixed, stable surface. Lower your chest and press away.",
    "elbow",
  ],
  [
    "Reverse lunge",
    "Step back and bend both knees, then return. Alternate.",
    "",
  ],
  [
    "Dead bug",
    "Lie on your back. Slowly extend opposite arm and leg, then switch.",
    "",
  ],
  [
    "Push-up",
    "Keep your trunk steady as you bend and extend the elbows.",
    "elbow",
  ],
  [
    "Split squat",
    "Use a staggered stance. Lower and rise. Switch halfway.",
    "",
  ],
  ["Slow squat", "Lower for three counts. Return at a steady pace.", "knee"],
  [
    "Shoulder tap",
    "From a high plank, tap opposite shoulders alternately.",
    "",
  ],
  [
    "Dumbbell curl",
    "Start with light weights by your sides. Keep elbows close. Curl both weights and lower slowly.",
    "elbow",
  ],
  [
    "Lying leg raise",
    "Lie on your back. Keep knees softly bent. Lift legs toward vertical, then lower through a comfortable range.",
    "hip",
  ],
  [
    "Triceps kickback",
    "Hinge forward slightly. Keep upper arms still. Straighten both elbows behind you, then bend them again.",
    "elbow",
  ],
];
export type Task = {
  id: number;
  goal: number;
  count: number;
  cameraCount?: number;
};
export type Plan = { focus: string; tier: number; items: Task[] };
export const tiers = ["Foundation", "Builder", "Vanguard", "Advanced"];
export const focuses = ["Balanced", "Strength", "Mobility", "Recovery"];
export const unlocked = (level: number) =>
  level >= 20 ? 3 : level >= 10 ? 2 : level >= 5 ? 1 : 0;
export function pool(tier: number, focus: string) {
  const ids = moves.map((_, i) => i).slice(0, [10, 14, 16, 20][tier]);
  if (focus === "Recovery") return [5, 4, 8, 2, 6, 9];
  if (focus === "Mobility")
    return [2, 3, 4, 5, 6, 8, 9, ...ids.filter((i) => [12, 15].includes(i))];
  if (focus === "Strength") return ids.filter((i) => ![4, 5, 6, 8].includes(i));
  return ids;
}
export function daily(
  date: string,
  level: number,
  focus = "Balanced",
  size = 4,
  tier = unlocked(level),
): Plan {
  if (focus === "Personal routine" || focus === "Camera circuit")
    return routine(level, focus === "Camera circuit");
  const options = pool(tier, focus),
    day = Math.floor(Date.parse(date) / 86400000);
  const items = Array.from(
    { length: Math.min(size, options.length) },
    (_, i) => ({
      id: options[(day + i) % options.length],
      goal:
        focus === "Recovery"
          ? 3
          : 4 + 2 * tier + Math.min(2, Math.floor((level - 1) / 2)),
      count: 0,
    }),
  );
  if (tier > 0 && ["Strength", "Balanced"].includes(focus)) {
    const first = [0, 10, 14, 16][tier];
    if (items.every((t) => t.id < first))
      items[items.length - 1].id = first + (day % [0, 4, 2, 4][tier]);
  }
  return { focus, tier, items };
}
export function dayKey(d = new Date()) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export function counter() {
  let phase = 0,
    last = 0,
    seen = 0,
    stable = 0;
  return (angle: number, t: number, raise = false) => {
    if (t - seen > 700 || !Number.isFinite(angle)) {
      phase = stable = 0;
    }
    seen = t;
    const extended = raise ? angle < 30 : angle > 150,
      bent = raise ? angle > 78 : angle < 112;
    if (!(phase === 1 ? bent : extended)) {
      stable = 0;
      return false;
    }
    if (++stable < 2) return false;
    stable = 0;
    if (phase === 2) {
      phase = 1;
      if (t - last > 750) {
        last = t;
        return true;
      }
    } else phase++;
    return false;
  };
}

export function routine(level: number, cameraOnly = false): Plan {
  return {
    focus: cameraOnly ? "Camera circuit" : "Personal routine",
    tier: unlocked(level),
    items: (cameraOnly ? [0, 1, 2, 7] : [20, 16, 21, 10, 22]).map((id) => ({
      id,
      count: 0,
      goal: id === 16 ? 100 : cameraOnly ? 5 : 10,
    })),
  };
}
export function logRep(
  plan: Plan,
  index: number,
  delta: number,
  cam = false,
): Plan {
  return {
    ...plan,
    items: plan.items.map((t, i) => {
      if (index !== i) return t;
      const count = Math.min(t.goal, Math.max(0, t.count + delta));
      return {
        ...t,
        count,
        cameraCount: Math.min(
          count,
          (t.cameraCount || 0) + (cam && count > t.count ? 1 : 0),
        ),
      };
    }),
  };
}

export function autoClear(plan: Plan, fromCamera: boolean) {
  return (
    plan.items.length > 0 &&
    plan.items.every((t) => t.count === t.goal) &&
    (fromCamera || plan.items.some((t) => !!t.cameraCount))
  );
}
export function nextStreak(
  user: {
    history: { completed: boolean; date: string }[];
    streak: number;
    streakAnchor?: string;
  },
  today: string,
) {
  return user.streakAnchor === today ||
    user.history.some(
      (h) => h.completed && Date.parse(today) - Date.parse(h.date) === 86400000,
    )
    ? user.streak + 1
    : 1;
}
