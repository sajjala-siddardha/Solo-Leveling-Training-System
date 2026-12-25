import { dayKey } from "./training";
import { applyCarryover } from "./carryover";
import { calculateRequiredXp, checkProgression } from "./gameLogic";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  reauthenticateWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDocFromServer,
  runTransaction,
} from "firebase/firestore";
import config from "../firebase-config.json";
import { INITIAL_USER, User } from "../types";
import { InventoryItem } from "./inventoryService";
const app = initializeApp(config);
const auth = getAuth(app),
  db = getFirestore(app);
export const observe = (fn: (account: typeof auth.currentUser) => void) =>
  onAuthStateChanged(auth, fn);
export async function enter() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(auth, provider);
}
export const leave = () => signOut(auth);
export type Save = { user: User; inventory: InventoryItem[] };
let saved = "";
let revision = 0;
let uid = "";
let pending: Promise<void> = Promise.resolve();
let conflict = false;
export async function restore(
  account: NonNullable<typeof auth.currentUser>,
): Promise<Save> {
  const email = account.email?.toLowerCase();
  if (!email?.endsWith("@gmail.com") || !account.emailVerified) {
    await leave();
    throw Error("Use a verified Gmail account.");
  }
  const snap = await getDocFromServer(doc(db, "hunters", account.uid));
  if (account.uid !== auth.currentUser?.uid)
    throw Error("Account changed. Please reload.");
  revision = snap.data()?.revision ?? 0;
  uid = account.uid;
  conflict = false;
  const data: Save = snap.exists()
    ? JSON.parse(snap.data()!.payload)
    : {
        user: {
          ...INITIAL_USER,
          email,
          username: account.displayName || email.split("@")[0],
        },
        inventory: [],
      };
  if (data.user.email !== email || !Array.isArray(data.inventory))
    throw Error("Save mismatch. No changes made.");
  saved = snap.exists() ? JSON.stringify(data) : "";
  if ((data.user.importVersion ?? 0) < 2) {
    const grant = await getDocFromServer(doc(db, "trainingImports", email));
    if (account.uid !== auth.currentUser?.uid) throw Error("Account changed");
    if (grant.exists() && grant.data().snapshot) {
      const profile = JSON.parse(grant.data().snapshot);
      const restored = applyCarryover(data, profile, dayKey());
      data.user = restored.user;
      data.inventory = restored.inventory;
    } else if (grant.exists() && !data.user.imported) {
      const previous = data.user;
      const level = Math.max(previous.level, grant.data().level);
      data.user = checkProgression({
        ...previous,
        level,
        requiredXp: calculateRequiredXp(level),
        priorDays: Math.max(
          0,
          grant.data().days -
            previous.history.filter((h) => h.completed).length,
        ),
        stats: {
          ...previous.stats,
          availablePoints:
            previous.stats.availablePoints + 3 * (level - previous.level),
        },
      }).user;
    }
    data.user.imported = true;
    data.user.importVersion = 2;
  }
  return data;
}
export function sync(data: Save) {
  const key = uid,
    payload = JSON.stringify(data);
  const write = async () => {
    if (conflict || auth.currentUser?.uid !== key)
      throw Error("Reload before saving.");
    if (payload === saved) return;
    const ref = doc(db, "hunters", key);
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if ((snap.data()?.revision ?? 0) !== revision) {
        conflict = true;
        throw Error("Newer save on another device. Reload to restore it.");
      }
      tx.set(ref, { payload, revision: revision + 1 });
    });
    revision++;
    saved = payload;
  };
  const result = pending.then(write);
  pending = result.catch(() => {});
  return result;
}

export async function confirmHunter(email: string) {
  const account = auth.currentUser;
  if (
    !account?.emailVerified ||
    account.email?.toLowerCase() !== email.toLowerCase()
  )
    throw Error("Sign in first");
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await reauthenticateWithPopup(account, provider);
  if (auth.currentUser?.uid !== account.uid) throw Error("Account changed");
}
