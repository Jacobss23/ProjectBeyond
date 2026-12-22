// Przycisk powrotu w lewym górnym rogu każdego ekranu (strzałka + "Wróć").
// Ekran główny (Schron, Menu) ma przycisk do menu, bo nie ma dokąd wracać w obrębie strony.
(function navBackInit() {
  const page = document.body.dataset.page || (location.pathname.split("/").pop() || "").replace(".html", "");
  const isHideout = page === "hideout" || page === "";
  const go = (id) => (isHideout && typeof goTo === "function") ? goTo(id) : showScreen(id);
  const CFG = {
    hideout: {
      "hub-quests": { to: "hub-main" },
      "hub-trader-tree": { fn: () => go(window.traderTreeFrom || "hub-trader") },
      "hub-raid": { fn: () => { if (typeof raidMapBack === "function") raidMapBack(); else go("hub-main"); } },
      "hub-log": { to: "hub-main" },
      "hub-docs": { to: "hub-main" },
      "hub-forge": { to: "hub-main" },
      "hub-inv": { to: "hub-main" },
      "hub-trader": { to: "hub-main" },
      "hub-skills": { to: "hub-main" },
    },
    index: {
      "saves-screen": { to: "main-menu" },
      "settings-screen": { to: "main-menu" },
      "info-screen": { to: "main-menu" },
    },
    creator: {
      "cc-step-1": { fn: () => { window.location.href = "index.html"; } },
      "cc-step-2": { to: "cc-step-1" },
      "cc-step-3": { to: "cc-step-2" },
      "cc-step-4": { to: "cc-step-3" },
    },
  };
  const cfg = CFG[isHideout ? "hideout" : page] || {};
  Object.entries(cfg).forEach(([id, c]) => {
    const scr = document.getElementById(id);
    if (!scr || scr.querySelector(":scope > .scr-topbar")) return;
    const bar = document.createElement("div");
    bar.className = "scr-topbar";
    const b = document.createElement("button");
    b.type = "button";
    b.className = "scr-back";
    b.textContent = c.label || "← Wróć";
    b.onclick = () => { if (c.fn) c.fn(); else go(c.to); };
    bar.appendChild(b);
    scr.insertBefore(bar, scr.firstChild);
  });
})();
