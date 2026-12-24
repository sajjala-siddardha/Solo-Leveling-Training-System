let sent = false;
function check() {
  const day = new Date(),
    today = [
      day.getFullYear(),
      String(day.getMonth() + 1).padStart(2, "0"),
      String(day.getDate()).padStart(2, "0"),
    ].join("-");
  const complete =
    document.querySelector("[data-cleared-day]")?.dataset.clearedDay === today;
  if (complete && !sent)
    chrome.runtime.sendMessage({ action: "completed" }).catch(() => {});
  sent = complete;
}
new MutationObserver(check).observe(document.body, {
  childList: true,
  subtree: true,
  attributes: true,
  attributeFilter: ["data-cleared-day"],
});
check();
