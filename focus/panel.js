const byId = (id) => document.getElementById(id);
async function update(action) {
  const data = await chrome.runtime.sendMessage({ action }).catch(() => null);
  if (!data || data.error) {
    byId("state").textContent =
      "Cannot update focus. Disable the extension in browser settings.";
    return;
  }
  const ended = data.until <= Date.now();
  byId("state").textContent = ended
    ? "Focus is off."
    : data.active
      ? "Focus is on. Return to your daily quest or take a break."
      : "Break until " + new Date(data.pause).toLocaleTimeString();
  byId("start").hidden = !ended;
  byId("stop").hidden = ended;
  byId("pause").hidden = !data.active;
}
for (const action of ["start", "pause", "stop"])
  byId(action).onclick = () => update(action);
update("status");
