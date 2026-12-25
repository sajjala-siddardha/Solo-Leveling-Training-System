import React from "react";
import { Hunter } from "./Hunter";
import type { InventoryItem } from "../services/inventoryService";
import { gates, intent, type Move, type Run } from "../services/raids";
import "./battle.css";
export type Exchange = { before: Run; after: Run; move: Move; id: number };
const crests = [
  "M-30 -164C-83 -220 -119 -154 -84 -126Q-65 -112 -56 -142C-96 -151 -62 -189 -44 -145Z",
  "M-12 -178L-62 -250 -47 -193 -99 -212 -50 -149Z",
  "M-24 -160L-52 -194 -46 -235 -62 -212 -90 -244 -72 -195 -108 -214 -98 -187 -68 -179 -46 -147Z",
  "M-15 -176L-121 -227 -81 -179 -118 -186 -82 -149 -43 -146Z",
  "M-33 -150L-63 -152 -106 -198 -86 -125 -62 -111 -30 -112Z",
  "M-12 -178Q-97 -196 -69 -244Q-147 -158 -36 -139Z",
];
function Guardian({
  i,
  room,
  shade = false,
}: {
  i: number;
  room?: number;
  shade?: boolean;
}) {
  const ink = shade ? "#100e30" : "#111326",
    steel = shade ? "#362667" : "#393851";
  if (room === 0)
    return (
      <g className="specter" stroke="currentColor" strokeWidth="3">
        <path
          fill="currentColor"
          opacity=".6"
          d="M-66 -45Q-110 -114 -26 -151L-34 -206Q12 -189 17 -131L55 -167Q96 -108 53 -51L13 -24 -12 -40 -34 -6 -32 -42Z"
        />
        <path fill={ink} d="M-50 -128L0 -155 51 -123 32 -66 0 -43 -30 -64Z" />
        <path
          fill="currentColor"
          d="M-62 -146L-9 -112 0 -63 -24 -105ZM62 -146L9 -112 0 -63 24 -105Z"
        />
        <path fill="#fff" d="M-34 -109L-6 -93 -24 -91ZM34 -109L6 -93 24 -91Z" />
      </g>
    );
  return (
    <g
      fill={ink}
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinejoin="round"
    >
      {[-1, 1].map((d) => (
        <g key={d} transform={"scale(" + d + " 1)"}>
          {room === 2 && [1, 3, 5].includes(i) && (
            <g className="wing">
              <path
                fill={steel}
                d="M-35 -94L-95 -183 -167 -198 -116 -154 -180 -162 -118 -113 -154 -124 -100 -65Z"
              />
              <path
                d="M-148 -182L-59 -106 -127 -135 -67 -120Z"
                fill="currentColor"
              />
            </g>
          )}
          <path d="M-10 -76L-60 -83 -80 -57 -63 -21 -91 -6 -86 0 -37 -3 -21 -32Z" />
          <path fill={steel} d="M-73 -59L-49 -67 -40 -42 -52 -13 -63 -37Z" />
          <path
            fill="currentColor"
            d="M-76 -15L-93 0 -72 -6Z M-57 -16L-72 0 -50 -6Z"
          />
        </g>
      ))}
      <g className="monsterChest">
        <path d="M-74 -140L0 -168 70 -141 44 -67 0 -30 -44 -67Z" fill={steel} />
        {[-1, 1].map((d) => (
          <g key={d} transform={"scale(" + d + " 1)"}>
            <path d="M0 -83L-33 -108 -65 -105 -32 -82 0 -68M-36 -71L0 -47 0 -62Z" />
            <g className={d === 1 ? "claw" : "farClaw"}>
              <path d="M-56 -134L-96 -129 -116 -79 -158 -64 -154 -28 -125 -34 -99 -31 -72 -70Z" />
              <path
                fill={steel}
                d="M-44 -140L-91 -166 -122 -122 -114 -100 -66 -122Z"
              />
              <path d="M-58 -128L-97 -140 -110 -116Z" fill="currentColor" />
              <path
                fill={steel}
                d="M-137 -83L-91 -97 -93 -46 -141 -32 -161 -55Z"
              />
              <path
                fill="currentColor"
                d="M-150 -60L-188 -27 -158 -39 -169 -12 -135 -43 -140 -20 -111 -43Z"
              />
            </g>
          </g>
        ))}
        <path d="M0 -105L18 -83 0 -57 -18 -83Z" fill="currentColor" />
        <path d="M0 -92L7 -82 0 -71 -7 -82Z" fill="white" />
        <g transform="translate(-13 0)">
          {[-1, 1].map((d) => (
            <g key={d} transform={"scale(" + d + " 1)"}>
              <path
                d={room === 2 ? crests[i] : "M-42 -142L-65 -183 -30 -164Z"}
                fill={room === 2 ? "currentColor" : steel}
              />
            </g>
          ))}
          <path
            fill={ink}
            d="M0 -199L49 -164 36 -114 0 -91 -41 -119 -52 -160Z"
          />
          <path
            fill={steel}
            d="M0 -199L0 -146 -44 -166Z M0 -199L43 -167 22 -166Z"
          />
          <path
            fill="currentColor"
            d="M0 -188L10 -163 0 -145 -10 -163Z M-45 -155L-8 -138 -34 -135Z M43 -155L9 -138 31 -135Z"
          />
          <path
            d="M-36 -145L-15 -139M16 -139L34 -145"
            stroke="white"
            strokeWidth="5"
          />
          <path
            d={
              i === 3
                ? "M-24 -132L15 -126 -33 -82Z"
                : "M-33 -125L-21 -96 -12 -118 0 -110 14 -118 21 -96 34 -125 0 -115Z"
            }
            fill="currentColor"
          />
        </g>
      </g>
    </g>
  );
}
function World({ index }: { index: number }) {
  return (
    <>
      <defs>
        <radialGradient id="riftSky" cx=".58" cy=".46" r=".65">
          <stop stopColor="currentColor" stopOpacity=".7" />
          <stop offset=".55" stopColor="#232344" />
          <stop offset="1" stopColor="#080e20" />
        </radialGradient>
        <linearGradient id="obsidian" x2="0" y2="1">
          <stop stopColor="#444965" />
          <stop offset="1" stopColor="#080b1b" />
        </linearGradient>
        <linearGradient id="beam">
          <stop stopColor="#8af7ff" stopOpacity="0" />
          <stop offset=".8" stopColor="#7ee2ff" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
      </defs>
      <rect width="900" height="380" fill="url(#riftSky)" />
      <g transform="translate(464 135)">
        <circle r="94" fill="currentColor" />
        <circle cx={index * 5 - 21} cy="-8" r="91" fill="#141633" />
        <circle r="102" stroke="#fff" fill="none" opacity=".4" />
        <circle
          r="126"
          stroke="currentColor"
          fill="none"
          strokeDasharray="1 10"
          strokeWidth="9"
          className="seal"
        />
        <path
          fill="none"
          stroke="currentColor"
          opacity=".7"
          d="M0 -125L73 0 0 125 -73 0Z M0 -120V120 M-116 0H116"
        />
      </g>
      <path
        fill="#161832"
        d="M0 130L92 55 225 194 298 131 364 192 411 161 478 206 569 143 595 172 708 79 792 140 900 35V300H0Z"
      />
      <path
        fill="currentColor"
        opacity=".25"
        d="M92 55L225 194 135 143 144 160ZM298 131L364 192 323 175ZM708 79L675 154 641 165Z"
      />
      {[0, 1].map((d) => (
        <g key={d} transform={d ? "translate(900) scale(-1 1)" : ""}>
          {[0, 1, 2, 3].map((j) => (
            <g
              key={j}
              transform={
                "translate(" +
                (j * 96 + 20) +
                " 286) scale(" +
                (1.24 - j * 0.24) +
                ")"
              }
            >
              <path
                fill="#0e1128"
                stroke="#343858"
                strokeWidth="3"
                d="M-53 2V-18L-36 -34V-193L-46 -206V-229L-20 -222 26 -247 42 -211 29 -185V-43L49 -12V2Z"
              />
              <path fill="#242843" d="M12 -18V-191L26 -202V-32Z" />
              <path
                fill="none"
                stroke="currentColor"
                opacity=".6"
                strokeWidth="3"
                d="M-9 -167L2 -142 -9 -119 -20 -142Z M-9 -107V-60"
              />
            </g>
          ))}
          <path
            d="M0 233L100 201 126 228 174 215 252 271 339 256 407 290H0Z"
            fill="#0e1224"
          />
        </g>
      ))}
      <path fill="url(#obsidian)" d="M0 283H900V380H0Z" />
      <g stroke="currentColor" opacity=".28" fill="none">
        <ellipse cx="448" cy="319" rx="394" ry="31" />
        <ellipse
          cx="448"
          cy="319"
          rx="363"
          ry="26"
          strokeWidth="3"
          strokeDasharray="4 12"
        />
        {Array.from({ length: 15 }, (_, j) => (
          <path key={j} d={"M" + j * 63 + " 283l" + (j - 7) * 54 + " 102"} />
        ))}
      </g>
      <path
        fill="#080f21"
        d="M0 349L78 326 132 354 205 349 286 380H0ZM900 310L826 352 754 345 661 380H900Z"
      />
      {Array.from({ length: 37 }, (_, j) => (
        <circle
          key={j}
          className="mote"
          cx={(j * 163 + 13) % 900}
          cy={60 + ((j * 79) % 290)}
          r={1 + (j % 3)}
          fill="currentColor"
          style={{ animationDelay: -(j % 13) * 0.32 + "s" }}
        />
      ))}
    </>
  );
}
export function BattleStage({
  run,
  gear,
  squad,
  event,
  still,
}: {
  run: Run;
  gear: InventoryItem[];
  squad: number[];
  event?: Exchange;
  still: boolean;
}) {
  const i = run.gate,
    g = gates[i],
    a = intent(run),
    move = event?.move;
  const kill =
    event &&
    (event.after.room !== run.room || event.after.result === "Victory");
  const counter = event && !kill && move !== "Elixir" && move !== "Relic";
  const crit = move === "Strike" && (run.rounds + 1) % run.build.crit === 0;
  const hit = event ? (kill ? run.enemy : run.enemy - event.after.enemy) : 0;
  const lost = counter
    ? move === "Guard"
      ? Math.ceil(a.damage * 0.15)
      : a.damage
    : 0;
  const healed =
    event && (move === "Elixir" || (move === "Relic" && !kill))
      ? Math.max(0, event.after.hp - run.hp)
      : 0;
  const scale = [0.67, 0.76, 1][run.room];
  const cls = [
    "stage",
    still ? "quiet" : "",
    event ? "playing" : "",
    move,
    kill ? "fall" : "",
    counter ? "retaliate" : "",
    crit ? "critical" : "",
    a.rage ? "rage" : "",
    a.label === "Heavy blow" ? "heavy" : "",
    !event && run.result ? "ended " + run.result : "",
  ].join(" ");
  return (
    <div className={cls} key={event?.id || "idle"}>
      <svg
        viewBox="0 0 900 380"
        role="img"
        aria-label={
          "Hunter facing " +
          (run.room === 2
            ? g[2]
            : run.room === 1
              ? "Iron Sentinel"
              : "Gate Wisp") +
          " with " +
          squad.length +
          " shadows"
        }
        style={{ color: g[4] }}
      >
        <World index={i} />
        <g className="lens">
          <ellipse fill="#050819" cx="688" cy="319" rx={149 * scale} ry="17" />
          <g transform={"translate(690 315) scale(" + scale + ")"}>
            <g className="enemy">
              <Guardian i={i} room={run.room} />
            </g>
          </g>
          {squad.map((n, j) => (
            <g
              key={n}
              transform={
                "translate(" +
                [88, 169, 125][j] +
                " " +
                [245, 151, 323][j] +
                ")"
              }
              style={{ color: gates[n][4] }}
            >
              <g className={"spirit spirit" + j}>
                <g transform={"scale(" + [0.44, 0.36, 0.39][j] + ")"}>
                  <Guardian i={n} shade />
                </g>
              </g>
            </g>
          ))}
          <g transform="translate(278 322)">
            <g className="fighter">
              <ellipse fill="#030615" rx="86" ry="11" />
              <Hunter gear={gear} />
              {run.relic && (
                <g
                  transform="translate(-13 -128)"
                  style={{
                    color: run.relic.color,
                    filter: "drop-shadow(0 0 6px currentColor)",
                  }}
                >
                  <circle
                    r="16"
                    fill="#091427"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path d="M0 -15L11 -2 0 14 -11 -2Z" fill="currentColor" />
                  <path d="M0 -15L0 14 -7 -2Z" fill="white" />
                  {Array.from({ length: run.relic.level }, (_, i) => (
                    <circle
                      key={i}
                      cx={i * 6 - (run.relic!.level - 1) * 3}
                      cy="20"
                      r="2"
                      fill="currentColor"
                    />
                  ))}
                </g>
              )}
            </g>
            {move === "Guard" && (
              <g
                className="shield"
                stroke="#9efbff"
                strokeWidth="5"
                fill="#3effe855"
              >
                <path d="M62 -198L130 -178 123 -86 84 -33 48 -85 12 -168Z" />
                <path d="M72 -175L108 -120 80 -67 44 -120Z" fill="none" />
              </g>
            )}
            {move === "Elixir" && (
              <g className="medicine" fill="#6bffb6">
                <ellipse
                  rx="90"
                  ry="15"
                  stroke="#68ffad"
                  fill="none"
                  strokeWidth="5"
                />
                <path d="M-14 -122V-150H12V-122H40V-96H12V-68H-14V-96H-42V-122Z" />
              </g>
            )}
          </g>
          {move === "Strike" && (
            <path
              className="slashFx"
              d="M494 56Q775 148 466 313Q663 158 494 56"
              fill={crit ? "#ffe16a" : "#c0ffff"}
            />
          )}
          {(move === "Burst" || move === "Legion") && (
            <g className="blast">
              <path
                fill={move === "Legion" ? "#b8a0ff" : "url(#beam)"}
                d="M285 202L628 128 582 173 740 167 634 208 749 255 590 218 630 260Z"
              />
              <path
                stroke="white"
                strokeWidth="7"
                fill="none"
                d="M310 202L451 181 439 201 580 189 566 207 691 201"
              />
            </g>
          )}
          {counter && (
            <path
              className="enemyFx"
              fill="currentColor"
              d="M630 103Q213 65 321 315Q286 150 630 103Z"
            />
          )}
          {event && hit > 0 && (
            <g transform="translate(618 197)">
              <g className="sparks">
                {Array.from({ length: 13 }, (_, j) => (
                  <path
                    key={j}
                    d="M22 0L112 -4 45 6Z"
                    transform={"rotate(" + j * 27 + ")"}
                    fill={j % 2 ? "white" : "#ffd871"}
                  />
                ))}
              </g>
            </g>
          )}
        </g>
        {event && (
          <g
            fontSize="42"
            fontWeight="900"
            textAnchor="middle"
            stroke="#101429"
            strokeWidth="7"
            paintOrder="stroke"
            fill="white"
          >
            {hit > 0 && (
              <text x="650" y="114" className="dmg">
                {crit ? "CRIT " : ""}−{hit}
              </text>
            )}
            {lost > 0 && (
              <text x="272" y="119" className="dmg late" fill="#ffacae">
                −{lost}
              </text>
            )}
            {healed > 0 && (
              <text x="278" y="142" className="dmg" fill="#79ffc1">
                +{healed}
              </text>
            )}
          </g>
        )}
      </svg>
      <div className="stageTag">
        {run.result ||
          (event
            ? crit
              ? "Critical strike"
              : move
            : a.rage
              ? "Enraged"
              : g[0])}
      </div>
    </div>
  );
}
