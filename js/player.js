// === SEKCJA: INICJALIZACJA I STAN ZAPISU KREATORA ===
const urlParams = new URLSearchParams(window.location.search);
const currentSlot = urlParams.get("slot") || "1";

let ccData = {
  name: "",
  gender: "",
  planet: "",
  traits: [],
  points: -1, // Zgodnie z wymaganiami: startujemy od -1 punktu!
  kit: "",
  module: "",
  appearance: { hair: 0, face: 0, body: 0, suit: 0, camo: 0, insignia: 0 },
};

document.addEventListener("DOMContentLoaded", () => {
  renderCreatorAppearance();
  renderTraitsFromDatabase();
  updatePointsDisplay();
  logTelemetry("[INIT: KREATOR POSTACI // PROTOKÓŁ BIOMETRYCZNY]");
});

function logTelemetry(msg) {
  const term = document.getElementById("cc-terminal-log");
  if (!term) return;
  const line = document.createElement("div");
  line.className = "term-line";
  const now = new Date();
  const time = now.toTimeString().split(" ")[0];
  line.innerHTML = `<span class="term-time">[${time}]</span> <span class="term-txt">${msg}</span>`;
  term.appendChild(line);
  term.scrollTop = term.scrollHeight;
}

// Dynamiczne generowanie cech z bazy danych PERKS (z obsługą edycji z panelu Admina)
function renderTraitsFromDatabase() {
  const container = document.getElementById("traits-dyn-container");
  if (!container) return;
  container.innerHTML = "";

  const perksList = typeof PERKS !== "undefined" ? Object.values(PERKS) : [];
  const selected = new Set(ccData.traits);

  // Zestaw lekkich, lokalnych ikon SVG — bez zewnętrznych bibliotek i pobierania grafik.
  const traitIconPaths = [
    '<path d="M12 3 4.5 6v5.2c0 4.6 3.2 7.8 7.5 9.8 4.3-2 7.5-5.2 7.5-9.8V6L12 3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    '<path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="8"/>',
    '<path d="M4 19 10 5l4 9 2-4 4 9"/><path d="M7 19h10"/>',
    '<path d="M12 2 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-4Z"/><path d="M9 12h6"/>',
    '<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/><path d="M10 11v5m4-5v5"/>',
    '<path d="M12 2v20M2 12h20"/><path d="m5 5 14 14M19 5 5 19"/>',
    '<path d="M5 18 18 5M8 5h10v10"/><path d="M4 20h16"/>',
    '<path d="M12 3 2.8 19h18.4L12 3Z"/><path d="M12 9v4m0 3h.01"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M8 12h8m-4-4v8"/>',
    '<path d="M4 17c4-8 12-8 16 0"/><path d="M7 17v3m10-3v3M12 4v5"/>',
    '<path d="M3 12h18M12 3v18"/><circle cx="12" cy="12" r="7"/>',
    '<path d="M6 4h12v16H6z"/><path d="M9 8h6m-6 4h6m-6 4h3"/>'
  ];

  const makeColumn = (isNegative, title, subtitle) => {
    const col = document.createElement("section");
    col.className = `trait-column trait-column-compact ${isNegative ? "trait-column-negative" : "trait-column-positive"}`;
    const head = document.createElement("div");
    head.className = "trait-column-head";
    const h = document.createElement("h3");
    h.textContent = title;
    const sub = document.createElement("p");
    sub.textContent = subtitle;
    head.append(h, sub);
    const grid = document.createElement("div");
    grid.className = "trait-card-grid";
    col.append(head, grid);
    return { col, grid };
  };

  const pos = makeColumn(false, "Zalety", "Mocne strony · koszt punktowy");
  const neg = makeColumn(true, "Wady", "Słabości · dodatkowe punkty");

  perksList.forEach((perk, index) => {
    const isNeg = perk.points > 0 || perk.type === "neg";
    const isSelected = selected.has(perk.name);
    const card = document.createElement("button");
    card.type = "button";
    card.className = `trait-btn trait-card trait-card-compact ${isNeg ? "trait-neg" : "trait-pos"} ${isSelected ? "selected" : ""}`;
    card.setAttribute("aria-pressed", String(isSelected));
    card.setAttribute("aria-label", `${perk.name}. ${isNeg ? "Wada" : "Zaleta"}. ${perk.points > 0 ? "+" : ""}${perk.points} punktów.`);

    const icon = document.createElement("span");
    icon.className = "trait-icon";
    icon.setAttribute("aria-hidden", "true");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.innerHTML = traitIconPaths[index % traitIconPaths.length];
    icon.appendChild(svg);

    const content = document.createElement("span");
    content.className = "trait-card-content";
    const top = document.createElement("span");
    top.className = "trait-card-top";
    const name = document.createElement("strong");
    name.textContent = perk.name;
    const cost = document.createElement("span");
    cost.className = "trait-cost";
    cost.textContent = perk.points > 0 ? `+${perk.points} pkt` : `${perk.points} pkt`;
    top.append(name, cost);

    const desc = document.createElement("span");
    desc.className = "trait-description";
    desc.textContent = perk.desc || "Brak opisu.";

    const effects = document.createElement("span");
    effects.className = "trait-effects";
    if (perk.stats?.length) {
      effects.textContent = perk.stats.map((stat) => {
        if (stat.stat === "skillBonus") {
          const skillName = typeof SKILLS !== "undefined" && SKILLS[stat.skill] ? SKILLS[stat.skill].name : stat.skill;
          return `${stat.val > 0 ? "+" : ""}${stat.val} ${skillName}`;
        }
        if(stat.stat==="training")return "XP umiejętności "+(stat.val>0?"+":"")+stat.val+"%";
        if (stat.stat === "maxSkillCap") return `Limit umiejętności: ${stat.val}`;
        const definition = typeof HIDDEN_STATS_DEF !== "undefined" && HIDDEN_STATS_DEF[stat.stat];
        const label = definition ? definition.name : stat.stat;
        const sign = Number(stat.val) > 0 ? "+" : "";
        return `${sign}${stat.val}${definition?.unit || ""} ${label}`;
      }).join(" · ");
    } else {
      effects.textContent = "Efekt specjalny";
    }

    const status = document.createElement("span");
    status.className = "trait-card-status";
    status.textContent = isSelected ? "✓ Wybrano" : "＋ Wybierz";
    content.append(top, desc, effects, status);
    card.append(icon, content);

    card.addEventListener("click", () => {
      toggleTrait(perk.name, perk.points, card);
      const nowSelected = ccData.traits.includes(perk.name);
      card.classList.toggle("selected", nowSelected);
      card.setAttribute("aria-pressed", String(nowSelected));
      status.textContent = nowSelected ? "✓ Wybrano" : "＋ Wybierz";
    });
    (isNeg ? neg.grid : pos.grid).appendChild(card);
  });

  container.append(pos.col, neg.col);
}

// === SEKCJA: LOGIKA NAWIGACJI KREATORA ===
function nextStep(step) {
  if (step === 1) {
    ccData.name = document.getElementById("cc-name").value.trim();
    ccData.gender = document.getElementById("cc-gender").value;
    if (!ccData.name || !ccData.gender) return notifyUser("Wypełnij imię i płeć.");
    logTelemetry(`Tożsamość zarejestrowana: ${ccData.name} (${ccData.gender === "m" ? "Mężczyzna" : "Kobieta"})`);
    showScreen("cc-step-2");
  } else if (step === 2) {
    if (!ccData.planet) return notifyUser("Wybierz planetę pochodzenia.");
    logTelemetry(`Pochodzenie wybrane: ${ccData.planet}`);
    showScreen("cc-step-3");
  } else if (step === 3) {
    if (ccData.points < 0)
      return notifyUser("Musisz mieć co najmniej 0 punktów (dobierz wady).");
    logTelemetry(`Cechy zatwierdzone: ${ccData.traits.join(", ") || "Brak"} (Bilans: ${ccData.points} pkt)`);
    showScreen("cc-step-4");
  }
}

// === SEKCJA: LOGIKA WYBORÓW (RADIO BUTTONY) ===
function selectOption(category, value, btn) {
  ccData[category] = value;
  const siblings = btn.parentElement.querySelectorAll(".select-btn");
  siblings.forEach((el) => el.classList.remove("selected"));
  btn.classList.add("selected");
  logTelemetry(`Wybrano: ${category} -> ${value}`);
}

// === SEKCJA: LOGIKA CECH I PUNKTÓW ===
function toggleTrait(traitName, pointValue, btn) {
  const index = ccData.traits.indexOf(traitName);
  if (index === -1) {
    for(const pair of [["Wybitny Talent","Ograniczony Potencjał"],["Cichy krok","Ciężki chód"]]){
      if(pair.includes(traitName)&&pair.some(t=>ccData.traits.includes(t)))return notifyUser("Te cechy wzajemnie się wykluczają.");
    }
    ccData.traits.push(traitName);
    ccData.points += pointValue;
    btn.classList.add("selected");
    logTelemetry(`Dodano cechę: ${traitName} (${pointValue > 0 ? "+" : ""}${pointValue} pkt)`);
  } else {
    ccData.traits.splice(index, 1);
    ccData.points -= pointValue;
    btn.classList.remove("selected");
    logTelemetry(`Usunięto cechę: ${traitName}`);
  }

  updatePointsDisplay();
}

function updatePointsDisplay() {
  const display = document.getElementById("trait-points");
  if (!display) return;
  display.innerText = ccData.points;
  display.style.color = ccData.points < 0 ? "#ef4444" : "#22c55e";

  display.classList.remove("animate-points");
  void display.offsetWidth; // reset animacji w CSS
  display.classList.add("animate-points");

  const btnNext = document.getElementById("btn-step3-next");
  if (btnNext) btnNext.disabled = ccData.points < 0;
  const balanceHint = document.getElementById("trait-balance-hint");
  if (balanceHint) {
    balanceHint.textContent = ccData.points < 0
      ? `Brakuje ${Math.abs(ccData.points)} pkt. Wybierz dodatkowe wady lub zrezygnuj z części zalet.`
      : ccData.points === 0
        ? "Bilans idealny — możesz przejść dalej."
        : `Masz ${ccData.points} pkt zapasu. Możesz kupić kolejne zalety.`;
    balanceHint.dataset.state = ccData.points < 0 ? "invalid" : "valid";
  }
  const selectedCount = document.getElementById("trait-selected-count");
  if (selectedCount) selectedCount.textContent = `${ccData.traits.length} wybrano`;
}

// === SEKCJA: ZAKOŃCZENIE TWORZENIA I ZAPIS ===
function finishCreation() {
  ccData.name=document.getElementById("cc-name").value.trim();ccData.gender=document.getElementById("cc-gender").value;
  if(!ccData.name||!ccData.gender||!ccData.planet||ccData.points<0)return notifyUser("Uzupełnij dane i zbilansuj cechy.");
  if (!ccData.kit || !ccData.module)
    return notifyUser("Wybierz zestaw startowy i sprawny moduł.");

  logTelemetry("[ZAPIS: Generowanie profilu ocalałego...]");

  const saveData = normalizeSave({
    ...ccData,
    hp: 100,
    maxHp: 100,
    credits: 500,
    raidStart: "tutorial",
    saveId: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), // unikalny identyfikator postaci
  });
  // Nowa postać: nie wznawiamy rajdu ani przejścia z poprzedniej postaci (np. niedokończonego tutorialu)
  try { sessionStorage.removeItem("raidSnap"); sessionStorage.removeItem("raidTransit"); } catch (e) {}

  localStorage.setItem(`saveSlot_${currentSlot}`, JSON.stringify(saveData));
  localStorage.setItem("currentSlot", currentSlot);

  logTelemetry("[STATUS: Gotowy do lądowania na Marsie. Przekierowanie do rajdu...]");

  setTimeout(() => {
    window.location.replace("raid.html?map=tutorial");
  }, 400);
}

// Losowy kryptonim dla przycisku "Losuj" w kreatorze
const CALLSIGN_A = ["Cień", "Echo", "Pył", "Kruk", "Nów", "Szron", "Iskra", "Wrak", "Sztorm", "Zmierzch", "Rdza", "Orbita"];
const CALLSIGN_B = ["Zero", "Lis", "Sęp", "Kompas", "Lustro", "Gniazdo", "Sygnał", "Wilk", "Nić", "Fala", "Bastion", "Wąwóz"];
function randomizeName() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const num = Math.random() < 0.5 ? "" : "-" + (10 + Math.floor(Math.random() * 90));
  const input = document.getElementById("cc-name");
  if (input) input.value = pick(CALLSIGN_A) + " " + pick(CALLSIGN_B) + num;
}
