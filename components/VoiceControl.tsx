import React, { useState, useEffect, useRef } from "react";
import { clean } from "../services/commands";
export type WorkoutControl = {
  index: number;
  handle: (s: string) => string | undefined;
};
export function VoiceControl({
  run,
  control,
}: {
  run: (s: string) => Promise<string>;
  control: React.RefObject<WorkoutControl | null>;
}) {
  const [on, enable] = useState(false),
    [note, set] = useState("");
  const request = useRef(run);
  request.current = run;
  useEffect(() => {
    if (!on) return;
    const R =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!R) {
      set("Speech recognition unavailable. Type a command in Training guide.");
      enable(false);
      return;
    }
    const r = new R();
    let until = 0,
      live = true,
      restart = 0,
      busy = false,
      attempts = 0,
      ignore = 0;
    function stop() {
      enable(false);
    }
    function say(s: string) {
      if (!live) return;
      set(s);
      if (window.speechSynthesis) {
        speechSynthesis.cancel();
        const speech = new SpeechSynthesisUtterance(s);
        speech.onend = () => {
          ignore = Date.now() + 280;
        };
        speechSynthesis.speak(speech);
      }
    }
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = false;
    r.onresult = async (e: any) => {
      attempts = 0;
      if (
        !live ||
        busy ||
        Date.now() < ignore ||
        window.speechSynthesis?.speaking
      )
        return;
      const result = e.results[e.results.length - 1];
      if (!result.isFinal) return;
      const phrase = clean(result[0].transcript);
      const wake = /^(hey )?system\b/.test(phrase);
      const cmd = phrase.replace(/^(hey )?system\b */, "");
      if (/^(stop|stop listening|pause)$/.test(cmd)) {
        control.current?.handle("stop");
        stop();
        set("Microphone off.");
        return;
      }
      if (wake && !cmd) {
        until = Date.now() + 14000;
        say("Yes, hunter. I’m listening.");
        return;
      }
      const simple = /^(next|back|add one|undo|repeat|coach .+)$/.test(cmd);
      if (!wake && !simple && Date.now() > until) return;
      until = 0;
      busy = true;
      try {
        const local = control.current?.handle(cmd);
        const reply =
          local ?? (await request.current(cmd.replace(/^coach /, "")));
        if (live) say(reply);
      } catch {
        say("I could not complete that command.");
      } finally {
        busy = false;
      }
    };
    function begin() {
      if (!live || document.hidden) return;
      try {
        r.start();
      } catch {
        stop();
        set("Mic unavailable. Tap to try again.");
      }
    }
    r.onerror = (e: any) => {
      if (e.error !== "no-speech") {
        live = false;
        stop();
        set(
          "Speech recognition stopped. Check microphone permission and network.",
        );
      }
    };
    r.onend = () => {
      if (live && ++attempts <= 3) restart = window.setTimeout(begin, 450);
      else stop();
    };
    const hide = () => {
      if (document.hidden) {
        stop();
        set("Microphone off while hidden.");
      }
    };
    document.addEventListener("visibilitychange", hide);
    begin();
    set("Listening for “System”");
    return () => {
      live = false;
      clearTimeout(restart);
      document.removeEventListener("visibilitychange", hide);
      r.onend = r.onerror = r.onresult = null;
      r.abort();
      window.speechSynthesis?.cancel();
    };
  }, [on]);
  return (
    <div className="voicePanel">
      <button
        aria-pressed={on}
        onClick={() => {
          if (on) set("Microphone off.");
          enable(!on);
        }}
      >
        {on ? "● Stop listening" : "◎ Enable System mic"}
      </button>
      <div>
        <p role="status">{note || "Say “System” for a spoken reply."}</p>
        <small>
          Visible app only. Your browser may send speech for recognition.
        </small>
      </div>
      <details>
        <summary>Commands</summary>
        <p>
          “System, equip Dawnfang” · “System, remove my boots” · “System, change
          squats to leg raises” · “System, set push-ups to 20” · “System,
          status” · “stop listening”. You can also type commands in Training
          guide.
        </p>
      </details>
    </div>
  );
}
