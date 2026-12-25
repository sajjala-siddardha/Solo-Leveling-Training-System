import React from "react";
const glyphs: Record<string, string> = {
  sun: "M0 -13V13M-13 0H13M-9 -9L9 9M9 -9L-9 9",
  tide: "M-13 -4Q-7 -10 0 -4T13 -4M-11 5Q-5 -1 0 5T11 5",
  night: "M4 -14Q-13 -2 8 12Q-12 11 -10 -4Z",
  spark: "M5 -14L-8 2H1L-4 14 9 -3H0Z",
  ruby: "M-9 -10Q-5 1 0 13Q6 4 9 -10L0 -4Z",
  frost: "M0 -14V14M-12 -7L12 7M-12 7L12 -7M-5 -10L0 -5 5 -10M-5 10L0 5 5 10",
  void: "M-14 0Q0 -16 14 0Q0 16 -14 0ZM0 -4V4",
};
export function Gem({ id, level }: { id: string; level: number }) {
  return (
    <g stroke="currentColor" strokeLinejoin="round" fill="none">
      {level >= 5 && (
        <g stroke="#ffdc83">
          <circle r="44" strokeDasharray="9 4" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              transform={"rotate(" + i * 30 + ")"}
              d="M0 -36L-3 -41 0 -48 3 -41Z"
              fill="currentColor"
            />
          ))}
        </g>
      )}
      {level >= 4 && (
        <path
          stroke="#ffe8a2"
          fill="#815524"
          d="M-22 -20L-29 -38 -11 -29 0 -47 11 -29 29 -38 22 -20Z"
        />
      )}
      {level >= 3 &&
        [-1, 1].map((n) => (
          <g key={n} transform={"scale(" + n + " 1)"} fill="currentColor">
            <path
              d="M15 -8L58 -27 43 -7 20 4 49 -3 34 12 16 16 35 18 18 27 9 17Z"
              fillOpacity=".55"
            />
            <path d="M21 -6L52 -22 33 -5Z" fill="white" />
          </g>
        ))}
      {level >= 2 && (
        <>
          <path
            d="M0 -34L29 -10 21 20 0 37 -21 20 -29 -10Z"
            fill="#0a1428"
            strokeWidth="2"
          />
          <circle r="32" strokeDasharray="2 5" />
        </>
      )}
      <path
        d="M0 -28L22 -6 13 15 0 30 -13 15 -22 -6Z"
        fill="#10182a"
        strokeWidth="3"
      />
      <path
        fill="currentColor"
        fillOpacity=".4"
        d="M0 -28L22 -6 0 30 -22 -6Z"
      />
      <path d="M-22 -6L0 -28 -14 -4 0 30Z" fill="currentColor" />
      <path
        d={glyphs[id]}
        stroke="white"
        strokeLinecap="round"
        strokeWidth="2.4"
      />
    </g>
  );
}
