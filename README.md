# KisanMitra AI

A decision-intelligence prototype for smallholder farmers and Krishi Vigyan
Kendra (KVK) advisory officers. Fuses weather, soil-moisture, satellite
crop-health, and mandi price signals into a same-day advisory, with a
Gemini-powered chat assistant and an officer-facing risk dashboard.

Built for **Gen AI Academy APAC Edition** — Challenge: *"Create a data
intelligence tool people would actually use, and show how acceleration
helps them make a faster or better decision."*

Team: **KD_ByteBuster** (Kunal Deshmukh)

---

## What's in this prototype

This is a **static, no-build web app** (plain HTML/CSS/JS, no frameworks,
no npm install needed) so it's easy to run and deploy for free.

| File | Purpose |
|---|---|
| `index.html` | App shell — Home / Ask Assistant / Officer Dashboard / Settings tabs |
| `data.js` | Sample/demo data (weather, soil, NDVI, mandi prices, plots) |
| `app.js` | Rendering logic + live Gemini API chat integration |
| `notebook/kisanmitra_rapids_benchmark.ipynb` | Google Colab notebook proving the NVIDIA RAPIDS (cuDF) acceleration claim on real GPU hardware, free tier |

**Honesty note (read this before your demo):** weather, soil-moisture, and
satellite NDVI values are **simulated** so the prototype works instantly
without needing paid APIs, IoT hardware, or satellite processing pipelines.
The mandi price series is a realistic sample in the shape of real
Agmarknet data. The Gemini chat assistant is **fully live** — it calls the
real Gemini API with your own free key. The `Settings` tab in the app
lists exactly which piece to swap for a production data source. Being
upfront about this in your demo video is much stronger than pretending
it's all live.

---

## 1. Run it locally (30 seconds)

No build step. Just open `index.html` in a browser, or serve it:

```bash
cd kisanmitra-app
python3 -m http.server 8080
# open http://localhost:8080
```

## 2. Get a free Gemini API key (2 minutes)

1. Go to <https://aistudio.google.com/apikey>
2. Sign in with any Google account
3. Click **Create API key** — it's free, no credit card needed
4. Paste it into the app's **Ask Assistant → Settings panel** (left side).
   It's stored only in your browser (`localStorage`) and sent directly to
   Google's API — never to any third-party server.

## 3. Push to GitHub (5 minutes)

```bash
cd kisanmitra-app
git init
git add .
git commit -m "KisanMitra AI prototype"
# create an empty repo on github.com first, then:
git remote add origin https://github.com/<your-username>/kisanmitra-ai.git
git branch -M main
git push -u origin main
```

Make sure the repo is **public** (the submission form asks for a public
GitHub link).

## 4. Deploy for free — pick one

**Option A: Netlify Drop (easiest, no account tricks needed)**
1. Go to <https://app.netlify.com/drop>
2. Drag the whole `kisanmitra-app` folder onto the page
3. You get a live URL instantly (e.g. `random-name.netlify.app`)
4. Optional: sign up free to keep the link permanent and rename it

**Option B: GitHub Pages (free, tied to your repo)**
1. Push the code to GitHub (step 3 above)
2. Repo → Settings → Pages → Source: `main` branch, `/ (root)`
3. Your live link: `https://<your-username>.github.io/kisanmitra-ai/`

**Option C: Vercel**
1. Go to <https://vercel.com/new>, import your GitHub repo
2. No build command needed (static site) → Deploy

Use whichever link Netlify/GitHub Pages/Vercel gives you as your
**"Working Prototype Deployed Link"** in the submission form.

## 5. Recording the demo video (≤3 minutes)

Suggested flow:
1. (10s) One-line problem statement: farmers make irrigation/pest/sell
   decisions on guesswork — this fuses 4 data sources into one daily call.
2. (40s) **Home tab** — walk through the 3 advisory cards for one plot,
   switch the plot selector to show a second, riskier plot.
3. (50s) **Ask Assistant tab** — ask "Kya aaj paani dena chahiye?" live,
   show the real Gemini response grounded in that plot's data.
4. (40s) **Officer Dashboard** — show the heatmap and priority-visit list.
5. (30s) Open the **RAPIDS Colab notebook** (see below) and show the
   pandas-vs-cuDF timing bar at the end — this is your acceleration proof.
6. (10s) Close with the architecture slide from the deck.

## 6. Proving the NVIDIA acceleration claim

`notebook/kisanmitra_rapids_benchmark.ipynb` is a self-contained Google
Colab notebook. Open it in Colab, switch **Runtime → Change runtime type →
T4 GPU** (free), run all cells. It:
- generates a synthetic multi-plot dataset (soil moisture + NDVI readings
  at the scale described in the deck),
- runs the same feature-engineering logic once with **pandas** (CPU) and
  once with **cuDF** (GPU, drop-in pandas-compatible API),
- prints and charts the speedup.

This is the artifact that backs the "hours → minutes" acceleration claim
in the submission deck — link it in your demo video or GitHub README.

---

## Architecture (for reference)

```
Data sources (weather, soil, satellite, mandi)
        │
Cloud Storage + BigQuery  (data lake + warehouse)
        │
NVIDIA RAPIDS (cuDF) on GPU  (feature engineering at scale)
        │
Vertex AI (risk scoring) + Gemini (NLU / chat)
        │
Looker dashboard  +  Gemini chat/voice  +  WhatsApp/SMS alerts
```

See the submission deck for the full diagram and technology rationale.
