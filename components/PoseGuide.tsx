import React from "react";
import { moves } from "../services/training";
const upright = "45,26 45,49 46,68 46,86 M45,28 45,47 45,61";
const floor = "19,64 45,64 65,64 86,64 M19,64 33,69 48,69";
const shapes: Record<string, string[]> = {
  knee: [upright, "52,36 35,56 58,62 52,86 M52,36 68,36 83,36"],
  elbow: [upright, "45,26 45,49 46,68 46,86 M45,28 45,47 58,32"],
  hip: [floor, "19,64 45,64 47,43 48,23 M19,64 33,69 48,69"],
  raise: [upright, "45,26 45,49 46,68 46,86 M12,26 45,26 78,26"],
  push: [
    "26,38 50,47 70,56 87,65 M26,38 26,52 26,67",
    "26,54 50,58 70,62 87,65 M26,54 40,61 26,67",
  ],
  wall: [
    "27,33 42,53 52,69 63,85 M27,33 16,33 5,33",
    "14,38 35,54 49,70 63,85 M14,38 20,49 5,33",
  ],
  kick: [
    "58,36 37,50 45,68 42,86 M58,36 39,41 39,60",
    "58,36 37,50 45,68 42,86 M58,36 39,41 19,45",
  ],
  bridge: [floor, "19,64 46,44 65,32 80,64 M19,64 33,69 48,69"],
  step: [
    upright,
    "45,26 45,49 37,68 25,86 M45,49 58,68 70,86 M45,28 45,47 45,61",
  ],
  lunge: [
    upright,
    "47,28 47,52 68,54 68,85 M47,52 40,80 14,85 M47,28 47,47 47,56",
  ],
  bird: [
    "25,42 55,42 55,69 81,69 M25,42 25,57 25,69",
    "25,42 55,42 55,69 81,69 M25,42 25,57 25,69 M25,42 5,42 M55,42 92,42",
  ],
  calf: [upright, "45,20 45,43 46,62 46,80 56,86 M45,22 45,41 45,55"],
  heel: [
    upright,
    "45,26 45,49 46,68 46,86 M45,49 56,68 72,85 78,80 M45,28 45,47 45,61",
  ],
  slide: [
    "45,26 45,49 46,68 46,86 M23,9 23,28 66,28 66,9",
    "45,26 45,49 46,68 46,86 M30,2 34,18 45,28 56,18 60,2",
  ],
  incline: [
    "35,31 55,52 70,68 85,85 M35,31 27,45 20,59 M4,62 22,62 22,87",
    "22,43 48,60 66,72 85,85 M22,43 36,53 20,59 M4,62 22,62 22,87",
  ],
  chair: [
    upright,
    "52,36 35,56 58,62 52,86 M52,36 68,36 83,36 M10,28 10,59 39,59 39,86",
  ],
  march: [
    "45,26 45,49 66,49 66,72 M45,28 45,47 56,49",
    "45,26 45,49 65,38 73,59 M45,28 45,47 56,49",
  ],
  roll: [upright, "45,22 45,49 46,68 46,86 M45,22 40,41 40,55"],
  dead: [floor, "19,64 45,64 45,42 68,42 M19,64 19,47 19,30 M45,64 86,52"],
  tap: [
    "26,38 50,47 70,56 87,65 M26,38 26,52 26,67",
    "26,38 50,47 70,56 87,65 M26,38 26,52 26,67 M26,38 42,50 29,39",
  ],
};
const mapping = [
  "chair",
  "wall",
  "raise",
  "calf",
  "march",
  "roll",
  "step",
  "elbow",
  "heel",
  "slide",
  "knee",
  "bridge",
  "bird",
  "incline",
  "lunge",
  "dead",
  "push",
  "lunge",
  "knee",
  "tap",
  "elbow",
  "hip",
  "kick",
];
export function PoseGuide({ id }: { id: number }) {
  const type = mapping[id];
  return (
    <details className="my-3">
      <summary className="cursor-pointer text-cyan-200">
        How to do it · pose guide
      </summary>
      <div className="flex items-center gap-2">
        {shapes[type].map((line, i) => {
          const [x, y] = line.split(" ")[0].split(",").map(Number);
          return (
            <div key={i} className="text-center flex-1">
              <svg
                viewBox="0 0 100 96"
                style={{ maxHeight: 125, width: "100%" }}
                aria-label={moves[id][0] + (i ? " movement" : " start")}
              >
                <path
                  d={"M" + line}
                  fill="none"
                  stroke={i ? "#73ffdf" : "#b1b3ff"}
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={
                    ["hip", "bridge", "dead", "push", "tap"].includes(type)
                      ? x - 10
                      : x
                  }
                  cy={
                    ["hip", "bridge", "dead", "push", "tap"].includes(type)
                      ? y
                      : y - 10
                  }
                  r="7"
                  fill="#e4efff"
                />
                {type === "wall" && (
                  <path d="M3 12V86" stroke="#687893" strokeWidth="3" />
                )}
              </svg>
              <small>{i ? "2 · MOVE" : "1 · START"}</small>
            </div>
          );
        })}
      </div>
      <p>
        Return slowly to the start. The sketch shows the main movement. Choose
        an easier variation or stop if uncomfortable.
      </p>
    </details>
  );
}
