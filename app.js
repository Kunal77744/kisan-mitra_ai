// ---------------------------------------------------------------------------
// KisanMitra AI — app logic
// ---------------------------------------------------------------------------

let currentPlot = PLOTS[0];

// ---------- Tab navigation ----------
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById("view-" + btn.dataset.view).classList.add("active");
  });
});

// ---------- Plot picker ----------
const plotSelect = document.getElementById("plotSelect");
PLOTS.forEach((p) => {
  const opt = document.createElement("option");
  opt.value = p.id;
  opt.textContent = `${p.label} (${p.crop})`;
  plotSelect.appendChild(opt);
});
plotSelect.addEventListener("change", () => {
  currentPlot = PLOTS.find((p) => p.id === plotSelect.value);
  renderHome();
});

// ---------- Home view ----------
function riskPill(level) {
  const map = { low: ["Low risk", "low"], watch: ["Watch", "watch"], urgent: ["Urgent", "urgent"] };
  const [text, cls] = map[level] || map.low;
  return `<span class="pill ${cls}">${text}</span>`;
}

function renderHome() {
  document.getElementById("home-plot-title").textContent = currentPlot.label;

  const cards = document.getElementById("advisory-cards");
  cards.innerHTML = `
    <div class="card irrigation">
      <div class="card-label">Irrigation advisory</div>
      <div class="card-headline">${currentPlot.irrigationAdvice}</div>
      <div class="card-detail">Rain probability ${currentPlot.rainProbability}% in the next ${currentPlot.rainEtaHours} hrs. Soil moisture ${currentPlot.soilMoisturePct}%.</div>
      <div class="meter"><span style="width:${currentPlot.soilMoisturePct}%"></span></div>
      ${riskPill(currentPlot.irrigationRisk)}
    </div>
    <div class="card pest">
      <div class="card-label">Pest &amp; disease risk</div>
      <div class="card-headline">${currentPlot.pestNote}</div>
      <div class="card-detail">NDVI stress index: ${currentPlot.ndviStress.toFixed(2)} (0 = healthy, 1 = severe stress)</div>
      ${riskPill(currentPlot.pestRisk)}
    </div>
    <div class="card price">
      <div class="card-label">Mandi price forecast</div>
      <div class="card-headline">${currentPlot.priceAdvice}</div>
      <div class="card-detail">Nearest mandi: ${currentPlot.mandi}. 7-day trend shown below.</div>
      ${riskPill(currentPlot.priceRisk)}
    </div>
  `;

  const chart = document.getElementById("priceChart");
  const max = Math.max(...currentPlot.prices);
  const days = ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7"];
  chart.innerHTML = currentPlot.prices
    .map((p, i) => {
      const h = Math.round((p / max) * 100);
      return `<div class="bar-wrap">
        <div style="font-size:11px;color:#5B6558;">₹${p}</div>
        <div class="bar" style="height:${h}px;"></div>
        <div class="bar-label">${days[i]}</div>
      </div>`;
    })
    .join("");
}

// ---------- Dashboard view ----------
function renderDashboard() {
  const heatmap = document.getElementById("heatmap");
  const colors = ["#97BC62", "#E8A33D", "#C0392B"];
  heatmap.innerHTML = HEATMAP.map(
    (v) => `<div class="heat-cell" style="background:${colors[v]}"></div>`
  ).join("");

  const table = document.getElementById("plotsTable");
  const dotColor = { low: "#97BC62", watch: "#E8A33D", urgent: "#C0392B" };
  table.innerHTML =
    `<tr><th>Plot</th><th>Crop</th><th>Issue</th></tr>` +
    PRIORITY_VISITS.map(
      (v) => `<tr>
        <td><span class="status-dot" style="background:${dotColor[v.level]}"></span>${v.plot}</td>
        <td>${v.crop}</td>
        <td>${v.issue}</td>
      </tr>`
    ).join("");
}

// ---------- Chat / Gemini ----------
const apiKeyInput = document.getElementById("apiKeyInput");
const modelSelect = document.getElementById("modelSelect");
const chatLog = document.getElementById("chatLog");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");

// Load saved key
apiKeyInput.value = localStorage.getItem("kisanmitra_gemini_key") || "";
apiKeyInput.addEventListener("change", () => {
  localStorage.setItem("kisanmitra_gemini_key", apiKeyInput.value.trim());
});

function addMsg(text, cls) {
  const div = document.createElement("div");
  div.className = "msg " + cls;
  div.textContent = text;
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function buildContext() {
  return `You are KisanMitra, a friendly farm advisory assistant for Indian smallholder farmers.
Answer briefly (2-4 sentences), in the same language/style the farmer used (Hindi, English or Hinglish).
Be specific and actionable. Here is today's data for the farmer's plot:

Plot: ${currentPlot.label}, crop: ${currentPlot.crop}
Irrigation: ${currentPlot.irrigationAdvice} (soil moisture ${currentPlot.soilMoisturePct}%, rain probability ${currentPlot.rainProbability}% in ${currentPlot.rainEtaHours} hrs)
Pest/disease: ${currentPlot.pestNote} (risk level: ${currentPlot.pestRisk})
Mandi price: ${currentPlot.priceAdvice} at ${currentPlot.mandi}, 7-day trend: ${currentPlot.prices.join(", ")} Rs/quintal

Only use this data plus general farming knowledge. If asked something unrelated to farming, gently redirect to farm topics.`;
}

async function askGemini(question) {
  const key = apiKeyInput.value.trim();
  if (!key) {
    addMsg("Please add your Gemini API key in the left panel first (it's free — see the hint below the field).", "system");
    return;
  }
  const model = modelSelect.value;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

  addMsg("Thinking...", "system");
  const thinkingNode = chatLog.lastChild;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          { role: "user", parts: [{ text: buildContext() + "\n\nFarmer's question: " + question }] },
        ],
      }),
    });
    const data = await res.json();
    thinkingNode.remove();

    if (!res.ok) {
      const msg = data?.error?.message || "Request failed. Check your API key and model name.";
      addMsg("Error: " + msg, "system");
      return;
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("") || "(no response)";
    addMsg(text, "bot");
  } catch (err) {
    thinkingNode.remove();
    addMsg("Network error calling Gemini API: " + err.message, "system");
  }
}

function sendMessage() {
  const text = chatInput.value.trim();
  if (!text) return;
  addMsg(text, "user");
  chatInput.value = "";
  askGemini(text);
}

sendBtn.addEventListener("click", sendMessage);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});
document.querySelectorAll(".suggestion").forEach((btn) => {
  btn.addEventListener("click", () => {
    chatInput.value = btn.textContent;
    sendMessage();
  });
});

// ---------- Init ----------
renderHome();
renderDashboard();
