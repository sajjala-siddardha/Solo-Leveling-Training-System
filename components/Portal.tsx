import { ReleaseCheck } from "./ReleaseCheck";
import React, { useState, useEffect, useRef } from "react";
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
let offer: InstallEvent | undefined;
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  offer = e as InstallEvent;
});
export function Nav() {
  const modal = useRef<HTMLDialogElement>(null);
  const [installed, done] = useState(
    matchMedia("(display-mode: standalone)").matches ||
      !!(navigator as any).standalone,
  );
  const [platform, choose] = useState(
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      ? 2
      : /Android/.test(navigator.userAgent)
        ? 1
        : /Macintosh/.test(navigator.userAgent)
          ? 3
          : /Linux|CrOS/.test(navigator.userAgent)
            ? 4
            : 0,
  );
  useEffect(() => {
    if (!installed && location.pathname === "/download" && !modal.current?.open)
      modal.current?.showModal();
    const finish = () => {
      done(true);
      modal.current?.close();
    };
    window.addEventListener("appinstalled", finish);
    return () => window.removeEventListener("appinstalled", finish);
  }, []);
  async function download() {
    if (offer) {
      const event = offer;
      offer = undefined;
      try {
        await event.prompt();
        if ((await event.userChoice).outcome === "accepted") return;
      } catch {}
    }
    modal.current?.showModal();
  }
  return (
    <nav className="hunterNav">
      <span>
        <img src="/hunter-192.png" width="36" height="36" alt="" />
        SOLO LEVELING
      </span>
      {!installed && <button onClick={download}>↓　Download app</button>}
      <dialog
        ref={modal}
        className="download"
        aria-label="Download Solo Leveling"
      >
        <button
          className="float-right"
          onClick={() => {
            modal.current?.close();
            history.replaceState(null, "", "/");
          }}
          aria-label="Close"
        >
          ×
        </button>
        <small>SOLO LEVELING</small>
        <h2>Download app</h2>
        {platform !== 1 && platform !== 2 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              margin: "14px 0",
            }}
          >
            <img
              src="/install-qr.png"
              width="116"
              height="116"
              alt="Scan to open installation on your phone"
            />
            <p>Scan with your phone camera to install Solo Leveling.</p>
          </div>
        )}
        <button
          onClick={() => {
            modal.current?.close();
            void download();
          }}
        >
          Install for {["Windows", "Android", "iOS", "Mac", "Linux"][platform]}{" "}
          ↓
        </button>
        <p>
          Install the free web app for a full-screen training space. Your Gmail
          account keeps your progress across devices.
        </p>
        <div className="flex flex-wrap gap-2 my-5">
          {["Windows", "Android", "iPhone / iPad", "Mac", "Linux"].map(
            (p, i) => (
              <button
                key={i}
                aria-pressed={platform === i}
                onClick={() => choose(i)}
              >
                {p}
              </button>
            ),
          )}
        </div>
        <p>
          {
            [
              "Open this site in Edge or Chrome. Select the install icon in the address bar, or open the browser menu and choose Apps → Install this site as an app. Confirm Install.",
              "Open this site in Chrome. Tap ⋮ → Add to Home screen → Install.",
              "Open this site in Safari. Tap Share → Add to Home Screen. Enable Open as Web App if shown, then tap Add.",
              "In Safari use File → Add to Dock. In Chrome choose the install icon in the address bar.",
              "Open this URL in Chrome or Chromium. Select the install icon in the address bar or use the browser menu to install the site.",
            ][platform]
          }
        </p>
        <p className="mt-5">
          Already installed? Launch Solo Leveling from your home screen or Start
          menu. You can also use every training feature here in the browser.
        </p>
      </dialog>
    </nav>
  );
}
export function Portal({
  login,
  preview,
  status,
  reset,
}: {
  login: () => void;
  preview: () => void;
  status: string;
  reset: () => void;
}) {
  return (
    <main className="portal">
      <Nav />
      <ReleaseCheck saved={true} busy={false} />
      <section className="front">
        <div className="pitch">
          <small>✦　PERSONAL TRAINING SYSTEM</small>
          <h1>
            SOLO
            <br />
            <em>LEVELING</em>
          </h1>
          <p>
            Turn your workouts into daily quests. Train at your pace, earn XP
            and unlock your next rank.
          </p>
          <div className="actions">
            <button onClick={login}>Continue with Google　→</button>
            <button onClick={preview}>Try without saving</button>
          </div>
          <div className="sub">
            Free on web, mobile and Windows · Gmail for cloud saves
          </div>
          {status && (
            <div role="alert">
              {status} <button onClick={reset}>Reset sign-in</button>
            </div>
          )}
        </div>
        <div className="vista">
          <img
            src="/gate.svg"
            alt="A radiant cyan gate above a mountain pass under a violet sky"
          />
        </div>
      </section>
      <section className="perks">
        {[
          [
            "01",
            "Daily quests",
            "Choose from 23 exercises. Clear dungeons, defeat bosses and recruit your shadow army.",
          ],
          [
            "02",
            "Camera tracking",
            "Count supported reps on your device or log them by hand.",
          ],
          [
            "03",
            "Voice instructor",
            "Hear cues and control sets by voice on supported browsers.",
          ],
          [
            "04",
            "Smart reminders",
            "Get a suggested start time from your recent sessions.",
          ],
        ].map(([key, title, body], i) => (
          <article key={key}>
            <span>{["◇", "◎", "≋", "◷"][i]}</span>
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
      <footer>
        Use the same Gmail on any device to restore your progress. Camera and
        microphone are optional.
      </footer>
    </main>
  );
}
