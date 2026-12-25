import type { InventoryItem } from "./inventoryService";
import type { Plan } from "./training";
import type { User } from "../types";
export const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const key = (s: string) => clean(s).replace(/ /g, "").replace(/s$/, "");
export function order(
  input: string,
  user: User,
  bag: InventoryItem[],
  plan: Plan,
  labels: string[],
  locked: boolean,
  index?: number,
): { text: string; plan?: Plan; user?: User } | undefined {
  const s = clean(input)
    .replace(/^(hey )?system\b ?/, "")
    .replace(/^(please |can you |could you )/, "")
    .replace(/ please$/, "");
  if (!s) return { text: "I’m listening. What would you like to change?" };
  if (/^(my )?(status|progress|report|quest status)$/.test(s))
    return {
      text:
        "Level " +
        user.level +
        ". " +
        plan.items.filter((t) => t.count >= t.goal).length +
        " of " +
        plan.items.length +
        " sets cleared. " +
        user.gold +
        " gold.",
    };
  if (/^(help|commands|what can you do)$/.test(s))
    return {
      text: "Try add 10 push-ups, set squats to 20, swap curls for leg raises, drop wall push-ups, equip best gear, open shop, or open dungeons.",
    };
  if (
    /^(equip|wear) (my |the )?(best|strongest) (gear|equipment|weapon|armor)$/.test(
      s,
    )
  ) {
    const equipment = { ...user.equipment };
    const score = (i: InventoryItem) =>
      Object.values(i.bonuses ?? {}).reduce<number>(
        (sum, n) => sum + (n ?? 0),
        0,
      );
    const chosen: string[] = [];
    for (const slot of new Set(bag.map((i) => i.slot))) {
      if (
        !slot ||
        (!s.endsWith("gear") && !s.endsWith("equipment") && !s.endsWith(slot))
      )
        continue;
      const best = bag
        .filter((i) => i.slot === slot)
        .sort((a, b) => score(b) - score(a))[0];
      if (best && score(best) > 0 && equipment[slot] !== best.id) {
        equipment[slot] = best.id;
        chosen.push(best.name);
      }
    }
    return chosen.length
      ? {
          user: { ...user, equipment },
          text:
            "Equipped by total stat bonuses: " +
            chosen.join(", ") +
            (user.campaign?.run && !user.campaign.run.result
              ? ". Active battle gear stays fixed."
              : "."),
        }
      : { text: "No stronger matching gear found." };
  }
  const equipment = s.match(
    /^(equip|wear|put on|unequip|take off|remove) (?:my |the )?(.+)$/,
  );
  if (equipment) {
    const removing = ["remove", "unequip", "take off"].includes(equipment[1]),
      name = key(equipment[2]);
    const owned = bag.filter(
      (i) => i.slot && (!removing || user.equipment[i.slot] === i.id),
    );
    const exact = owned.filter((i) => key(i.name) === name);
    const options = exact.length
      ? exact
      : owned.filter(
          (i) =>
            key(i.slot!) === name || (name === "sword" && i.slot === "weapon"),
        );
    if (options.length !== 1)
      return {
        text: options.length
          ? "Which item? " + options.map((i) => i.name).join(", ")
          : "No matching gear. Check the item box and say its name.",
      };
    const it = options[0],
      slot = it.slot!;
    if (!removing && user.equipment[slot] === it.id)
      return { text: it.name + " is already equipped." };
    return {
      text:
        it.name +
        (removing ? " removed." : " equipped.") +
        (user.campaign?.run && !user.campaign.run.result
          ? " Your current battle loadout stays fixed."
          : ""),
      user: {
        ...user,
        equipment: { ...user.equipment, [slot]: removing ? null : it.id },
      },
    };
  }
  const alias: Record<string, number> = {
    curl: 7,
    legraise: 21,
    tricepkickback: 22,
    dumbbell: 20,
    tricep: 22,
    pressup: 16,
    bodyweightsquat: 10,
  };
  const resolve = (raw: string) => {
    const k = key(raw);
    return alias[k] ?? labels.findIndex((n) => key(n) === k);
  };
  if (/^(what (weapons|items|equipment) do i have|inventory|gear)$/.test(s))
    return {
      text:
        bag
          .filter((i) => i.slot)
          .map((i) => i.name)
          .join(", ") ||
        "No gear yet. Open the starter chest in your item box.",
    };
  const add = s.match(
    /^(?:add|include) (?:(\d+) )?(.+?)(?: to (?:my |the )?(?:quest|plan|workout))?$/,
  );
  const drop = s.match(/^(?:drop|delete|skip) (.+)$/);
  if (add || drop) {
    if (locked) return { text: "Today’s quest is already complete." };
    const id = resolve(add?.[2] ?? drop![1]);
    if (!Number.isInteger(id) || !labels[id])
      return { text: "Name an exercise from the exercise library." };
    const current = plan.items.find((t) => t.id === id);
    if (drop) {
      if (!current || current.count || plan.items.length <= 3)
        return {
          text: "Only unstarted sets can be dropped. Keep at least three exercises.",
        };
      return {
        plan: { ...plan, items: plan.items.filter((t) => t.id !== id) },
        text: "Dropped " + labels[id] + ".",
      };
    }
    const goal = Number(add?.[1] ?? 10);
    if (current)
      return {
        text:
          labels[id] +
          " is already in your plan. Say set " +
          labels[id] +
          " to a new target.",
      };
    if (goal < 1 || goal > 100 || plan.items.length >= 6)
      return {
        text: "Use 1 to 100 reps and at most six exercises. You can also swap a movement.",
      };
    return {
      plan: { ...plan, items: [...plan.items, { id, count: 0, goal }] },
      text: "Added " + goal + " reps of " + labels[id] + ".",
    };
  }
  const replace = s.match(
    /^(?:replace|change|switch|swap) (?:my |the )?(.+?) (?:to|with|for) (.+)$/,
  );
  const target = s.match(
    /^(?:set|change|make) (?:my |the )?(.+?) (?:to )?(\d+)(?: reps?)?$/,
  );
  const goalFirst = s.match(/^(?:set|do|give me) (\d+) (.+)$/);
  if (replace || target || goalFirst) {
    if (locked) return { text: "Today’s quest is already complete." };
    const source = target?.[1] || goalFirst?.[2] || replace?.[1] || "";
    const ix = /^(this|exercise|move|current exercise|reps|target)$/.test(
      source,
    )
      ? index
      : plan.items.findIndex((t) => t.id === resolve(source));
    if (ix === undefined || !plan.items[ix])
      return { text: "Name an exercise in today’s plan." };
    const task = plan.items[ix];
    const items = [...plan.items];
    if (target || goalFirst) {
      const n = Number(target?.[2] || goalFirst?.[1]);
      if (n <= task.count || n > 100 || task.count >= task.goal)
        return {
          text: "Choose an unfinished set and a target above the current count, up to 100.",
        };
      items[ix] = { ...task, goal: n };
      return {
        plan: { ...plan, items },
        text: labels[task.id] + " target set to " + n + ".",
      };
    }
    const id = resolve(replace![2]);
    if (id < 0)
      return {
        text: "I don’t recognize that exercise. Try squats, leg raises or dumbbell curls.",
      };
    if (task.count)
      return {
        text: "That set has logged reps. Pick an unstarted exercise to keep your progress.",
      };
    if (items.some((t) => t.id === id))
      return { text: "That exercise is already in this plan." };
    items[ix] = { id, count: 0, goal: Math.min(task.goal, 10) };
    return {
      plan: { ...plan, items },
      text:
        "Changed " +
        labels[task.id] +
        " to " +
        labels[id] +
        ". Target " +
        items[ix].goal +
        ".",
    };
  }
}
