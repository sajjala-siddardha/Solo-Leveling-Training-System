import type { User } from "../types";
export function recall(user: User, query: string) {
  const q = query.trim().replace(/[.?!]+$/, ""),
    notes = user.notes || [];
  if (/^remember .+/i.test(q)) {
    const note = q.slice(9).trim().slice(0, 120);
    return {
      user: {
        ...user,
        notes: [...notes.filter((n) => n !== note), note].slice(-8),
      },
      text: "Saved. " + note,
    };
  }
  if (/^forget (everything|my notes)$/i.test(q))
    return { user: { ...user, notes: [] }, text: "Saved notes cleared." };
  if (/^what do you remember$/i.test(q))
    return { user, text: notes.join(". ") || "No saved notes." };
}
export function study(u: User, date: string, now: number): User {
  const days = u.studyDays || [];
  if (days.includes(date)) return u;
  if (!u.studyStart || now - u.studyStart > 86400000)
    return { ...u, studyStart: now };
  if (now - u.studyStart < 600000) return u;
  return {
    ...u,
    studyStart: 0,
    studyDays: [...days, date],
    stats: { ...u.stats, intelligence: u.stats.intelligence + 1 },
  };
}
export function scout(u: User, id: number, now: number): User {
  const c = u.campaign;
  if (!c?.ranks[id] || c.squad.includes(id)) return u;
  if (!c.scout)
    return { ...u, campaign: { ...c, scout: { id, end: now + 1800000 } } };
  if (c.scout.id !== id || now < c.scout.end) return u;
  const { scout, ...rest } = c;
  return { ...u, campaign: { ...rest, essence: c.essence + 1 } };
}
