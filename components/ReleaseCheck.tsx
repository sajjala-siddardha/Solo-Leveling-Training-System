import React, { useEffect, useState, useRef } from "react";
import { canRefresh, isNewBundle } from "../services/releases";
export function ReleaseCheck({
  saved,
  busy,
}: {
  saved: boolean;
  busy: boolean;
}) {
  const [ready, setReady] = useState(false);
  const lastAction = useRef(Date.now());
  useEffect(() => {
    if (!import.meta.env.PROD) return;
    const entry = document
      .querySelector<HTMLScriptElement>(
        'script[type="module"][src^="/assets/index-"]',
      )
      ?.getAttribute("src");
    if (!entry) return;
    let stopped = false,
      checking = false,
      last = 0;
    const controller = new AbortController();
    async function check() {
      if (checking || document.hidden || Date.now() - last < 15000) return;
      last = Date.now();
      checking = true;
      try {
        const res = await fetch("/", {
          cache: "no-store",
          signal: controller.signal,
          credentials: "omit",
          redirect: "error",
        });
        if (res.ok) {
          const html = await res.text();
          if (!stopped) setReady(isNewBundle(entry!, html));
        }
      } catch {
        /* Keep the current session while offline. */
      } finally {
        checking = false;
      }
    }
    const touch = () => {
      lastAction.current = Date.now();
    };
    const events = ["pointerdown", "keydown", "input", "scroll"];
    for (const e of events)
      window.addEventListener(e, touch, { passive: true, capture: true });
    document.addEventListener("visibilitychange", check);
    window.addEventListener("online", check);
    window.addEventListener("pageshow", check);
    const interval = setInterval(check, 300000);
    void check();
    return () => {
      stopped = true;
      controller.abort();
      clearInterval(interval);
      for (const e of events) window.removeEventListener(e, touch, true);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("online", check);
      window.removeEventListener("pageshow", check);
    };
  }, []);
  useEffect(() => {
    if (!ready || !saved || busy) return;
    const timer = setInterval(() => {
      const active = !!document.querySelector(
        'dialog[open],video,.voicePanel button[aria-pressed="true"],[data-chat-active="yes"],input:focus,textarea:focus,select:focus',
      );
      if (
        canRefresh({
          saved,
          busy: busy || active,
          visible: !document.hidden && document.hasFocus(),
          online: navigator.onLine,
          idle: Date.now() - lastAction.current,
        })
      ) {
        try {
          const key = "last-auto-refresh";
          if (Date.now() - Number(sessionStorage.getItem(key) || 0) < 120000)
            return;
          sessionStorage.setItem(key, String(Date.now()));
        } catch {
          return;
        }
        location.reload();
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [ready, saved, busy]);
  return ready ? (
    <div
      role="status"
      className="max-w-6xl mx-auto bg-slate-800 p-3 rounded-xl text-cyan-100"
    >
      New release available.{" "}
      {!saved
        ? "Reopen after saving or leaving preview."
        : busy
          ? "Your session can continue. Updates will wait."
          : "The app will refresh when idle."}
    </div>
  ) : null;
}
