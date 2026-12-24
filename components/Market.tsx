import React, { useEffect, useRef, useState } from "react";
import type { User } from "../types";
import type { InventoryItem as Item } from "../services/inventoryService";
import { catalog, gift, price, trade, enhanceCost } from "../services/market";
import { Relic } from "./Relic";
import "./market.css";
export function Market({
  user,
  bag,
  shop,
  date,
  close,
  save,
}: {
  user: User;
  bag: Item[];
  shop: boolean;
  date: string;
  close: () => void;
  save: (u: User, b: Item[]) => void;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const [store, view] = useState(shop),
    [filter, sort] = useState("All"),
    [id, pick] = useState<number | null>(null),
    [notice, say] = useState(""),
    [confirm, ask] = useState(false);
  useEffect(() => {
    const d = modal.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const activeStreak =
    user.streakAnchor === date ||
    user.history.some(
      (h) =>
        h.completed &&
        [0, 86400000].includes(Date.parse(date) - Date.parse(h.date)),
    )
      ? user.streak
      : 0;
  const deal = catalog.find((i) => price(i, date) < i.price)!;
  const stock: Item[] = store
    ? [deal, ...catalog.filter((c) => c.id !== deal.id)]
    : user.giftClaimed
      ? bag
      : [gift, ...bag];
  const equipped = (i: Item) => Object.values(user.equipment).includes(i.id);
  const list = stock.filter(
    (i) =>
      filter === "All" ||
      (filter === "Equipment"
        ? i.slot
        : filter === "Equipped"
          ? equipped(i)
          : !i.slot),
  );
  const selected = list.find((i) => i.id === id);
  function reset() {
    pick(null);
    ask(false);
  }
  function switchView(b: boolean) {
    view(b);
    reset();
    sort("All");
    say("");
  }
  function act(action: Parameters<typeof trade>[2], i: Item) {
    try {
      const result = trade(user, bag, action, i.id, date);
      save(result.user, result.items);
      say(result.message);
      reset();
    } catch (e) {
      say((e as Error).message);
    }
  }
  function detail(i: Item) {
    const offer = catalog.find((c) => c.id === i.id)!;
    const old = i.slot
      ? bag.find((b) => b.id === user.equipment[i.slot!])
      : undefined;
    const owned = i.slot && bag.some((b) => b.name === i.name);
    const cost = store ? price(offer, date) : 0;
    return (
      <div className="itemDetail" data-rarity={i.rarity}>
        <button
          className="back"
          onClick={() => {
            reset();
            say("");
          }}
        >
          ← Back to collection
        </button>
        <div className="showpiece">
          <Relic item={i} />
        </div>
        <small>
          {i.rarity}　/　{i.slot || i.type}
        </small>
        <h2>
          {i.name}
          {i.upgrade ? " +" + i.upgrade : ""}
        </h2>
        <p>{i.desc}</p>
        {old && !equipped(i) && <p>Compared with {old.name}</p>}
        {Object.keys({ ...old?.bonuses, ...i.bonuses }).map((k) => {
          const n = (i.bonuses as any)?.[k] || 0,
            d = n - ((old?.bonuses as any)?.[k] || 0);
          return (
            <div className="statLine" key={k}>
              <span>{k}</span>
              <b>
                +{n}{" "}
                {old && !equipped(i) && (
                  <em style={{ color: d < 0 ? "#ff979f" : "#79efdb" }}>
                    {d > 0 ? "↑ +" : d < 0 ? "↓ " : "="}
                    {d || ""}
                  </em>
                )}
              </b>
            </div>
          );
        })}
        <div className="itemActions">
          {store ? (
            <button
              className="buy"
              disabled={!!owned || offer.level > user.level || cost > user.gold}
              onClick={() => act("buy", i)}
            >
              {owned
                ? "Already owned"
                : offer.level > user.level
                  ? "Unlock at level " + offer.level
                  : cost > user.gold
                    ? "Need " + (cost - user.gold) + " more G"
                    : "Buy for " + cost + " G"}
            </button>
          ) : i.id === -1 ? (
            <button className="buy" onClick={() => act("gift", i)}>
              Open free chest
            </button>
          ) : (
            <>
              {i.slot ? (
                <>
                  <button className="buy" onClick={() => act("equip", i)}>
                    {equipped(i)
                      ? "Unequip"
                      : old
                        ? "Replace " + old.name
                        : "Equip"}
                  </button>
                  <button
                    disabled={
                      (i.upgrade || 0) >= 3 || user.gold < enhanceCost(i)
                    }
                    onClick={() => act("upgrade", i)}
                  >
                    {(i.upgrade || 0) >= 3
                      ? "Max enhancement"
                      : "Enhance all stats +1 · " + enhanceCost(i) + " G"}
                  </button>
                </>
              ) : (
                <button className="buy" onClick={() => act("use", i)}>
                  {i.type === "box" ? "Open cache" : "Use item"}
                </button>
              )}
              {!equipped(i) && (
                <button onClick={() => (confirm ? act("sell", i) : ask(true))}>
                  {confirm ? "Confirm sale" : "Sell"} ·{" "}
                  {Math.floor((i.basePrice || 100) * 0.4)} G
                </button>
              )}
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <dialog
      ref={modal}
      className="market"
      aria-label="Hunter exchange"
      onCancel={close}
    >
      <header>
        <div>
          <small>HUNTER EXCHANGE</small>
          <h2>{store ? "Gate market" : "Item box"}</h2>
        </div>
        <b>◆ {user.gold.toLocaleString()} G</b>
        <button aria-label="Close market" onClick={close}>
          ×
        </button>
      </header>
      <div className="rack">
        <div className="marketTabs">
          <button aria-pressed={store} onClick={() => switchView(true)}>
            Shop
          </button>
          <button aria-pressed={!store} onClick={() => switchView(false)}>
            Item box · {bag.length + Number(!user.giftClaimed)}
          </button>
        </div>
        {store && !selected && (
          <div className="bonusCard">
            <Relic item={gift} />
            <div>
              <b>Special chests</b>
              <p>
                Daily gold and elixir · 7 consecutive clears earn a Guild Cache
                and 1,500 G.
              </p>
              <button
                disabled={user.chestDay === date}
                onClick={() => act("daily", gift)}
              >
                {user.chestDay === date ? "Daily claimed" : "Open daily chest"}
              </button>
              <button
                disabled={!user.weeklyChests}
                onClick={() => act("weekly", gift)}
              >
                {user.weeklyChests
                  ? "Weekly × " + user.weeklyChests
                  : "Weekly · " + (activeStreak % 7) + "/7"}
              </button>
            </div>
          </div>
        )}
        {notice && (
          <p role="status" className="lootNotice">
            {notice}
          </p>
        )}
        {selected ? (
          detail(selected)
        ) : (
          <>
            {store ? (
              <button
                className="deal"
                onClick={() => pick(deal.id)}
                data-rarity={deal.rarity}
              >
                <Relic item={deal} />
                <div>
                  <small>DAILY DEAL　 /　 −30%</small>
                  <h3>{deal.name}</h3>
                  <s>{deal.price} G</s>　<b>{price(deal, date)} G</b>
                </div>
                <span>→</span>
              </button>
            ) : (
              <div className="loadout">
                <small>
                  LOADOUT · {bag.filter(equipped).length} / 9　
                  {user.elixir ? "✦ ELIXIR ACTIVE" : ""}
                </small>
                <div>
                  {Object.keys(user.equipment).map((k) => {
                    const item = bag.find(
                      (i) => i.id === (user.equipment as any)[k],
                    );
                    return (
                      <button
                        key={k}
                        disabled={!item}
                        aria-label={item?.name || k}
                        data-rarity={item?.rarity}
                        onClick={() => {
                          sort("All");
                          pick(item!.id);
                        }}
                      >
                        {item ? <Relic item={item} /> : <span>＋</span>}
                        {k}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="filters">
              {[
                "All",
                "Equipment",
                "Supplies",
                ...(store ? [] : ["Equipped"]),
              ].map((k) => (
                <button
                  key={k}
                  aria-pressed={filter === k}
                  onClick={() => sort(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <div className="shelves">
              {list.map((i) => {
                const offer = catalog.find((c) => c.id === i.id)!;
                return (
                  <button
                    key={i.id}
                    data-rarity={i.rarity}
                    onClick={() => {
                      pick(i.id);
                      say("");
                    }}
                  >
                    <small>{i.rarity}</small>
                    <Relic item={i} />
                    <strong>
                      {i.name}
                      {i.upgrade ? " +" + i.upgrade : ""}
                    </strong>
                    <p>
                      {i.bonuses
                        ? Object.entries(i.bonuses)
                            .map(
                              ([k, v]) =>
                                "+" + v + " " + k.slice(0, 3).toUpperCase(),
                            )
                            .join(" · ")
                        : i.type === "box"
                          ? "Reward chest"
                          : "XP boost"}
                    </p>
                    {store ? (
                      <b>
                        {offer.level > user.level
                          ? "Lv " + offer.level + " · "
                          : ""}
                        {price(offer, date)} G
                      </b>
                    ) : (
                      <b>
                        {i.id === -1
                          ? "Open free →"
                          : equipped(i)
                            ? "✓ Equipped"
                            : i.slot
                              ? "Inspect →"
                              : "Use →"}
                      </b>
                    )}
                  </button>
                );
              })}
            </div>
            {!list.length && (
              <p className="py-8 text-center">
                No items here yet. Visit the shop or open your starter chest.
              </p>
            )}
            <p className="pt-5 text-center">
              Earn gold from daily quests. No real-money purchases.
            </p>
          </>
        )}
      </div>
    </dialog>
  );
}
