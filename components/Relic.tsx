import React from "react";
import type { InventoryItem } from "../services/inventoryService";
const paths: Record<string, string[]> = {
  weapon: [
    "M76 8L83 7 80 25 42 65 32 55Z",
    "M20 48L47 75 55 73 24 42ZM15 80L32 62 39 69 21 87Z",
    "M79 12L38 60 45 61 76 26Z",
  ],
  armor: [
    "M33 13L45 26 55 26 67 13 90 27 80 48 71 43 72 76 50 88 28 76 29 43 20 48 10 27Z",
    "M18 30L35 20 50 39 65 20 82 30 66 47 50 54 34 47Z",
    "M50 39L63 54 50 77 37 54Z",
  ],
  boots: [
    "M43 12H79L72 64 84 70 83 84H16L13 73 38 59Z",
    "M41 17H83V30H39ZM19 75H80V80H19Z",
    "M45 37L67 47 44 53Z",
  ],
  cloak: [
    "M38 16Q50 4 62 16L76 29 85 85 55 74 17 87 25 31Z",
    "M50 35L33 72 45 67 53 40 71 75 61 37Z",
    "M50 22L59 31 50 40 41 31Z",
  ],
  gloves: [
    "M25 20L34 26 36 12 47 22 52 9 60 23 69 14 74 41 61 61 65 83H27L32 58 15 38 20 32 32 40Z",
    "M29 64H65L70 75H25Z",
    "M48 30L60 41 47 55 37 41Z",
  ],
  ring: [
    "M50 23A32 32 0 1 0 51 23ZM50 35A20 20 0 1 1 49 35Z",
    "M26 24L37 10H63L74 24 50 48Z",
    "M39 20H62L50 37Z",
  ],
  necklace: [
    "M15 12L50 50 85 12 80 32 50 63 20 32Z",
    "M50 39L70 60 50 90 30 60Z",
    "M50 49L60 61 50 78 40 61Z",
  ],
  rune: [
    "M50 6L83 36 67 82 50 94 33 82 17 36Z",
    "M50 6V94L17 36Z",
    "M50 23L63 45 50 72 37 45Z",
  ],
  potion: [
    "M37 17H63V38C101 67 72 91 50 90S0 67 37 38Z",
    "M24 56Q41 45 75 57C76 89 25 90 24 56ZM33 12H67V23H33Z",
    "M45 55H55V74H45ZM41 60H59V69H41Z",
  ],
  box: [
    "M11 40L21 22H79L89 40V78H11Z",
    "M11 40H89V51H11ZM23 22H31V78H23ZM69 22H77V78H69Z",
    "M50 35L61 49 50 64 39 49Z",
  ],
};
export function Relic({ item }: { item: InventoryItem }) {
  const key = item.slot?.replace(/[12]/g, "") || item.type;
  return (
    <svg className="relic" viewBox="0 0 100 100" aria-hidden="true">
      {(paths[key] || paths.rune).map((d, i) => (
        <path
          key={i}
          d={d}
          fillRule="evenodd"
          fill={["#171830", "currentColor", "#fff"][i]}
          stroke="currentColor"
          strokeWidth={i ? 1 : 3}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
