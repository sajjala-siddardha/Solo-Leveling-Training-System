const home = "https://hunter-training-244333393.web.app";
const matches = ["youtube.com", "instagram.com", "youtu.be"];
const rules = matches.map((domain, index) => ({
  id: 10 + index,
  priority: 1,
  action: { type: "redirect", redirect: { extensionPath: "/focus.html" } },
  condition: { requestDomains: [domain], resourceTypes: ["main_frame"] },
}));
const sync = async () => {
  const { until = 0, pause = 0 } = await chrome.storage.local.get([
    "until",
    "pause",
  ]);
  const now = Date.now(),
    active = until > now && pause <= now;
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: rules.map((r) => r.id),
    addRules: active ? rules : [],
  });
  await chrome.alarms.clear("refresh");
  if (until > now)
    await chrome.alarms.create("refresh", {
      when: Math.min(until, pause > now ? pause : until),
    });
  await chrome.action.setBadgeText({
    text: active ? "ON" : until > now ? "Rest" : "",
  });
  return { until, pause, active };
};
let serial = Promise.resolve();
function queue(job) {
  const next = serial.then(job);
  serial = next.catch(() => {});
  return next;
}
chrome.alarms.onAlarm.addListener(() => queue(sync));
chrome.runtime.onStartup.addListener(() => queue(sync));
chrome.runtime.onInstalled.addListener(() => queue(sync));
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  const site = sender.url && [home,"https://sololevelingfit.web.app"].includes(new URL(sender.url).origin);
  const popup = sender.url === chrome.runtime.getURL("focus.html");
  if (!popup && !(site && msg.action === "completed")) return;
  queue(async () => {
    if (msg.action === "start") {
      const end = new Date();
      end.setHours(24, 0, 0, 0);
      await chrome.storage.local.set({ until: +end, pause: 0 });
    } else if (msg.action === "pause")
      await chrome.storage.local.set({ pause: Date.now() + 600000 });
    else if (msg.action === "stop" || msg.action === "completed")
      await chrome.storage.local.set({ until: 0, pause: 0 });
    return sync();
  }).then(reply, () => reply({ error: true }));
  return true;
});
