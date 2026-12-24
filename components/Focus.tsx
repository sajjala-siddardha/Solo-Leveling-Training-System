import React from "react";
export function Focus({
  completed,
  date,
  preview,
}: {
  completed: boolean;
  date: string;
  preview: boolean;
}) {
  const ua = navigator.userAgent,
    android = /Android/.test(ua),
    apple =
      /iPhone|iPad/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return (
    <details
      className="arena mt-4"
      data-cleared-day={!preview && completed ? date : ""}
    >
      <summary>
        Quest Focus ·{" "}
        {completed ? "Quest complete" : "Optional distraction pause"}
      </summary>
      <p className="mt-3">
        Missed days restart your streak and seven-day bonus progress. You keep
        all earned items and XP. Rest whenever needed.
      </p>
      {android ? (
        <p>
          Android · Settings → Digital Wellbeing → Focus mode. Choose YouTube
          and Instagram, then start a session. Use Take a break or turn it off
          after training.
        </p>
      ) : apple ? (
        <p>
          iPhone or iPad · Settings → Screen Time → App Limits. Set your own
          limit for YouTube and Instagram and adjust it after training.
        </p>
      ) : (
        <>
          <p>
            Chrome or Edge on desktop · The optional extension pauses new
            YouTube and Instagram page loads until midnight, a 10-minute break,
            or End focus. Completing a signed-in quest in this browser ends
            focus. Existing tabs may need a refresh.
          </p>
          <a
            href="/quest-focus.zip"
            download
            className="inline-block text-cyan-200 underline my-3"
          >
            Download Quest Focus extension (.zip)
          </a>
          <p>
            Extract the ZIP. Go to chrome://extensions or edge://extensions,
            enable Developer mode, then Load unpacked and choose the extracted
            folder. Open Quest Focus from Extensions and press Start focus. You
            can disable or remove it anytime.
          </p>
        </>
      )}
      <p className="mt-2">
        Phone app limits are managed on the phone. They do not automatically
        follow your quest.
      </p>
    </details>
  );
}
