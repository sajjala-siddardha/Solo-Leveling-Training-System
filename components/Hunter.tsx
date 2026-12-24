import React from "react";
import type { InventoryItem } from "../services/inventoryService";
import type { EquipmentSlot } from "../types";
const colors = {
  Common: "#d6ecff",
  Rare: "#49e5ff",
  Epic: "#c19aff",
  Legendary: "#ffcb62",
};
export function Hunter({ gear }: { gear: InventoryItem[] }) {
  const item = (s: EquipmentSlot) => gear.find((x) => x.slot === s);
  const tint = (s: EquipmentSlot) => {
    const it = item(s);
    return it ? colors[it.rarity] : "#5b7395";
  };
  const sword = item("weapon"),
    plate = item("armor"),
    cape = item("cloak");
  const metal = tint("armor"),
    edge = sword?.name === "Ember Fang" ? "#ff925c" : tint("weapon");
  return (
    <g stroke="#090f21" strokeWidth="2" strokeLinejoin="round" fill="#192239">
      <g className="h-backleg">
        <path d="M-16 -91L8 -78 -23 -46 -46 -10 -63 -14 -45 -60Z" />
        <path fill="#374664" d="M-11 -79L-41 -51 -53 -22 -33 -52Z" />
        <path d="M-41 -52L-25 -47 -48 -12 -38 -6 -38 -1 -72 -1 -66 -15Z" />
        <path
          fill={tint("boots")}
          d="M-46 -53L-25 -47 -32 -36 -49 -26 -40 -42 -53 -40Z"
        />
        {item("boots") && (
          <path d="M-60 -22L-70 -35 -65 -14 -51 -10Z" fill={tint("boots")} />
        )}
      </g>
      <g className="h-frontleg">
        <path d="M-9 -84L14 -94 49 -62 49 -19 67 -7 66 -1 32 -1 28 -49 -8 -61Z" />
        <path fill="#46547a" d="M5 -78L38 -59 47 -57 13 -88Z" />
        <path fill={tint("boots")} d="M27 -58L42 -65 54 -56 45 -40 32 -43Z" />
        <path
          fill={item("boots") ? "#31446c" : "#1b2438"}
          d="M26 -45L50 -41 48 -17 56 -11 29 -10Z"
        />
        {item("boots") && (
          <path
            fill={tint("boots")}
            d="M26 -42L44 -32 49 -38 45 -18 37 -22 34 -32Z"
          />
        )}
        <path stroke="#758cb5" d="M31 -3H66" />
      </g>
      <g className="h-body">
        {cape && (
          <g className="h-cape">
            <path
              fill="#34226c"
              stroke={tint("cloak")}
              d="M8 -144Q-53 -165 -97 -122T-164 -97L-137 -75 -155 -60 -99 -76 -109 -58Q-66 -62 -20 -102Z"
            />
            <path
              fill="#7751bc"
              stroke="none"
              d="M-7 -140Q-48 -162 -104 -114L-135 -94Q-75 -110 -53 -125L-90 -96Z"
            />
            <path
              fill="none"
              stroke={tint("cloak")}
              d="M-20 -123Q-92 -88 -138 -78"
            />
          </g>
        )}
        <path d="M-1 -139L-24 -136 -48 -107 -55 -79 -42 -76 -28 -104Z" />
        <path fill={tint("gloves")} d="M-47 -111L-32 -105 -41 -83 -55 -88Z" />
        <path
          fill="#151d35"
          d="M-24 -79L19 -85 8 -45 -10 -58 -58 -43 -35 -66Z"
        />
        <path fill="#374567" d="M-24 -79L-53 -48 -27 -59 0 -78Z" />
        <path
          fill={plate ? "#33436a" : "#202e48"}
          stroke={metal}
          d="M-23 -139L1 -150 27 -135 30 -117 15 -93 16 -81 -18 -82 -24 -114Z"
        />
        <path
          fill={metal}
          d="M-19 -137L7 -128 28 -133 23 -117 6 -107 -15 -116Z"
        />
        <path fill="#1b263e" d="M-19 -137L7 -122 28 -133 10 -114Z" />
        {plate && (
          <g fill={metal}>
            <path d="M-19 -111L6 -101 21 -110 15 -99 5 -95 -18 -103Z M-18 -99L6 -90 17 -95 14 -87 -16 -86Z" />
            <path d="M-10 -129L-34 -118 -31 -138 -42 -149 -17 -146 -4 -135Z" />
            <path fill="#252944" d="M-33 -144L-14 -139 -15 -132 -28 -126Z" />
            {plate.name === "Eclipse Plate" && (
              <path d="M-26 -140L-36 -164 -6 -142 0 -125Z" />
            )}
          </g>
        )}
        <path fill="#151922" d="M-19 -90L18 -88 15 -78 -20 -77Z" />
        <path fill="#ffe2a5" d="M-6 -90H8V-79H-6Z" />
        <path
          fill="#141c35"
          d="M-11 -144L-19 -166 -6 -185 18 -185 31 -166 24 -144 7 -136Z"
        />
        <path fill="#506586" d="M-12 -167L-4 -183 16 -182 26 -173 5 -178Z" />
        <path fill="#b4dafa" d="M-7 -175L10 -171 29 -170 21 -165 10 -163Z" />
        <path
          fill="#80fffa"
          stroke="none"
          d="M6 -163L25 -166 19 -161 10 -160Z"
        />
        <path fill="#354569" d="M4 -157L23 -159 20 -148 10 -145Z" />
        <path
          fill="#66e9e5"
          d="M-4 -182Q-29 -205 -53 -171L-37 -176 -45 -166Q-18 -185 -8 -170Z"
        />
        <path
          fill="#106a84"
          d="M-19 -150L10 -143 24 -149 20 -137 8 -132 -25 -142Z"
        />
        <g className="h-scarf">
          <path
            d="M-12 -143Q-32 -157 -71 -147T-119 -164L-104 -143 -120 -139Q-93 -128 -57 -139L-23 -132Z"
            fill="#1da7b9"
            stroke="#73fbff"
            strokeWidth="1"
          />
        </g>
        {item("necklace") && (
          <g stroke={tint("necklace")} fill="none">
            <path d="M-7 -139L9 -119 21 -135" />
            <path fill="#fafcff" d="M9 -126L15 -118 9 -111 3 -118Z" />
          </g>
        )}
        {item("rune") && (
          <g className="h-rune" stroke={tint("rune")} fill="none">
            <circle cx="-52" cy="-155" r="16" strokeDasharray="4 3" />
            <path d="M-52 -169L-43 -155 -52 -141 -61 -155Z" fill="#29234f" />
            <path d="M-52 -163V-147M-57 -155H-47" stroke="white" />
          </g>
        )}
        <g className="h-arm">
          <path d="M-17 -133L-29 -121 -11 -96 6 -99 0 -112Z" fill="#2e3a5c" />
          <path fill={metal} d="M-22 -141L-7 -139 1 -122 -19 -115 -35 -120Z" />
          <path d="M-31 -125L-14 -132 -3 -124" stroke="#c2dbfa" fill="none" />
          <g className="h-wrist">
            <path
              fill={item("gloves") ? "#384c69" : "#151e37"}
              d="M-12 -111L13 -113 38 -106 43 -91 4 -89 -9 -95Z"
            />
            <path
              fill={tint("gloves")}
              d="M1 -116L26 -109 31 -94 9 -86 12 -98Z"
            />
            {item("gloves") && (
              <path
                fill={tint("gloves")}
                d="M12 -112L6 -127 30 -111 34 -99 25 -108Z"
              />
            )}
            {sword && (
              <g fill={edge} stroke={edge} strokeWidth="1.5">
                <path d="M30 -81L60 -117" strokeWidth="6" stroke="#d7ad66" />
                <path d="M43 -124L55 -118 75 -100 61 -103Z" fill="#ffc56d" />
                <path
                  d={
                    sword.name === "Sovereign Edge"
                      ? "M53 -117L52 -136 68 -130 111 -207 141 -222 123 -169 80 -118 83 -105 63 -108Z"
                      : sword.name === "Nightpiercer"
                        ? "M52 -118L80 -153 73 -154 130 -200 113 -164 64 -108Z"
                        : sword.name === "Ember Fang"
                          ? "M51 -117Q111 -154 129 -190L118 -151 66 -106Z"
                          : "M51 -117L99 -174 117 -183 111 -161 65 -106Z"
                  }
                />
                <path
                  fill="#1b2843"
                  stroke="none"
                  d="M58 -112L108 -170 98 -149 67 -108Z"
                />
                <path d="M51 -117L103 -174" stroke="white" strokeWidth="2.4" />
                {Array.from({ length: sword.upgrade || 0 }, (_, j) => (
                  <circle
                    key={j}
                    cx={68 + 6 * j}
                    cy={-120 - 7 * j}
                    r="3"
                    fill="white"
                  />
                ))}
              </g>
            )}
            <path
              d="M31 -109L50 -110 56 -102 52 -91 37 -88 31 -96Z"
              fill={item("gloves") ? tint("gloves") : "#4e6385"}
            />
            {(["ring1", "ring2"] as const).map(
              (s, i) =>
                item(s) && (
                  <path
                    key={s}
                    d={"M" + (39 + i * 8) + " -108l3 15"}
                    stroke={tint(s)}
                    strokeWidth="5"
                  />
                ),
            )}
          </g>
        </g>
      </g>
    </g>
  );
}
export function Wardrobe({ gear }: { gear: InventoryItem[] }) {
  return (
    <div className="wardrobe">
      <svg
        viewBox="-176 -236 332 252"
        role="img"
        aria-label="Hunter with equipped items"
      >
        <circle
          cx="0"
          cy="-112"
          r="102"
          stroke="#739ede"
          strokeDasharray="2 8"
          fill="none"
        />
        <ellipse rx="100" ry="9" fill="#020719" />
        <Hunter gear={gear} />
      </svg>
      <div>
        <small>HUNTER LOADOUT</small>
        <p>{gear.length} / 9 slots</p>
        {gear.map((i) => (
          <div key={i.id} style={{ color: colors[i.rarity] }}>
            {i.name}
            {i.upgrade ? " +" + i.upgrade : ""}
          </div>
        ))}
        {!gear.length && <p>Equip gear from your item box to see it here.</p>}
      </div>
    </div>
  );
}
