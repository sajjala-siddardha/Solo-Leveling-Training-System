import assert from "node:assert/strict";
import { signals, tracker, route, supported } from "./services/motion.ts";
import { routine, logRep, autoClear } from "./services/training.ts";
function pose(points) {
  const joints = Array.from({ length: 33 }, () => ({
    x: 0,
    y: 0,
    visibility: 0,
  }));
  points.forEach(([x, y], i) => {
    joints[[11, 13, 15, 23, 25, 27][i]] = {
      x: x / 100,
      y: y / 100,
      visibility: 1,
    };
  });
  return signals(joints, 100, 100, 0);
}
const stand = pose([
  [40, 15],
  [40, 32],
  [40, 48],
  [40, 45],
  [40, 66],
  [40, 88],
]);
const squat = pose([
  [40, 31],
  [50, 31],
  [65, 31],
  [30, 57],
  [50, 61],
  [47, 85],
]);
const curl = pose([
  [40, 15],
  [40, 32],
  [51, 19],
  [40, 45],
  [40, 66],
  [40, 88],
]);
const plank = pose([
  [20, 40],
  [20, 55],
  [20, 70],
  [49, 44],
  [68, 47],
  [89, 50],
]);
const press = pose([
  [20, 56],
  [35, 61],
  [20, 70],
  [49, 55],
  [68, 54],
  [89, 53],
]);
function cycle(frames, interval = 180) {
  const count = tracker();
  return frames
    .flatMap((f) => [f, f])
    .map((f, i) => count(f.list, i * interval))
    .filter((i) => i !== undefined);
}
assert.deepEqual(cycle([stand, squat, stand]), [10]);
assert.deepEqual(cycle([stand, curl, stand]), [7]);
assert.deepEqual(cycle([plank, press, plank]), [16]);
assert.deepEqual(cycle([stand, squat, { list: [] }, stand]), []);
assert.deepEqual(cycle([stand, stand, stand]), []);
assert.deepEqual(cycle([stand, squat, stand, squat, stand]), [10, 10]);
assert.deepEqual(cycle([stand, squat, stand, squat, stand], 120), [10]);
assert.equal(route(7, [{ id: 20, count: 1, goal: 2 }]), 0);
assert.ok(
  pose([
    [20, 40],
    [20, 55],
    [20, 70],
    [49, 60],
    [68, 47],
    [89, 50],
  ]).tip,
);
let plan = routine(14, true);
assert.ok(plan.items.every((t) => supported(t.id)));
for (const id of [7, 2, 10, 1]) {
  for (let i = 0; i < 5; i++) {
    const ix = route(id, plan.items);
    assert.ok(ix >= 0);
    plan = logRep(plan, ix, 1, true);
  }
  assert.equal(route(id, plan.items), -1);
}
assert.ok(autoClear(plan, true));
assert.ok(plan.items.every((t) => t.cameraCount === t.goal));
console.log(
  "Motion cycles, interrupted reps, goal routing and automatic quest completion passed",
);

const croppedTop = pose([
  [20, 40],
  [20, 55],
  [20, 70],
  [49, 44],
  [68, 47],
]);
const croppedBottom = pose([
  [20, 56],
  [35, 61],
  [20, 70],
  [49, 55],
  [68, 54],
]);
assert.deepEqual(cycle([croppedTop, croppedBottom, croppedTop]), [16]);
const shallow = pose([
  [20, 42],
  [34, 55],
  [20, 70],
  [49, 44],
  [68, 47],
]);
assert.deepEqual(cycle([plank, shallow, plank]), []);
const consecutive = tracker();
const sequence = [
  plank,
  plank,
  press,
  { list: [] },
  press,
  plank,
  plank,
  plank,
  press,
  press,
  plank,
  plank,
];
assert.deepEqual(
  sequence.map((frame, i) => consecutive(frame.list, i * 160)).filter(Boolean),
  [16, 16],
);
assert.deepEqual(cycle([plank, press, { list: [] }, plank]), []);
assert.deepEqual(cycle([plank, plank, plank]), []);

function frame(points) {
  const raw = Array.from({ length: 33 }, (_, i) => ({
    x: (points[i]?.[0] ?? 0) / 100,
    y: (points[i]?.[1] ?? 0) / 100,
    visibility: points[i] ? 1 : 0,
  }));
  return signals(raw, 100, 100, 0);
}
const topView = {
  11: [35, 25],
  12: [65, 25],
  13: [32, 45],
  14: [68, 45],
  15: [30, 65],
  16: [70, 65],
  23: [42, 39],
  24: [58, 39],
};
const lowView = {
  ...topView,
  11: [35, 54],
  12: [65, 54],
  13: [19, 52],
  14: [81, 52],
};
const high = frame(topView),
  low = frame(lowView);
assert.deepEqual(cycle([high, low, high, low, high]), [16, 16]);
assert.deepEqual(cycle([high, press, high]), []);
assert.deepEqual(
  cycle([high, frame({ ...lowView, 15: [30, 80], 16: [70, 80] }), high]),
  [],
);
assert.deepEqual(
  cycle([high, frame({ ...lowView, 11: [35, 27], 12: [65, 27] }), high]),
  [],
);
assert.ok(frame({ ...lowView, 11: [35, 44] }).tip);
assert.deepEqual(cycle([high, frame({ ...lowView, 15: null }), high]), []);
const body = {
  11: [40, 25],
  13: [40, 40],
  15: [40, 55],
  23: [40, 55],
  25: [40, 72],
  27: [40, 90],
};
const standing = {
  ...body,
  12: [60, 25],
  14: [60, 40],
  16: [60, 55],
  24: [60, 55],
  26: [60, 72],
  28: [60, 90],
};
const lying = {
  11: [20, 60],
  13: [32, 61],
  15: [45, 61],
  23: [48, 60],
  25: [68, 60],
  27: [89, 60],
};
function check(id, start, end) {
  const first = frame(start),
    mid = frame({ ...start, ...end });
  assert.deepEqual(
    cycle([first, mid, first]),
    [id],
    "exercise " + id + " " + JSON.stringify([first, mid]),
  );
}
check(
  1,
  { ...body, 13: [25, 25], 15: [10, 25] },
  { 11: [24, 25], 13: [16, 37] },
);
check(2, standing, { 13: [25, 25], 15: [10, 25], 14: [75, 25], 16: [90, 25] });
check(3, { ...body, 29: [39, 90], 31: [48, 90] }, { 29: [39, 84] });
check(
  4,
  { ...body, 25: [60, 55], 27: [60, 78] },
  { 25: [60, 44], 27: [60, 65] },
);
check(5, { ...body, 7: [40, 14] }, { 11: [40, 20] });
check(6, { ...standing, 28: [55, 90] }, { 28: [76, 90] });
check(
  8,
  { ...body, 29: [39, 90], 31: [48, 90] },
  { 27: [55, 90], 29: [55, 90], 31: [63, 85] },
);
check(
  9,
  { ...standing, 13: [25, 25], 15: [25, 9], 14: [75, 25], 16: [75, 9] },
  { 13: [36, 13], 15: [32, 1], 14: [64, 13], 16: [68, 1] },
);
check(11, { ...lying, 25: [68, 35], 27: [78, 60] }, { 23: [48, 45] });
check(21, lying, { 25: [48, 40], 27: [48, 20] });
check(
  22,
  { ...body, 11: [60, 30], 13: [46, 40], 15: [46, 56] },
  { 15: [32, 50] },
);
check(17, { ...body, 28: [43, 90] }, { 25: [58, 66], 28: [5, 90] });
const table = {
  ...lying,
  12: [22, 60],
  14: [22, 73],
  16: [22, 87],
  13: [20, 73],
  15: [20, 87],
  25: [48, 75],
  26: [50, 75],
  27: [70, 75],
  28: [72, 75],
};
check(12, table, { 16: [1, 60], 25: [68, 60], 27: [89, 60] });
check(
  15,
  { ...table, 15: [20, 33], 16: [22, 33], 25: [48, 45], 26: [50, 45] },
  { 16: [1, 60], 25: [68, 60], 27: [89, 60] },
);
check(
  19,
  { ...lying, 12: [23, 60], 13: [20, 74], 15: [20, 88], 16: [23, 88] },
  { 16: [20, 60] },
);
check(
  13,
  { ...body, 11: [20, 30], 13: [20, 45], 15: [20, 60] },
  { 13: [5, 45] },
);
for (let i = 0; i < 23; i++) assert(supported(i));
