const BRIDGE_BASE = "http://127.0.0.1:5050";
let activeMonitoredTabId = null;

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.type !== "BRIDGE_CALL") return false;

  const { path, method = "GET", body = null } = msg;
  if (path === "/api/monitor/start" && sender.tab && sender.tab.id) {
    activeMonitoredTabId = sender.tab.id;
  } else if (path === "/api/monitor/stop") {
    activeMonitoredTabId = null;
  }

  const options = {
    method,
    headers: { "Content-Type": "application/json" }
  };
  if (body && method !== "GET") {
    options.body = JSON.stringify(body);
  }

  fetch(BRIDGE_BASE + path, options)
    .then((res) => res.json())
    .then((data) => sendResponse({ ok: true, data }))
    .catch((err) => sendResponse({ ok: false, error: String(err) }));

  return true; // keep async message channel open
});

chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === activeMonitoredTabId) {
    activeMonitoredTabId = null;
    fetch(BRIDGE_BASE + "/api/monitor/stop", { method: "POST" }).catch(() => {});
  }
});
