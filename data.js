// ---------------------------------------------------------------------------
// KisanMitra AI — sample/demo data.
// All values here are SIMULATED for prototype purposes. See README.md for
// how to replace each block with a live data source.
// ---------------------------------------------------------------------------

const PLOTS = [
  {
    id: "A-214",
    village: "Nashik",
    crop: "Grapes",
    label: "Plot A-214, Nashik",
    soilMoisturePct: 68,
    rainProbability: 78,
    rainEtaHours: 18,
    irrigationAdvice: "Wait — rain expected in 18 hrs",
    irrigationRisk: "low",
    pestRisk: "low",
    pestNote: "NDVI stable this week, no anomaly detected",
    ndviStress: 0.08,
    priceAdvice: "Sell in 3 days at Nashik Mandi",
    priceRisk: "watch",
    mandi: "Nashik APMC",
    prices: [1820, 1795, 1840, 1900, 1955, 2010, 2080], // Rs/quintal, 7-day
  },
  {
    id: "A-098",
    village: "Nashik",
    crop: "Onion",
    label: "Plot A-098, Nashik",
    soilMoisturePct: 31,
    rainProbability: 12,
    rainEtaHours: 96,
    irrigationAdvice: "Irrigate today — soil moisture low",
    irrigationRisk: "urgent",
    pestRisk: "watch",
    pestNote: "Early thrips signature detected in NDVI band",
    ndviStress: 0.34,
    priceAdvice: "Hold — prices trending down this week",
    priceRisk: "watch",
    mandi: "Lasalgaon APMC",
    prices: [2400, 2350, 2300, 2260, 2210, 2180, 2140],
  },
  {
    id: "B-041",
    village: "Nashik",
    crop: "Tomato",
    label: "Plot B-041, Nashik",
    soilMoisturePct: 54,
    rainProbability: 40,
    rainEtaHours: 40,
    irrigationAdvice: "Optional — moisture adequate for 2 more days",
    irrigationRisk: "low",
    pestRisk: "urgent",
    pestNote: "Blight-pattern stress spike in last 48 hrs — inspect in person",
    ndviStress: 0.61,
    priceAdvice: "Sell window closing — sell within 2 days",
    priceRisk: "urgent",
    mandi: "Pimpalgaon APMC",
    prices: [1120, 1180, 1250, 1300, 1260, 1190, 1110],
  },
];

// Block-level heatmap (36 plots, risk 0=low 1=watch 2=urgent) — simulated
const HEATMAP = [
  0,1,1,0,0,1,2,0,1,
  1,0,0,2,0,0,2,1,0,
  0,0,1,0,1,1,0,0,0,
  1,2,1,0,0,0,1,0,1,
];

const PRIORITY_VISITS = [
  { plot: "B-041", crop: "Tomato", issue: "Blight-pattern NDVI spike", level: "urgent" },
  { plot: "A-098", crop: "Onion", issue: "Low soil moisture (31%)", level: "watch" },
  { plot: "C-112", crop: "Grapes", issue: "Price sell-window closing", level: "watch" },
  { plot: "A-214", crop: "Grapes", issue: "On track — routine check", level: "low" },
];
