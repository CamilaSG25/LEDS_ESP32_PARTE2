// ===============================
// BACKEND
// ===============================
const BACK = "https://leds-esp32-back-render.onrender.com";

// ===============================
// ELEMENTOS
// ===============================
const colorPicker = document.getElementById("colorPicker");
const btnPick = document.getElementById("btnPick");
const hexText = document.getElementById("hexText");

const btnSend = document.getElementById("btnSend");
const btnOff  = document.getElementById("btnOff");
const lastUpdate = document.getElementById("lastUpdate");

const towerButtons = document.querySelectorAll(".tower-btn");
const barTower1 = document.getElementById("barTower1");
const barTower2 = document.getElementById("barTower2");

// ===============================
// ESTADO TEMPORAL
// ===============================
let selectedTower = 1;
let draftColor = "#7682CF";
let dirty = false;

// Estado visual/local de ambas torretas
let state = {
  torreta1: "#000000",
  torreta2: "#000000",
  updated: ""
};

// ===============================
// RENDER VISUAL
// ===============================
function render() {
  hexText.textContent = draftColor.toUpperCase();
  colorPicker.value = draftColor;

  towerButtons.forEach(btn => {
    const tower = Number(btn.dataset.tower);
    btn.classList.toggle("active", tower === selectedTower);
  });

  if (barTower1) {
    barTower1.style.background = state.torreta1 || "#000000";
  }

  if (barTower2) {
    barTower2.style.background = state.torreta2 || "#000000";
  }

  if (lastUpdate) {
    lastUpdate.textContent = "Última actualización: " + (state.updated || "");
  }
}

// ===============================
// ENVIAR ESTADO AL BACK
// ===============================
async function sendState() {
  const payload = {
    torreta1: state.torreta1,
    torreta2: state.torreta2
  };

  await fetch(`${BACK}/api/set`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

// ===============================
// LEER ESTADO DEL BACK
// ===============================
async function pullState() {
  try {
    const r = await fetch(`${BACK}/api/state`);
    const s = await r.json();

    if (dirty) return;

    state.torreta1 = s.torreta1 || "#000000";
    state.torreta2 = s.torreta2 || "#000000";
    state.updated = s.updated || s.updatedAt || "";

    render();
  } catch (err) {
    console.error("Error al leer estado:", err);
  }
}

// ===============================
// EVENTOS
// ===============================
colorPicker.addEventListener("input", () => {
  draftColor = colorPicker.value.toUpperCase();
  dirty = true;
  render();
});

if (btnPick) {
  btnPick.addEventListener("click", () => {
    colorPicker.click();
  });
}

towerButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    selectedTower = Number(btn.dataset.tower);
    dirty = true;
    render();
  });
});

btnSend.addEventListener("click", async () => {
  if (selectedTower === 1) {
    state.torreta1 = draftColor.toUpperCase();
  } else {
    state.torreta2 = draftColor.toUpperCase();
  }

  render();
  await sendState();
  dirty = false;
});

btnOff.addEventListener("click", async () => {
  state.torreta1 = "#000000";
  state.torreta2 = "#000000";

  dirty = true;
  render();
  await sendState();
  dirty = false;
});

// ===============================
// INIT
// ===============================
render();
pullState();
setInterval(pullState, 2000);