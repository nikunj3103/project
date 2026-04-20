/**
 * app.js — Road Damage & Traffic Severity System
 * Communicates with the FastAPI backend at BASE_URL.
 */

const BASE_URL = "http://127.0.0.1:8000";

// ── DOM References ────────────────────────────────────────────────
const statusDot       = document.getElementById("status-dot");
const statusText      = document.getElementById("status-text");
const logConsole      = document.getElementById("log-console");
const toast           = document.getElementById("toast");
const toastMsg        = document.getElementById("toast-msg");

const btnFetchRoads   = document.getElementById("btn-fetch-roads");
const roadTableBody   = document.getElementById("road-table-body");
const roadsCount      = document.getElementById("roads-count");
const totalStat       = document.getElementById("stat-total");
const criticalStat    = document.getElementById("stat-critical");
const goodStat        = document.getElementById("stat-good");

const btnPredict      = document.getElementById("btn-predict");
const btnReset        = document.getElementById("btn-reset");
const resultCard      = document.getElementById("result-card");
const bigNum          = document.getElementById("big-num");
const severityBadge   = document.getElementById("severity-badge");
const resultMessage   = document.getElementById("result-message");
const probBarFill     = document.getElementById("prob-bar-fill");

const inputRainfall   = document.getElementById("input-rainfall");
const inputTraffic    = document.getElementById("input-traffic");
const inputRoadAge    = document.getElementById("input-road-age");
const sliderRainfall  = document.getElementById("slider-rainfall");
const sliderTraffic   = document.getElementById("slider-traffic");
const sliderRoadAge   = document.getElementById("slider-road-age");
const valRainfall     = document.getElementById("val-rainfall");
const valTraffic      = document.getElementById("val-traffic");
const valRoadAge      = document.getElementById("val-road-age");

// ── Logging Utility ───────────────────────────────────────────────
let _logCount = 0;

function log(msg, level = "info") {
  const now  = new Date();
  const ts   = now.toTimeString().slice(0, 8);
  const line = document.createElement("span");
  line.className = `log-line ${level}`;
  line.innerHTML = `<span class="ts">[${ts}]</span>${msg}`;
  logConsole.appendChild(line);
  logConsole.scrollTop = logConsole.scrollHeight;
  _logCount++;
  // Keep last 60 lines to prevent memory growth
  if (_logCount > 60) {
    logConsole.removeChild(logConsole.firstChild);
  }
}

// ── Toast ─────────────────────────────────────────────────────────
let _toastTimer = null;

function showToast(msg) {
  toastMsg.textContent = msg;
  toast.classList.add("visible");
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => toast.classList.remove("visible"), 5000);
}

toast.addEventListener("click", () => toast.classList.remove("visible"));

// ── API Health Check ──────────────────────────────────────────────
async function checkHealth() {
  try {
    const res = await fetch(`${BASE_URL}/`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      statusDot.className   = "online";
      statusText.textContent = "API ONLINE";
      log("Connected to backend — API is running.", "success");
    } else {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (err) {
    statusDot.className   = "error";
    statusText.textContent = "API OFFLINE";
    log(`Backend unreachable: ${err.message}. Start uvicorn!`, "err");
  }
}

// ── Fetch Road Data ───────────────────────────────────────────────
btnFetchRoads.addEventListener("click", async () => {
  setLoading(btnFetchRoads, true);
  log("Fetching road data from /roads ...");

  try {
    const res  = await fetch(`${BASE_URL}/roads`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    renderRoads(data.roads);
    roadsCount.textContent = `${data.total} roads loaded`;

    // Update stats
    const total    = data.roads.length;
    const critical = data.roads.filter(r => r.status === "Critical").length;
    const good     = data.roads.filter(r => r.status === "Good").length;
    totalStat.textContent    = total;
    criticalStat.textContent = critical;
    goodStat.textContent     = good;

    log(`Road data loaded: ${total} roads, ${critical} critical.`, "success");
  } catch (err) {
    log(`Failed to fetch roads: ${err.message}`, "err");
    showToast(`Road fetch failed: ${err.message}`);
  } finally {
    setLoading(btnFetchRoads, false);
  }
});

function renderRoads(roads) {
  roadTableBody.innerHTML = "";

  roads.forEach(road => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td title="${road.name}">${road.name}</td>
      <td>${road.rainfall}</td>
      <td>${road.traffic.toLocaleString()}</td>
      <td>${road.road_age}</td>
      <td>${statusPill(road.status)}</td>
    `;
    // Clicking a road fills in the predict form
    tr.addEventListener("click", () => {
      inputRainfall.value = road.rainfall;
      inputTraffic.value  = road.traffic;
      inputRoadAge.value  = road.road_age;
      syncSliders();
      log(`Auto-filled form with "${road.name}" data.`, "info");
      document.getElementById("predict-panel").scrollIntoView({ behavior: "smooth" });
    });
    roadTableBody.appendChild(tr);
  });
}

function statusPill(status) {
  const map = {
    "Good":      "pill-good",
    "Monitored": "pill-monitored",
    "Warning":   "pill-warning",
    "Critical":  "pill-critical",
  };
  return `<span class="status-pill ${map[status] || ''}">${status}</span>`;
}

// ── Prediction ────────────────────────────────────────────────────
btnPredict.addEventListener("click", async () => {
  const rainfall = parseFloat(inputRainfall.value);
  const traffic  = parseFloat(inputTraffic.value);
  const road_age = parseFloat(inputRoadAge.value);

  // Client-side validation
  if (isNaN(rainfall) || isNaN(traffic) || isNaN(road_age)) {
    showToast("Please fill in all three input fields.");
    log("Prediction aborted — missing inputs.", "warn");
    return;
  }

  setLoading(btnPredict, true);
  resultCard.classList.remove("visible");
  log(`Predicting: rainfall=${rainfall}mm, traffic=${traffic}, age=${road_age}yr ...`);

  try {
    const url = `${BASE_URL}/predict?rainfall=${rainfall}&traffic=${traffic}&road_age=${road_age}`;
    const res  = await fetch(url);

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `HTTP ${res.status}`);
    }

    const data = await res.json();
    renderResult(data);
    log(`Result: ${data.damage_percent}% damage probability — Severity: ${data.severity}`, "success");

  } catch (err) {
    log(`Prediction error: ${err.message}`, "err");
    showToast(`Prediction failed: ${err.message}`);
  } finally {
    setLoading(btnPredict, false);
  }
});

function renderResult(data) {
  const pct      = data.damage_percent;
  const severity = data.severity;
  const colour   = data.colour;

  bigNum.textContent       = pct.toFixed(1) + "%";
  bigNum.style.color       = colour;
  resultMessage.textContent = data.message;

  severityBadge.textContent         = severity;
  severityBadge.style.background    = hexToRgba(colour, 0.15);
  severityBadge.style.color         = colour;

  probBarFill.style.width      = `${pct}%`;
  probBarFill.style.background = colour;

  resultCard.classList.add("visible");
}

// ── Reset ─────────────────────────────────────────────────────────
btnReset.addEventListener("click", () => {
  inputRainfall.value = "";
  inputTraffic.value  = "";
  inputRoadAge.value  = "";
  syncSliders();
  resultCard.classList.remove("visible");
  log("Form reset.", "info");
});

// ── Sliders ↔ Inputs sync ─────────────────────────────────────────
function syncSliders() {
  if (sliderRainfall) { sliderRainfall.value = inputRainfall.value || 0; valRainfall.textContent = inputRainfall.value || 0; }
  if (sliderTraffic)  { sliderTraffic.value  = inputTraffic.value  || 0; valTraffic.textContent  = inputTraffic.value  || 0; }
  if (sliderRoadAge)  { sliderRoadAge.value  = inputRoadAge.value  || 0; valRoadAge.textContent  = inputRoadAge.value  || 0; }
}

// Input → slider
inputRainfall.addEventListener("input", () => { sliderRainfall.value = inputRainfall.value; valRainfall.textContent = inputRainfall.value; });
inputTraffic.addEventListener("input",  () => { sliderTraffic.value  = inputTraffic.value;  valTraffic.textContent  = inputTraffic.value;  });
inputRoadAge.addEventListener("input",  () => { sliderRoadAge.value  = inputRoadAge.value;  valRoadAge.textContent  = inputRoadAge.value;  });

// Slider → input
sliderRainfall.addEventListener("input", () => { inputRainfall.value = sliderRainfall.value; valRainfall.textContent = sliderRainfall.value; });
sliderTraffic.addEventListener("input",  () => { inputTraffic.value  = sliderTraffic.value;  valTraffic.textContent  = sliderTraffic.value;  });
sliderRoadAge.addEventListener("input",  () => { inputRoadAge.value  = sliderRoadAge.value;  valRoadAge.textContent  = sliderRoadAge.value;  });

// ── Helpers ───────────────────────────────────────────────────────
function setLoading(btn, isLoading) {
  btn.disabled = isLoading;
  btn.classList.toggle("loading", isLoading);
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3), 16);
  const g = parseInt(hex.slice(3,5), 16);
  const b = parseInt(hex.slice(5,7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// ── Init ──────────────────────────────────────────────────────────
(async () => {
  log("System initialising ...", "info");
  await checkHealth();
  // Re-check every 30 seconds
  setInterval(checkHealth, 30000);
})();
