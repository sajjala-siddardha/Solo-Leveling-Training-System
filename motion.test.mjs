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
