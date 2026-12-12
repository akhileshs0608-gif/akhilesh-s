(function () {
  if (window.__SMARTGUARD_SKILLEAREUM_LOADED__) return;
  window.__SMARTGUARD_SKILLEAREUM_LOADED__ = true;

  // Exact Skilleareum learning, mini-game, and assessment routes (from App.jsx)
  const LEARNING_ROUTE_MAP = [
    { prefix: "/ailearningweb", label: "AI Learning Course" },
    { prefix: "/aigameweb", label: "AI Games Hub" },
    { prefix: "/games/", label: "AI Mini-Game" },
    { prefix: "/aiskillquestweb", label: "AI Skill Quest" },
    { prefix: "/aispaceweb", label: "AI Space Tools" },
    { prefix: "/aifactvaultweb", label: "AI Fact Vault" },
    { prefix: "/dailyblogsweb", label: "Daily AI Blog Lesson" },
    { prefix: "/spinwheelweb", label: "Spin to Win Game" },
    { prefix: "/aiemojiweb", label: "AI Emoji Game" },
    { prefix: "/taskweb", label: "Daily AI Task" },
    { prefix: "/tasklistweb", label: "30-Day Pilot Task" },
    { prefix: "/challengemap_7days", label: "7-Day Challenge Map" },
    { prefix: "/challengemap_30days", label: "30-Day Challenge Map" },
    { prefix: "/challengemapweb", label: "Challenge Map" },
    { prefix: "/challengepathweb", label: "Challenge Path" },
    { prefix: "/currentprogram", label: "Current Learning Program" },
    { prefix: "/farmingweb", label: "AI Farming Task" },
    { prefix: "/aifarmingweb", label: "AI Farming" },
    { prefix: "/ai-mythbreaker", label: "AI Myth Breaker" },
    { prefix: "/ai-failurefiles", label: "AI Failure Files" },
    { prefix: "/ai-toolarena", label: "AI Tool Arena" },
    { prefix: "/aivalidationassessmentweb", label: "AI Validation Assessment" },
    { prefix: "/vark", label: "VARK Assessment" },
    { prefix: "/csp", label: "CSP Assessment" },
    { prefix: "/ai-start", label: "AI Knowledge Assessment" },
    { prefix: "/ai", label: "AI Assessment" }
  ];

  const PUBLIC_EXACT = new Set([
    "/", "/home", "/userlogin", "/login", "/usersignup", "/register", "/signup",
    "/aboutus", "/community", "/contactus", "/whitepaper", "/whitepaperpdf",
    "/forgotpasswordweb", "/reset-password"
  ]);

  let currentPath = "";
  let monitorActive = false;
  let manualOverride = false;
  let activeLabel = "";

  function bridgeCall(path, method = "GET", body = null) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ type: "BRIDGE_CALL", path, method, body }, (resp) => {
          if (chrome.runtime.lastError || !resp) resolve({ ok: false });
          else resolve(resp);
        });
      } catch (e) {
        resolve({ ok: false });
      }
    });
  }

  function matchLearningRoute(pathname) {
    const low = (pathname || "/").toLowerCase();
    if (PUBLIC_EXACT.has(low)) return null;
    for (const item of LEARNING_ROUTE_MAP) {
      if (item.prefix === "/ai") {
        if (low === "/ai") return item.label;
      } else if (low.startsWith(item.prefix)) {
        return item.label;
      }
    }
    return null;
  }

  // Minimal floating status pill (launches the REAL D:\SmartGuard\student_distraction_monitor.py window!)
  const root = document.createElement("div");
  root.id = "sg-overlay-root";
  root.innerHTML = `
    <div id="sg-pill">
      <span class="sg-dot" id="sg-pill-dot"></span>
      <span id="sg-pill-text">🛡️ SmartGuard Ready</span>
      <button id="sg-toggle-btn" style="margin-left:6px;background:#13203b;color:#00dfd8;border:1px solid #263554;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Start</button>
    </div>
  `;
  document.body.appendChild(root);

  const elDot = document.getElementById("sg-pill-dot");
  const elText = document.getElementById("sg-pill-text");
  const elBtn = document.getElementById("sg-toggle-btn");

  function updatePill(bridgeOnline = true) {
    if (!bridgeOnline) {
      elDot.style.background = "#f59e0b";
      elText.innerText = "⚠️ Start smartguard_bridge_server.py";
      elBtn.innerText = "Retry";
      return;
    }
    if (monitorActive) {
      elDot.style.background = "#00ff88";
      elText.innerText = `🛡️ SmartGuard Active (${activeLabel})`;
      elBtn.innerText = "Stop";
      elBtn.style.background = "#ff3b5c";
      elBtn.style.color = "#fff";
    } else {
      elDot.style.background = "#00a8ff";
      elText.innerText = "🛡️ SmartGuard Ready";
      elBtn.innerText = "Start";
      elBtn.style.background = "#13203b";
      elBtn.style.color = "#00dfd8";
    }
  }

  async function startMonitor(label, routePath) {
    activeLabel = label;
    const res = await bridgeCall("/api/monitor/start", "POST", {
      course: label,
      route: routePath
    });
    if (res.ok && res.data && (res.data.status === "started" || res.data.status === "already_running")) {
      monitorActive = true;
      updatePill(true);
    } else {
      monitorActive = false;
      updatePill(false);
    }
  }

  async function stopMonitor() {
    monitorActive = false;
    manualOverride = false;
    activeLabel = "";
    await bridgeCall("/api/monitor/stop", "POST");
    updatePill(true);
  }

  elBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (monitorActive) {
      stopMonitor();
    } else {
      manualOverride = true;
      startMonitor("Skilleareum Study Session", window.location.pathname);
    }
  });

  function handleRouteChange() {
    const pathname = window.location.pathname || "/";
    if (pathname === currentPath) return;
    currentPath = pathname;

    const learningLabel = matchLearningRoute(pathname);
    if (learningLabel) {
      manualOverride = false;
      startMonitor(learningLabel, pathname);
    } else if (PUBLIC_EXACT.has(pathname.toLowerCase())) {
      if (monitorActive) stopMonitor();
    } else if (!manualOverride && monitorActive) {
      stopMonitor();
    }
  }

  // Sync pill if user pressed 'q' inside the student_distraction_monitor.py window
  setInterval(async () => {
    if (!monitorActive) return;
    const res = await bridgeCall("/api/monitor/status", "GET");
    if (res.ok && res.data && !res.data.running) {
      monitorActive = false;
      manualOverride = false;
      updatePill(true);
    }
  }, 2000);

  const origPush = history.pushState;
  history.pushState = function (...args) {
    const ret = origPush.apply(this, args);
    setTimeout(handleRouteChange, 150);
    return ret;
  };
  const origReplace = history.replaceState;
  history.replaceState = function (...args) {
    const ret = origReplace.apply(this, args);
    setTimeout(handleRouteChange, 150);
    return ret;
  };
  window.addEventListener("popstate", () => setTimeout(handleRouteChange, 150));
  setInterval(handleRouteChange, 700);
  handleRouteChange();
})();
