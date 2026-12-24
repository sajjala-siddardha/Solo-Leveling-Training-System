import type { User } from "../types";
import type { InventoryItem } from "./inventoryService";
type Profile = Pick<
  User,
  | "level"
  | "username"
  | "job"
  | "rank"
  | "title"
  | "gold"
  | "stats"
  | "currentXp"
  | "requiredXp"
  | "streak"
  | "legacyWorkout"
> & { days: number; gear: InventoryItem[] };
export function applyCarryover(
  data: { user: User; inventory: InventoryItem[] },
  profile: Profile,
  today: string,
) {
  const u = data.user;
  if ((u.importVersion ?? 0) >= 2 || u.level > profile.level) return data;
  const { days, gear, ...values } = profile;
  const equipment = { ...u.equipment },
    inventory = data.inventory.slice();
  for (const item of gear) {
    if (!item.slot) continue;
    const at = inventory.findIndex(
      (i) => i.id === equipment[item.slot!] && i.slot === item.slot,
    );
    if (at >= 0) inventory[at] = { ...inventory[at], bonuses: item.bonuses };
    else {
      inventory.push(item);
      equipment[item.slot] = item.id;
    }
  }
  const user: User = {
    ...u,
    ...values,
    equipment,
    level: profile.level,
    importVersion: 2,
    imported: true,
    gold: Math.max(u.gold, profile.gold),
    streak: Math.max(u.streak, profile.streak),
    priorDays: Math.max(
      u.priorDays || 0,
      days - u.history.filter((h) => h.completed).length,
    ),
    streakAnchor: today,
  };
  return { user, inventory };
}
