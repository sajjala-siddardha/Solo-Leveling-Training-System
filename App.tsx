import { Vault } from "./components/Vault";
import { Journey } from "./components/Journey";
import { recall } from "./services/journey";
import { ReleaseCheck } from "./components/ReleaseCheck";
import { Focus } from "./components/Focus";
import { VoiceControl, type WorkoutControl } from "./components/VoiceControl";
import { order } from "./services/commands";
import { daily } from "./services/training";
import { Raids } from "./components/Raids";
import { nextStreak, autoClear, moves } from "./services/training";
import { Market } from "./components/Market";
import { rewards } from "./services/market";
import { Nav, Portal } from "./components/Portal";
import { Reminder } from "./components/Reminder";
import { Training } from "./components/Training";
import { dayKey, Plan } from "./services/training";
import { observe, enter, leave, restore, sync } from "./services/cloud";
import { INITIAL_USER } from "./types";
// src/App.tsx

import React, { useState, useEffect } from "react";
import { User, DailyProgress, Stats } from "./types";
import { calculateRequiredXp, checkProgression } from "./services/gameLogic";
import { generateSystemMessage } from "./services/geminiService";

import {
  SystemWindow,
  Button,
  ProgressBar,
} from "./components/SystemComponents";
import { StatusWindow } from "./components/StatusWindow";
import { SystemChat } from "./components/SystemChat";

import { soundService } from "./services/soundService";

import { InventoryItem, EquipmentSlot } from "./services/inventoryService";

const App: React.FC = () => {
  const control = React.useRef<WorkoutControl | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [todayProgress, setTodayProgress] = useState<DailyProgress | null>(
    null,
  );
  const [systemNotif, setSystemNotif] = useState<string | null>(null);

  // UI
  const [showShop, setShowShop] = useState(false);
  const [showItemBox, setShowItemBox] = useState(false);

  // Penalty
  // Inventory
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  const [todayStr, date] = useState(dayKey);
  const penaltyActive = false;
  const [status, show] = useState("");
  const [screen, tab] = useState("Training");
  const [hunter, setHunter] = useState("");
  const [demo, preview] = useState(false);
  const [retry, again] = useState(0);
  useEffect(() => {
    let current = true,
      version = 0;
    const off = observe(async (account) => {
      const id = ++version;
      setUser(null);
      setInventory([]);
      setTodayProgress(null);
      preview(false);
      tab("Training");
      setHunter("");
      setSystemNotif(null);
      if (!account) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await restore(account);
        if (!current || version !== id) return;
        setUser(data.user);
        setInventory(data.inventory);
        checkDailyReset(data.user);
        show("Cloud connected");
      } catch (e) {
        if (current)
          show(
            "Could not open save. Use a verified Gmail account and check your connection.",
          );
      } finally {
        if (current && id === version) setLoading(false);
      }
    });
    return () => {
      current = false;
      off();
    };
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      const now = dayKey();
      if (now !== todayStr) {
        date(now);
        setTodayProgress(null);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [todayStr]);
  useEffect(() => {
    if (user && !todayProgress) checkDailyReset(user);
  }, [todayStr, user, todayProgress]);
  useEffect(() => {
    if (!user || demo || !user.named) return;
    let live = true;
    show("Saving…");
    const prevent = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = true;
    };
    window.addEventListener("beforeunload", prevent);
    const id = setTimeout(
      () =>
        sync({ user, inventory })
          .then(() => {
            window.removeEventListener("beforeunload", prevent);
            if (live) show("Cloud saved");
          })
          .catch((e) => {
            if (live)
              show(
                e.message.includes("Newer")
                  ? "Newer save detected • reload to restore"
                  : "Unsaved • retry when online",
              );
          }),
      160,
    );
    return () => {
      live = false;
      clearTimeout(id);
      window.removeEventListener("beforeunload", prevent);
    };
  }, [user, inventory, demo, retry]);
  const handleLogout = async () => {
    if (!demo) await leave();
    location.reload();
  };
  // ---- Helpers: Equipped Bonuses ----
  const getEquippedBonuses = (
    u: User | null,
    inv: InventoryItem[],
  ): Partial<Stats> => {
    const empty: Partial<Stats> = {
      strength: 0,
      agility: 0,
      sense: 0,
      vitality: 0,
      intelligence: 0,
    };
    if (!u || !u.equipment) return empty;

    const result: Partial<Stats> = { ...empty };

    const slots: EquipmentSlot[] = [
      "weapon",
      "armor",
      "cloak",
      "gloves",
      "boots",
      "necklace",
      "ring1",
      "ring2",
      "rune",
    ];

    for (const slot of slots) {
      const id = u.equipment[slot];
      if (!id) continue;
      const item = inv.find((it) => it.id === id);
      if (!item || !item.bonuses) continue;

      for (const key of Object.keys(item.bonuses) as (keyof Stats)[]) {
        const val = item.bonuses[key] || 0;
        (result as any)[key] = ((result as any)[key] || 0) + val;
      }
    }

    return result;
  };

  const equippedBonuses = getEquippedBonuses(user, inventory);

  // ---- DAILY RESET ----
  const checkDailyReset = (currentUser: User) => {
    const lastLog = currentUser.history.find((h) => h.date === todayStr);

    if (lastLog && lastLog.date === todayStr) {
      setTodayProgress(lastLog);
    } else {
      const fresh: DailyProgress = {
        date: todayStr,
        pushups: 0,
        situps: 0,
        squats: 0,
        running: 0,
        completed: false,
        penaltySurvived: false,
      };
      setTodayProgress(fresh);
    }
  };

  const updatePlan = (plan: Plan, fromCamera = false) => {
    if (
      !user ||
      !todayProgress ||
      todayProgress.completed ||
      todayStr !== dayKey()
    )
      return;
    const entry = {
      ...todayProgress,
      plan,
      started:
        todayProgress.started ||
        (plan.items.some((t) => t.count)
          ? new Date().toTimeString().slice(0, 5)
          : undefined),
    };
    if (autoClear(plan, fromCamera)) {
      void completeQuest(entry);
      return;
    }
    setTodayProgress(entry);
    setUser({
      ...user,
      focus: plan.focus,
      size: plan.items.length,
      history: [...user.history.filter((h) => h.date !== todayStr), entry],
    });
  };
  // ---- COMPLETE QUEST ----
  const completeQuest = async (progress = todayProgress) => {
    if (
      !user ||
      !progress ||
      user.history.some((h) => h.date === todayStr && h.completed)
    )
      return;

    if (
      progress.completed ||
      todayStr !== dayKey() ||
      !progress.plan?.items.every((t) => t.count >= t.goal)
    )
      return;

    const { xp: xpGain, gold: goldGain } = rewards(user, equippedBonuses);

    let newLevel = user.level;
    let currentXp = user.currentXp + xpGain;
    let requiredXp = user.requiredXp;
    let availablePoints = user.stats.availablePoints;
    let leveledUp = false;

    // LEVEL UP LOOP
    while (currentXp >= requiredXp) {
      currentXp -= requiredXp;
      newLevel++;
      requiredXp = calculateRequiredXp(newLevel);
      availablePoints += 3;
      leveledUp = true;
    }

    const completedEntry = {
      ...progress,
      finished: new Date().toTimeString().slice(0, 5),
      completed: true,
    };
    const newHistory = user.history.filter((h) => h.date !== todayStr);
    newHistory.push(completedEntry);

    let updatedUser: User = {
      ...user,
      level: newLevel,
      focus: progress.plan.focus,
      size: progress.plan.items.length,
      currentXp,
      requiredXp,
      gold: user.gold + goldGain,
      elixir: false,
      stats: { ...user.stats, availablePoints },
      weeklyChests:
        (user.weeklyChests || 0) + Number(nextStreak(user, todayStr) % 7 === 0),
      streak: nextStreak(user, todayStr),
      streakAnchor: undefined,
      history: newHistory,
    };

    // RANK / JOB PROGRESSION
    const prog = checkProgression(updatedUser);
    updatedUser = prog.user;

    setUser(updatedUser);
    setTodayProgress(completedEntry);

    soundService.playLevelUp();

    if (leveledUp) {
      const msg = await generateSystemMessage("LEVEL_UP", updatedUser);
      setSystemNotif(msg + " • +" + xpGain + " XP • +" + goldGain + " G");
    } else {
      setSystemNotif("Gate cleared • +" + xpGain + " XP • +" + goldGain + " G");
    }

    // CLASS CHANGE / RANK UP
    if (prog.newJob) {
      setTimeout(() => {
        soundService.playConfirm();
        setSystemNotif(`CLASS CHANGE: You have advanced to [${prog.newJob}].`);
      }, 4000);
    } else if (prog.newRank) {
      setTimeout(() => {
        soundService.playConfirm();
        setSystemNotif(`RANK UPDATE: Evaluated as [${prog.newRank}].`);
      }, 4000);
    }
  };

  // ---- STAT UPGRADE ----
  const upgradeStat = (stat: keyof Stats) => {
    if (!user || user.stats.availablePoints <= 0) {
      soundService.playError();
      return;
    }

    const updatedUser: User = {
      ...user,
      stats: {
        ...user.stats,
        [stat]: user.stats[stat] + 1,
        availablePoints: user.stats.availablePoints - 1,
      },
    };

    setUser(updatedUser);

    soundService.playConfirm();
  };

  const unequipItem = (slot: EquipmentSlot) => {
    if (!user || !user.equipment) return;

    const newEquipment = { ...user.equipment, [slot]: null };
    const updatedUser: User = { ...user, equipment: newEquipment };

    setUser(updatedUser);

    setSystemNotif(`Unequipped item from [${slot.toUpperCase()}]`);
    soundService.playConfirm();
  };

  const runCommand = async (query: string) => {
    if (!user || !todayProgress || dayKey() !== todayStr)
      return "Please wait for the daily plan.";
    const navigation = query
      .toLowerCase()
      .trim()
      .replace(/^(hey )?system[, ]+/, "")
      .match(
        /^(?:open|show|go to) (?:the |my )?(training|dungeons|shadow army|journey|vault|shop|item box)[.!?]?$/,
      );
    if (navigation) {
      const destination = navigation[1];
      setShowShop(destination === "shop");
      setShowItemBox(destination === "item box");
      if (!["shop", "item box"].includes(destination))
        tab(destination[0].toUpperCase() + destination.slice(1));
      return "Opening " + destination + ".";
    }
    const memory = recall(user, query);
    if (memory) {
      if (memory.user !== user) setUser(memory.user);
      return memory.text;
    }
    if (/^(awaken|briefing|report)$/i.test(query.trim()))
      return (
        "Welcome back, " +
        user.username +
        ". Level " +
        user.level +
        ". " +
        (todayProgress.completed
          ? "Quest complete."
          : (todayProgress.plan?.items.filter((x) => x.count < x.goal).length ??
              "Daily") + " tasks remaining.") +
        " " +
        (user.studyDays?.includes(todayStr)
          ? "Study complete."
          : "Study available.") +
        " " +
        (user.notes?.slice(-1)[0] ?? "")
      );
    const plan =
      todayProgress.plan || daily(todayStr, user.level, user.focus, user.size);
    const result = order(
      query,
      user,
      inventory,
      plan,
      moves.map((m) => m[0]),
      todayProgress.completed,
      control.current?.index,
    );
    if (!result) return generateSystemMessage("ADVICE", user, query);
    if (result.user) setUser(result.user);
    if (result.plan) {
      control.current?.handle("change");
      updatePlan(result.plan);
    }
    return result.text;
  };
  const missed =
    !!user?.streak &&
    user.streakAnchor !== todayStr &&
    !user.history.some(
      (h) =>
        h.completed &&
        [0, 86400000].includes(Date.parse(todayStr) - Date.parse(h.date)),
    );
  const closeNotif = () => setSystemNotif(null);

  // ---- LOADING SCREEN ----
  if (loading)
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-cyan-500 font-mono-tech animate-pulse">
        CONNECTING TO SYSTEM...
      </div>
    );

  if (!user)
    return (
      <Portal
        login={() =>
          enter().catch(() =>
            show("Sign-in interrupted. Allow pop-ups and try again."),
          )
        }
        preview={() => {
          preview(true);
          setUser({ ...INITIAL_USER, username: "Hunter", email: "Preview" });
          show("Preview • no saves");
        }}
        status={status}
        reset={handleLogout}
      />
    );
  // ---- MAIN APP ----
  if (!demo && !user.named)
    return (
      <main className="portal">
        <Nav />
        <form
          className="arena newName"
          onSubmit={(e) => {
            e.preventDefault();
            if (hunter.trim())
              setUser({ ...user, username: hunter.trim(), named: true });
          }}
        >
          <small>HUNTER REGISTRATION</small>
          <h2>Choose your name</h2>
          <p>
            Level {user.level} · {user.priorDays || 0} prior training days
          </p>
          <label>
            Player name
            <input
              value={hunter}
              required
              maxLength={24}
              autoComplete="nickname"
              onChange={(e) => setHunter(e.target.value)}
              placeholder="Enter your hunter name"
            />
          </label>
          <button className="prime" disabled={!hunter.trim()}>
            Enter system →
          </button>{" "}
          <button type="button" onClick={handleLogout}>
            Sign out
          </button>
        </form>
      </main>
    );
  return (
    <div
      className={`min-h-screen transition-colors duration-1000 ${
        penaltyActive ? "bg-red-950" : "bg-slate-950"
      } text-slate-200 p-4 md:p-8 font-sans`}
    >
      {(showShop || showItemBox) && (
        <Market
          shop={showShop}
          date={todayStr}
          user={user}
          bag={inventory}
          close={() => {
            setShowShop(false);
            setShowItemBox(false);
          }}
          save={(u, b) => {
            setInventory(b);
            setUser(u);
          }}
        />
      )}
      {/* SYSTEM NOTIFICATION MODAL */}
      {systemNotif && !penaltyActive && !showShop && !showItemBox && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <SystemWindow title="System Notification" className="max-w-lg w-full">
            <div className="font-mono-tech text-lg text-cyan-100 mb-6 whitespace-pre-wrap">
              {systemNotif}
            </div>
            <div className="flex justify-end">
              <Button onClick={closeNotif}>Acknowledge</Button>
            </div>
          </SystemWindow>
        </div>
      )}

      <Nav />
      <ReleaseCheck
        saved={!demo && status === "Cloud saved"}
        busy={
          !!(
            showShop ||
            showItemBox ||
            systemNotif ||
            screen !== "Training" ||
            (todayProgress?.started && !todayProgress.completed) ||
            (user.campaign?.run && !user.campaign.run.result)
          )
        }
      />
      <div className="max-w-6xl mx-auto mb-8">
        <div className="flex justify-between items-start md:items-end flex-col md:flex-row gap-4">
          <div>
            <h1 className="text-3xl font-bold italic tracking-tighter text-white uppercase">
              Player:{" "}
              <span
                className={penaltyActive ? "text-red-500" : "text-cyan-400"}
              >
                {user.username}
              </span>
            </h1>

            <div className="flex items-center gap-4 text-xs text-slate-400 mt-1 uppercase tracking-widest">
              <span>ID: {user.email}</span>
              <button
                disabled={status === "Saving…"}
                onClick={handleLogout}
                className="text-red-400 hover:text-red-300 border-b border-red-900"
              >
                [LOGOUT]
              </button>
            </div>
          </div>

          <div className="text-right flex flex-col items-end w-full md:w-auto">
            <div className="text-xs text-slate-400 uppercase tracking-widest">
              Level
            </div>
            <div className="text-4xl font-bold text-white leading-none font-mono-tech">
              {user.level}
            </div>
          </div>
        </div>

        <ProgressBar
          current={Math.floor(user.currentXp)}
          max={user.requiredXp}
          label="Experience"
          color={penaltyActive ? "bg-red-600" : "bg-yellow-500"}
        />
      </div>

      <div className="max-w-6xl mx-auto mb-6">
        <div className="exchangeBar">
          <button onClick={() => setShowShop(true)}>
            ◆　Shop · {user.gold.toLocaleString()} G
          </button>
          <span>
            Power +{rewards(user, equippedBonuses).power}{" "}
            {user.elixir ? " · Elixir active" : ""}
          </span>
          <button onClick={() => setShowItemBox(true)}>
            {user.giftClaimed
              ? "Item box · " + inventory.length
              : "◇　Open free starter chest"}
          </button>
        </div>
        <div className="flex flex-wrap justify-between mb-3 gap-3">
          <b>
            {user.rank}　/　{user.title}
          </b>
          <span role="status">
            {status}{" "}
            {status.startsWith("Unsaved") && (
              <button onClick={() => again(retry + 1)}>Retry</button>
            )}
          </span>
        </div>
        {!showShop && !showItemBox && (
          <VoiceControl control={control} run={runCommand} />
        )}
        {missed && (
          <p className="my-3 text-amber-200">
            Quest expired · your streak reset. Complete a new quest to restart
            the seven-day bonus. Your gear and earned rewards are safe.
          </p>
        )}
        <div
          className="huntTabs"
          style={{ gridTemplateColumns: "repeat(2,minmax(0,1fr))" }}
        >
          {["Training", "Dungeons", "Shadow army", "Journey", "Vault"].map(
            (n) => (
              <button
                key={n}
                style={
                  n === "Vault"
                    ? { gridColumn: "1/-1", color: "#ffcd70" }
                    : undefined
                }
                aria-pressed={screen === n}
                onClick={() => tab(n)}
              >
                {n}
              </button>
            ),
          )}
        </div>
        {screen === "Vault" && (
          <Vault key={user.email} u={user} date={todayStr} save={setUser} />
        )}
        {screen === "Journey" && (
          <Journey u={user} date={todayStr} save={setUser} />
        )}
        {(screen === "Dungeons" || screen === "Shadow army") && (
          <Raids
            key={screen}
            user={user}
            bag={inventory}
            bonus={equippedBonuses}
            date={todayStr}
            armyView={screen === "Shadow army"}
            save={(u, b) => {
              setUser(u);
              setInventory(b);
            }}
          />
        )}
        {screen === "Training" &&
          todayProgress &&
          !showItemBox &&
          !showShop && (
            <Training
              preview={demo}
              control={control}
              payout={rewards(user, equippedBonuses)}
              key={todayStr + user.email}
              user={user}
              day={todayProgress}
              update={updatePlan}
              claim={completeQuest}
            />
          )}
        <Reminder user={user} save={setUser} preview={demo} />
        <Focus
          completed={!!todayProgress?.completed}
          date={todayStr}
          preview={demo}
        />
        <details className="mt-4">
          <summary className="cursor-pointer">
            Training log ·{" "}
            {(user.priorDays || 0) +
              user.history.filter((h) => h.completed).length}{" "}
            training days
          </summary>
          {user.legacyWorkout && (
            <p className="text-cyan-200 my-3">
              Imported workout · {user.legacyWorkout.pushups} push-ups ·{" "}
              {user.legacyWorkout.situps} sit-ups · {user.legacyWorkout.squats}{" "}
              squats · {user.legacyWorkout.running} km
            </p>
          )}
          {user.history
            .slice(-14)
            .reverse()
            .map((h) => (
              <p key={h.date}>
                {h.date} · {h.completed ? "Cleared" : "Partial"} ·{" "}
                {h.plan?.items.reduce((a, t) => a + t.count, 0) ?? 0} reps{" "}
                {h.finished} <br />
                {h.plan?.items.map((t) => (
                  <span
                    key={t.id}
                    className="inline-block mr-3 mb-2 text-xs text-cyan-200"
                  >
                    {moves[t.id][0]} {t.count}/{t.goal}{" "}
                    {t.cameraCount ? "· camera " + t.cameraCount : ""}
                  </span>
                ))}
              </p>
            ))}
        </details>
      </div>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* STATUS */}
        <div className="lg:col-span-1">
          <StatusWindow
            inventory={inventory}
            user={user}
            onUpgradeStat={upgradeStat}
            equippedBonuses={equippedBonuses}
            onUnequip={unequipItem}
          />
        </div>

        {/* CHAT + STREAK */}
        <div className="lg:col-span-1 space-y-6">
          <SystemChat user={user} run={runCommand} />

          <SystemWindow
            title="Streak Info"
            className="h-40 flex flex-col justify-center items-center"
          >
            <div className="text-sm text-slate-400 uppercase mb-2">
              Current Streak
            </div>

            <div className="text-5xl font-bold text-white font-mono-tech system-text-shadow">
              {missed ? 0 : user.streak}{" "}
              <span className="text-lg text-slate-500">DAYS</span>
            </div>

            {!missed && user.streak > 7 && (
              <div className="text-xs text-yellow-500 mt-2 font-bold uppercase tracking-widest">
                Weekly milestone reached
              </div>
            )}
          </SystemWindow>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mt-12 text-center text-slate-600 text-xs font-mono-tech pb-8">
        SOLO LEVELING
      </div>
    </div>
  );
};

export default App;
