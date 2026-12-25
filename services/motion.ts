type Joint = { x: number; y: number; visibility: number };
type Goal = { id: number; count: number; goal: number };
export const families = [
  [0, 10, 18],
  [1],
  [2],
  [7, 20],
  [13],
  [16],
  [21],
  [22],
  [14, 17],
  [6],
  [11],
  [19],
  [4],
  [9],
  [3],
  [8],
  [12],
  [15],
];
export const supported = (id: number) => families.some((f) => f.includes(id));
export function route(id: number, items: Goal[]) {
  const family = families.find((f) => f.includes(id));
  return items.findIndex((t) => family?.includes(t.id) && t.count < t.goal);
}
function angle(a: Joint, b: Joint, c: Joint) {
  const d = (p: Joint) => Math.atan2(p.y - b.y, p.x - b.x);
  return (Math.acos(Math.cos(d(a) - d(c))) * 180) / Math.PI;
}
const dist = (a: Joint, b: Joint) => Math.hypot(a.x - b.x, a.y - b.y);
type Signal = { depth?: number; id: number; home: boolean; peak: boolean };
export function signals(raw: Joint[], w: number, h: number, side: number) {
  const p = raw.map((j) => ({ ...j, x: j.x * w, y: j.y * h }));
  const ok = (...ids: number[]) => ids.every((i) => p[i]?.visibility > 0.6);
  const list: Signal[] = [];
  const add = (id: number, home: boolean, peak: boolean) =>
    list.push({ id, home, peak });
  const result = (tip = "") => ({ list, tip });
  if (!ok(11 + side, 23 + side))
    return result("Keep your shoulders and hips in view.");
  const [s, e, r, b, k, a] = [11, 13, 15, 23, 25, 27].map((i) => p[i + side]);
  const l = dist(s, b);
  if (l < Math.min(w, h) * 0.11) return result("Move closer to the camera.");
  const tilt = Math.abs(s.y - b.y) / l,
    flat = tilt < 0.42,
    up = b.y > s.y && tilt > 0.68;
  const legs = ok(25 + side, 27 + side),
    arms = ok(13 + side, 15 + side);
  const knee = legs ? angle(b, k, a) : 0,
    hip = legs ? angle(s, b, k) : 0;
  const elbow = arms ? angle(s, e, r) : 0,
    reach = arms ? angle(b, s, e) : 0;
  const wide = ok(27, 28) && Math.abs(p[27].x - p[28].x) > l * 0.85;
  const front = ok(11, 12) && dist(p[11], p[12]) > l * 0.5;
  if (up && legs && ok(29 + side, 31 + side) && knee > 145) {
    const heel = p[29 + side],
      toe = p[31 + side],
      lift = (toe.y - heel.y) / l;
    add(3, Math.abs(lift) < 0.065, lift > 0.14);
    add(
      8,
      Math.abs(lift) < 0.065 && Math.abs(a.x - b.x) < l * 0.33,
      lift < -0.09 && Math.abs(a.x - b.x) > l * 0.39,
    );
  }
  if (flat && legs && arms && ok(25, 26, 27, 28, 15, 16)) {
    const ankles = [p[27], p[28]],
      knees = [p[25], p[26]],
      hands = [p[15], p[16]];
    const above = knees.every((j) => j.y < b.y - 0.22 * l);
    const below = knees.every((j) => j.y > b.y + 0.23 * l);
    const extended = ankles.some(
      (j, i) =>
        Math.abs(j.x - b.x) > l * 0.89 &&
        Math.abs(j.y - b.y) < l * 0.48 &&
        Math.abs(hands[1 - i].x - s.x) > 0.64 * l &&
        Math.abs(hands[1 - i].y - s.y) < 0.45 * l,
    );
    add(
      12,
      below && hands.every((j) => j.y > s.y + 0.52 * l),
      extended && knees.some((j) => j.y > b.y + 0.28 * l),
    );
    add(
      15,
      above && hands.every((j) => j.y < s.y - 0.45 * l),
      extended && knees.some((j) => j.y < b.y - 0.28 * l),
    );
  }
  if (up && legs) {
    const split = wide && !front;
    if (!split) add(10, knee > 151 && hip > 139, knee < 114 && hip < 137);
    add(17, knee > 151, split && knee < 117);
    add(
      4,
      knee < 120 && k.y > b.y - 0.05 * l && k.y < b.y + 0.24 * l,
      knee < 125 && k.y < b.y - 0.26 * l,
    );
    if (
      front &&
      ok(25, 26, 27, 28) &&
      knee < 135 &&
      dist(p[25], p[26]) < 0.55 * dist(p[27], p[28])
    )
      return {
        list: [],
        tip: "Check your stance. Keep your knees tracking in line with your feet.",
      };
    if (front && ok(27, 28) && knee > 145)
      add(6, dist(p[27], p[28]) < l * 0.66, wide);
  }
  // Prefer the visible arm, even when the far shoulder scores higher.
  const push = [side, 1 - side]
    .map((i) => {
      const ids = [11, 13, 15, 23, 25].map((j) => j + i);
      const confidence = Math.min(...ids.map((j) => p[j]?.visibility ?? 0));
      if (confidence < 0.49) return;
      const [shoulder, elbow, wrist, hip, knee] = ids.map((j) => p[j]);
      const torso = dist(shoulder, hip);
      if (
        torso < Math.min(w, h) * 0.11 ||
        Math.abs(shoulder.x - hip.x) < 0.84 * torso ||
        Math.abs(shoulder.x - knee.x) < 1.18 * torso ||
        wrist.y - shoulder.y < 0.09 * torso ||
        Math.abs(wrist.x - shoulder.x) > 0.82 * torso
      )
        return;
      if (ok(27 + i) && angle(hip, knee, p[27 + i]) < 128) return;
      const depth = (wrist.y - shoulder.y) / torso;
      return {
        confidence,
        depth,
        bend: angle(shoulder, elbow, wrist),
        alignment: angle(shoulder, hip, knee),
      };
    })
    .filter((x) => x !== undefined)
    .sort((a, b) => b.confidence - a.confidence)[0];
  if (push) {
    if (push.alignment < 140)
      return {
        list: [],
        tip: "Check your hips. Keep shoulders, hips and knees aligned.",
      };
    list.push({
      id: 16,
      depth: push.depth,
      home: push.bend >= 139 && push.depth > 0.48,
      peak: push.bend <= 119,
    });
  }
  if (
    !push &&
    arms &&
    legs &&
    Math.abs(a.y - s.y) < 0.55 * l &&
    Math.abs(a.x - s.x) > 1.55 * l &&
    r.y > s.y + 0.25 * l &&
    hip < 145
  ) {
    return {
      list: [],
      tip: "Check your hips. Keep shoulders, hips and knees aligned.",
    };
  }
  if (arms) {
    if (
      up &&
      tilt > 0.92 &&
      elbow < 85 &&
      reach > 43 &&
      reach < 70 &&
      r.y > s.y &&
      r.y < b.y
    )
      return result("For curls, keep your elbows close to your sides.");
    if (up && tilt > 0.88 && reach < 42) add(7, elbow > 148, elbow < 88);
    if (up && elbow > 135) add(2, reach < 29, reach > 80);
    if (up && front && ok(15, 16) && r.y < s.y)
      add(9, elbow < 115 && reach > 55, elbow > 149 && reach > 135);
    if (
      !flat &&
      b.y > s.y &&
      tilt < 0.95 &&
      reach < 43 &&
      Math.abs(e.x - s.x) > 0.21 * l
    )
      add(22, elbow < 114, elbow > 154);
    if (
      !flat &&
      b.y > s.y &&
      r.y < s.y + 0.46 * l &&
      reach > 42 &&
      r.y > s.y - 0.46 * l
    )
      add(1, elbow > 148, elbow < 114);
    if (!flat && b.y > s.y && r.y > s.y + 0.5 * l && reach > 25 && tilt < 0.84)
      add(13, elbow > 150, elbow < 112);

    if (flat && ok(11, 12, 15, 16) && legs && hip > 145) {
      const near = Math.min(dist(p[15], p[12]), dist(p[16], p[11])) / l;
      add(19, near > 0.64 && r.y > s.y + 0.35 * l, near < 0.28);
    }
  }
  if (legs && (!arms || r.y < s.y + 0.23 * l)) {
    if (flat && knee > 132)
      add(21, hip > 151, hip < 115 && k.y < b.y - 0.3 * l);
    if (knee < 129 && k.y < b.y - 0.22 * l && Math.abs(a.y - s.y) < 0.35 * l)
      add(
        11,
        Math.abs(b.y - s.y) < 0.17 * l,
        b.y < s.y - 0.31 * l && hip > 144,
      );
  }
  return result(
    list.length ? "" : "Show your whole body and keep the camera steady.",
  );
}
export function tracker() {
  let phases = new Map<
      number,
      {
        phase: number;
        stable: number;
        start: number;
        last: number;
        top?: number;
      }
    >(),
    lastRep = -Infinity;
  return (list: Signal[], now: number) => {
    for (const id of phases.keys())
      if (
        !list.some((s) => s.id === id) &&
        (id !== 16 || now - phases.get(id)!.last > 240)
      )
        phases.delete(id);
    for (const { id, home, peak, depth } of list) {
      let f = phases.get(id);
      if (!f || now - f.last > 450 || now - f.start > 12000) {
        f = { phase: 0, stable: 0, start: now, last: now };
        phases.set(id, f);
      }
      f.last = now;
      if (id === 16 && home && depth !== undefined && f.phase !== 2)
        f.top = Math.max(f.top ?? 0, depth);
      const down =
        id === 16 && depth !== undefined
          ? peak && depth < (f.top ?? 0) - 0.13
          : peak;
      const up =
        id === 16 && depth !== undefined && f.phase === 2
          ? home && depth >= (f.top ?? 0) * 0.73
          : home;
      if (!(f.phase === 1 ? down : up)) {
        f.stable = 0;
        continue;
      }
      if (
        ++f.stable <
        (id === 16 &&
        f.phase === 1 &&
        depth !== undefined &&
        depth < (f.top ?? 0) - 0.25
          ? 1
          : 2)
      )
        continue;
      f.stable = 0;
      if (f.phase === 0) {
        f.start = now;
        f.phase = 1;
      } else if (f.phase === 1) f.phase = 2;
      else {
        const valid = now - f.start >= 480 && now - lastRep >= 700;
        phases.clear();
        phases.set(id, {
          phase: 1,
          stable: 0,
          start: now,
          last: now,
          top: depth,
        });
        if (valid) {
          lastRep = now;
          return id;
        }
      }
    }
  };
}
