// === WYSUWANE PANELE RAJDU ===
// Nagłówek (pokój, statystyki) i terminal chowają się w górę, plecak i wyposażenie w prawo.
// Wysuwają się, gdy kursor dotknie górnej / prawej krawędzi, albo po kliknięciu zakładki (przypięcie).
// Chowają się same: po przejściu PEEK_STEP_PX (odległość, nie czas), przy strzale (klik w świat, SPACJA)
// oraz po IDLE_MS bez dotykania paneli. Dotknięcie czegokolwiek w panelach zeruje licznik odległości.
// Kłódka (lewy górny róg) blokuje chowanie: panele zostają otwarte, dopóki kłódki nie wyłączysz.
(function raidPeekInit() {
  const body = document.body;
  const IDLE_MS = 6000;
  const PEEK_STEP_PX = 420; // ok. 2,2 s marszu (SPEED 190 px/s)
  let walked = 0, lastX = null, lastY = null, lastRoom = null;
  const pin = { top: false, right: false };
  const hover = { top: false, right: false };
  let locked = false;
  let idleTimer = null;
  const lockBtn = document.getElementById("peek-lock");

  function shown() { return !!(pin.top || hover.top || pin.right || hover.right); }

  function apply() {
    const wasOpen = !body.classList.contains("peek-top-off") || !body.classList.contains("peek-right-off");
    body.classList.toggle("peek-top-off", !(pin.top || hover.top));
    body.classList.toggle("peek-right-off", !(pin.right || hover.right));
    if (!wasOpen && shown()) walked = 0; // nowo otwarte: licznik odległości od zera
    document.getElementById("telemetry25").inert=!(pin.top||hover.top);
    document.querySelector(".raid-right").inert=!(pin.right||hover.right);
    armIdle();
  }

  function armIdle() {
    clearTimeout(idleTimer);
    if (locked || !shown()) return;
    idleTimer = setTimeout(hideAll, IDLE_MS);
  }

  // Odległość przebyta przez postać (licznik zeruje się przy dotknięciu paneli)
  function resetWalk() { walked = 0; armIdle(); }
  function walkTick() {
    requestAnimationFrame(walkTick);
    if (typeof V2D === "undefined" || !V2D) return;
    const room = (typeof raid !== "undefined" && raid) ? raid.node : null;
    if (lastX === null || room !== lastRoom) { lastX = V2D.x; lastY = V2D.y; lastRoom = room; return; }
    const d = Math.hypot(V2D.x - lastX, V2D.y - lastY);
    lastX = V2D.x; lastY = V2D.y;
    if (d > 200 || !shown() || locked) return; // skok (teleport, przejście) nie liczy się jako marsz
    walked += d;
    if (walked >= PEEK_STEP_PX) hideAll();
  }
  requestAnimationFrame(walkTick);

  // Po schowaniu panele nie wracają, dopóki kursor nie opuści ich strefy (inaczej kursor leżący na plecaku otwierał go z powrotem)
  let suppressed = false;
  function hideAll() {
    if (locked || !shown()) return;
    pin.top = pin.right = false;
    hover.top = hover.right = false;
    suppressed = true;
    apply();
  }

  function setLocked(v) {
    locked = v;
    lockBtn.classList.toggle("on", v);
    lockBtn.setAttribute("aria-pressed", String(v));
    clearTimeout(idleTimer);
    if (v) { pin.top = true; pin.right = true; apply(); }
    else { pin.top = pin.right = false; hover.top = hover.right = false; apply(); }
  }

  lockBtn.addEventListener("click", () => setLocked(!locked));

  // Dotknięcie paneli (plecak, wyposażenie, nagłówek, terminal) odnawia czas bezczynności
  function touchedPanel(t) {
    return !!(t && t.closest && t.closest(".raid-right, #telemetry25, #log, .peek-tab"));
  }
  document.addEventListener("pointerdown", (e) => { if (touchedPanel(e.target)) resetWalk(); });
  document.addEventListener("keydown", (e) => { if (touchedPanel(e.target)) resetWalk(); });

  // Strzał: SPACJA lub klik w świat gry (nie w panele)
  document.addEventListener("keydown", (e) => {
    if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
    if (e.code === "Space") hideAll();
  });
  document.addEventListener("pointerdown", (e) => {
    if (touchedPanel(e.target) || (e.target.closest && e.target.closest("#peek-lock"))) return;
    if (e.target.closest && e.target.closest("#raid-screen")) hideAll();
  });

  let leaveTimer;
  document.addEventListener("mousemove", e=>{
    const overTop=!!e.target.closest?.("#telemetry25,#peek-top");
    const overRight=!!e.target.closest?.(".raid-right,#peek-right");
    const top=overTop||(!overRight&&e.clientY<=10);
    const right=overRight||(!overTop&&e.clientX>=innerWidth-10);
    if(suppressed){ if(!top&&!right) suppressed=false; else return; }
    if(!top&&!right&&leaveTimer)return;
    clearTimeout(leaveTimer);leaveTimer=null;
    if(top===hover.top&&right===hover.right)return;
    const commit=()=>{leaveTimer=null;hover.top=top;hover.right=right;apply()};
    if(top||right)commit();else leaveTimer=setTimeout(commit,135);
  },{passive:true});
  document.addEventListener("mouseleave", () => { clearTimeout(leaveTimer);leaveTimer=null;suppressed=false;hover.top = false; hover.right = false; apply(); });

  document.getElementById("peek-top").addEventListener("click", () => { pin.top = !pin.top; suppressed = false; apply(); });
  document.getElementById("peek-right").addEventListener("click", () => { pin.right = !pin.right; suppressed = false; apply(); });

  apply();
})();
