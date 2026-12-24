import React, { useState } from "react";
import {
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithPopup,
} from "firebase/auth";
import { dayKey } from "../services/training";
const scope = "https://www.googleapis.com/auth/calendar.app.created";
export function GoogleAlerts({
  time,
  email,
  cleared,
  calendarId,
  remember,
}: {
  calendarId?: string;
  remember: (id: string) => void;
  time: string;
  email: string;
  cleared: boolean;
}) {
  const [busy, work] = useState(false),
    [msg, set] = useState("");
  async function change(stop: boolean) {
    const account = getAuth().currentUser;
    if (!account || account.email?.toLowerCase() !== email) return;
    work(true);
    set("Waiting for Google authorization…");
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope(scope);
      provider.setCustomParameters({ login_hint: email });
      const result = await reauthenticateWithPopup(account, provider);
      const token =
        GoogleAuthProvider.credentialFromResult(result)?.accessToken;
      if (!token || result.user.uid !== account.uid) throw Error();
      async function api(path: string, method = "GET", data?: unknown) {
        const res = await fetch(
          "https://www.googleapis.com/calendar/v3/" + path,
          {
            method,
            headers: {
              Authorization: "Bearer " + token,
              "Content-Type": "application/json",
            },
            body: data ? JSON.stringify(data) : undefined,
          },
        );
        if (res.status === 404 || res.status === 410) return null;
        if (!res.ok) throw Error();
        return res.status === 204 ? {} : res.json();
      }
      const name = "Solo Leveling • Quest reminders";
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const localKey = "questCalendar:" + account.uid;
      let cal = calendarId || localStorage.getItem(localKey);
      if (!cal && !stop) {
        const created = await api("calendars", "POST", {
          summary: name,
          timeZone: tz,
        });
        if (!created?.id) throw Error();
        cal = String(created.id);
        localStorage.setItem(localKey, cal);
        remember(cal);
      }
      if (!cal) {
        set("No reminder calendar found.");
        return;
      }
      const path = "calendars/" + encodeURIComponent(cal) + "/events";
      const results = await api(
        path + "?privateExtendedProperty=quest%3Ddaily&singleEvents=false",
      );
      if (!results) {
        localStorage.removeItem(localKey);
        remember("");
        set(
          "The old calendar was deleted. Set alerts again to create a new one.",
        );
        return;
      }
      const existing = results.items?.find(
        (i: any) =>
          i.recurrence && i.extendedProperties?.private?.quest === "daily",
      );
      if (stop) {
        if (existing)
          await api(path + "/" + encodeURIComponent(existing.id), "DELETE");
        set("Daily Calendar reminders are off.");
        return;
      }
      const start = new Date(dayKey() + "T" + time + ":00");
      if (cleared || start.getTime() <= Date.now())
        start.setDate(start.getDate() + 1);
      const data = {
        summary: "Check today’s training quest",
        description:
          "Open Solo Leveling to continue your daily quest. " + location.origin,
        start: { dateTime: start.toISOString(), timeZone: tz },
        end: {
          dateTime: new Date(+start + 15 * 60000).toISOString(),
          timeZone: tz,
        },
        recurrence: ["RRULE:FREQ=DAILY"],
        transparency: "transparent",
        extendedProperties: { private: { quest: "daily" } },
        reminders: {
          useDefault: false,
          overrides: [
            { method: "email", minutes: 0 },
            { method: "popup", minutes: 0 },
          ],
        },
      };
      const event = await api(
        path + (existing ? "/" + encodeURIComponent(existing.id) : ""),
        existing ? "PUT" : "POST",
        data,
      );
      if (!event?.id) throw Error();
      set(
        "Calendar scheduled for " +
          time +
          " daily. Enable Google Calendar notifications on your phone.",
      );
    } catch {
      set(
        "Calendar setup was not confirmed. Check Google permissions or use the calendar file instead.",
      );
    } finally {
      work(false);
    }
  }
  return (
    <div className="mt-5">
      <strong>Gmail + Google Calendar</strong>
      <p>
        Create or update a daily email and phone reminder at {time}. Google will
        ask for access to calendars created by this app. The schedule runs even
        when closed, including days already completed. Update it here if the
        time changes. Use either this schedule or the calendar file to avoid
        duplicates.
      </p>
      <div className="controls">
        <button disabled={busy || !time} onClick={() => change(false)}>
          Set daily Google alerts
        </button>
        <button disabled={busy} onClick={() => change(true)}>
          Stop Google alerts
        </button>
      </div>
      <p role="status">{msg}</p>
    </div>
  );
}
