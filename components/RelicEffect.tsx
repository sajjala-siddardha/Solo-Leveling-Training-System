import React from "react";
import type { Run } from "../services/raids";
import "./relicEffect.css";
export function RelicEffect({ run }: { run: Run }) {
  const stone = run.relic!;
  const n = stone.level;
  return (
    <svg
      className="relicEffect"
      aria-hidden
      viewBox="0 0 900 380"
      preserveAspectRatio="none"
      style={{ color: stone.color }}
    >
      <g stroke="currentColor" fill="none" strokeLinecap="round">
        {stone.id === "ruby" &&
          [0, 1, 2].map((i) => (
            <path
              key={i}
              className="rTrail"
              pathLength="1"
              strokeWidth={7 + n}
              style={{ animationDelay: i * 0.12 + "s" }}
              d={"M680 144 Q470 " + (480 - 230 * i) + " 254 196"}
            />
          ))}
        {stone.id === "frost" &&
          Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              className="rRise"
              style={{ animationDelay: i * 0.049 + "s" }}
              fill="#74baff"
              fillOpacity=".6"
              stroke="white"
              strokeWidth="2"
              d={
                "M" +
                (530 + i * 34) +
                " 350l-12 -90 20 -" +
                (65 + n * 6 + (i % 3) * 14) +
                " 15 90 -7 83Z"
              }
            />
          ))}
        {stone.id === "void" && (
          <g transform="translate(650 190)">
            <g className="rSun">
              <circle r="65" fill="#06031a" strokeWidth={5 + n} />
              {[0, 55, 110].map((i) => (
                <ellipse
                  key={i}
                  rx="131"
                  ry="29"
                  transform={"rotate(" + i + ")"}
                  strokeWidth="5"
                  strokeDasharray="120 20"
                />
              ))}
            </g>
          </g>
        )}
        {stone.id === "sun" && (
          <>
            <path
              className="rTrail"
              pathLength="1"
              strokeWidth={18 + n * 3}
              d="M260 194 Q450 105 650 195"
            />
            <g transform="translate(650 195)">
              <g className="rSun">
                <circle
                  r="50"
                  stroke="white"
                  strokeWidth="5"
                  fill="currentColor"
                />
                {Array.from({ length: 12 + n * 2 }, (_, i) => (
                  <path
                    key={i}
                    transform={"rotate(" + (360 * i) / (12 + n * 2) + ")"}
                    d="M61 0L137 -5 89 7Z"
                    fill="currentColor"
                  />
                ))}
              </g>
            </g>
          </>
        )}
        {stone.id === "tide" && (
          <>
            {[0, 1, 2].map((i) => (
              <path
                key={i}
                className="rTrail"
                style={{ animationDelay: i * 0.12 + "s" }}
                strokeWidth={7 + n}
                pathLength="1"
                d={"M180 282 Q280 " + (50 + i * 55) + " 425 218 T751 137"}
              />
            ))}
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                className="rRise"
                style={{ animationDelay: i * 0.13 + "s" }}
                cx="258"
                cy="274"
                rx="97"
                ry="24"
                strokeWidth="6"
              />
            ))}
            <path
              className="rRise"
              d="M261 217v52m-26 -26h52"
              strokeWidth="14"
              stroke="white"
            />
          </>
        )}
        {stone.id === "night" &&
          Array.from({ length: 1 + (run.allies?.length ?? 0) }, (_, i) => (
            <g key={i} transform={"rotate(" + (i * 67 - 39) + " 650 186)"}>
              <path
                className="rTrail"
                style={{ animationDelay: i * 0.135 + "s" }}
                pathLength="1"
                strokeWidth={16 + n * 2}
                d="M469 226Q637 88 847 215"
              />
              <path
                className="rTrail"
                style={{ animationDelay: i * 0.135 + "s" }}
                pathLength="1"
                strokeWidth="3"
                stroke="white"
                d="M469 226Q637 88 847 215"
              />
            </g>
          ))}
        {stone.id === "spark" && (
          <>
            {[
              "M574 0L663 74 606 85 699 137 650 148 681 238",
              "M758 8L690 69 729 80 667 126",
              "M260 204L380 157 358 210 496 161 466 210 662 188",
            ].map((d, i) => (
              <g key={i}>
                <path
                  className="rTrail"
                  style={{ animationDelay: i * 0.08 + "s" }}
                  pathLength="1"
                  strokeWidth={9 + n}
                  d={d}
                />
                <path
                  className="rTrail"
                  style={{ animationDelay: i * 0.08 + "s" }}
                  pathLength="1"
                  strokeWidth="4"
                  stroke="white"
                  d={d}
                />
              </g>
            ))}
          </>
        )}
        <g transform="translate(650 191)">
          <circle
            className="rRing"
            r="101"
            strokeWidth="4"
            strokeDasharray="30 9"
          />
        </g>
      </g>
    </svg>
  );
}
