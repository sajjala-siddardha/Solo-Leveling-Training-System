import { User } from "../types";
import { moves, dayKey } from "./training";
export async function generateSystemMessage(
  context: string,
  user: User,
  query = "",
) {
  const plan = user.history.find((h) => h.date === dayKey())?.plan;
  const task = plan?.items.find((x) => x.count < x.goal);
  const cue = task
    ? moves[task.id][0] +
      " • " +
      (task.goal - task.count) +
      " remaining. " +
      moves[task.id][1]
    : "Open today’s gate to choose your session, or rest if you’re done.";
  if (context === "LEVEL_UP")
    return (
      "Level " +
      user.level +
      " unlocked • " +
      user.title +
      " • 3 stat points earned."
    );
  if (context !== "ADVICE") return cue;
  if (/pain|dizz|hurt|injur|sick|chest/i.test(query))
    return "Stop the session. Seek qualified medical advice. For urgent symptoms, contact local emergency services.";
  const ai = (window as any).LanguageModel;
  try {
    if (ai && (await ai.availability()) === "available") {
      const model = await ai.create();
      try {
        return (
          "Device AI • " +
          (await model.prompt(
            "You are a concise, supportive training guide. No medical advice, punishment, or demands. Respect rest. Answer in under 50 words. Player level " +
              user.level +
              ". Current task: " +
              cue +
              " Question: " +
              query.slice(0, 400),
            { signal: AbortSignal.timeout(12000) },
          ))
        );
      } finally {
        model.destroy();
      }
    }
  } catch {}
  if (/tired|rest|easy|easier/i.test(query))
    return "Choose Recovery before starting, reduce your targets or take today off. No penalty.";
  if (/level|rank|title|xp/i.test(query))
    return (
      "Level " +
      user.level +
      " • " +
      user.title +
      ". " +
      (user.requiredXp - user.currentXp) +
      " XP to advance. A daily clear earns 150 XP."
    );
  if (/camera|track/i.test(query))
    return "Select a camera exercise and show the full movement in frame. Use the minus button to correct an extra rep.";
  return "Training guide • " + cue + " Ask about recovery, camera or XP.";
}
