import {GoogleAlerts} from './GoogleAlerts'
import React, { useState, useEffect } from "react";
import { User } from "../types";
import { dayKey } from "../services/training";
export function Reminder({
  user,
  save,preview,
}: {preview:boolean;
  user: User;
  save:React.Dispatch<React.SetStateAction<User|null>>;
}) {
  const [message, set] = useState("");
  const starts = user.history
    .flatMap((h) => (h.started ? [h.started] : []))
    .slice(-7)
    .sort();
  const suggested = starts[Math.floor(starts.length / 2)] || "18:00";
  const time = user.reminder || suggested;
  const today = user.history.find((h) => h.date === dayKey());
  const key = "ascent-alert-" + user.email;
  const [enabled, enable] = useState(() => localStorage.getItem(key) === "on");
  useEffect(() => {
    if (!enabled || today?.completed) return;
    const check = async () => {
      const now = new Date(),
        [h, m] = time.split(":").map(Number);
      const delta = now.getHours() * 60 + now.getMinutes() - h * 60 - m;
      if (
        delta < 0 ||
        delta >= 60 ||
        localStorage.getItem(key + "-day") === dayKey()
      )
        return;
      const body =
        "Level " +
        user.level +
        " • " +
        (today?.started ? "Resume your workout" : "Your daily gate is ready");
      set(body);
      localStorage.setItem(key + "-day", dayKey());
      try {
        const sw = await navigator.serviceWorker.ready;
        await sw.showNotification("Solo Leveling", {
          body,
          icon: "/hunter-192.png",
        });
      } catch {}
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [enabled, time, user, today]);
  useEffect(()=>{
 if(!enabled||!today?.completed||localStorage.getItem(key+'-cleared')===dayKey()||!('serviceWorker' in navigator))return
 localStorage.setItem(key+'-cleared',dayKey())
 navigator.serviceWorker.ready.then(sw=>sw.showNotification('Quest complete',{body:'Rewards collected. Your training log is updated.',icon:'/hunter-192.png',tag:'quest-clear-'+today.date})).catch(()=>set('Enable notifications in device settings.'))
 },[today?.completed,enabled,key])
 function calendar() {
    const d = new Date(),
      [h, m] = time.split(":").map(Number);
    d.setHours(h, m, 0, 0);
    if (d.getTime() < Date.now()) d.setDate(d.getDate() + 1);
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Solo Leveling//Training//EN",
      "BEGIN:VEVENT",
      "UID:daily-gate-" + time.replace(":", "") + "@sololeveling",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
        "Z",
      "DTSTART:" +
        dayKey(d).replace(/-/g, "") +
        "T" +
        time.replace(":", "") +
        "00",
      "DURATION:PT15M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:Solo Leveling training",
      "URL:" + location.origin,
      "DESCRIPTION:Open " + location.origin,
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      "DESCRIPTION:Training time",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([lines.join("\r\n")], { type: "text/calendar" }),
    );
    a.download = "training.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  return (
    <details className="arena mt-4">
      <summary>
        Training reminder · {time} · {enabled ? "On" : "Off"}
      </summary>
      <p>
        {starts.length
          ? "Suggested from your recent workout start times"
          : "Default until you log a workout"}{" "}
        · {suggested} local time
      </p>
      <div className="controls">
        <input
          aria-label="Training time"
          type="time"
          value={time}
          onChange={(e) => save({ ...user, reminder: e.target.value })}
        />
        <button onClick={() => save({ ...user, reminder: "" })}>
          Auto time
        </button>
        <button
          onClick={async () => {
            if (
              !enabled &&
              (!("Notification" in window) ||
                (await Notification.requestPermission()) !== "granted")
            ) {
              set("Alerts unavailable. Use the calendar option.");
              return;
            }
            localStorage.setItem(key, enabled ? "off" : "on");
            enable(!enabled);
            set("");
          }}
        >
          {enabled ? "Disable alerts" : "Enable alerts"}
        </button>
        <button onClick={calendar}>Add to calendar</button>
      </div>
      <p>
        Device alerts run while open. They skip finished workouts and announce quest completion. Import the
        calendar file once for a fixed daily alert when closed. Edit it in your
        calendar if your schedule changes.
      </p>
      <p role="status">{message}</p>
 {!preview?<GoogleAlerts calendarId={user.calendarId} remember={id=>save(old=>old&&old.email===user.email?{...old,calendarId:id}:old)} time={time} email={user.email} cleared={!!today?.completed}/>:<p>Sign in with Gmail to connect Google Calendar reminders.</p>}
    </details>
  );
}
