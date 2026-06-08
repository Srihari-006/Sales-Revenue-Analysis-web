import { SalesRecord } from "../types";

// Helper routines for mock database generation
function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomRange(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

// Maps Region -> Country -> States list
const GEOGRAPHY_MAP: { [region: string]: { [country: string]: string[] } } = {
  "North America": {
    "United States": ["California", "Texas", "New York", "Florida", "Washington", "Illinois"],
    "Canada": ["Ontario", "Quebec", "British Columbia", "Alberta"]
  },
  "EMEA": {
    "United Kingdom": ["London", "Manchester", "Scotland"],
    "Germany": ["Bavaria", "Berlin", "Hamburg", "Frankfurt"],
    "France": ["Île-de-France", "Provence", "Lyon"]
  },
  "APAC": {
    "Australia": ["New South Wales", "Victoria", "Queensland", "Western Australia"],
    "Japan": ["Tokyo", "Osaka", "Kyoto"],
    "India": ["Maharashtra", "Karnataka", "Delhi", "Tamil Nadu"]
  },
  "LATAM": {
    "Brazil": ["São Paulo", "Rio de Janeiro", "Minas Gerais"],
    "Mexico": ["Nuevo León", "Jalisco", "Mexico City"]
  }
};

function getGeoForRegion(region: string) {
  // Map our UI regions directly to the geographic tree keys
  let mappedRegion = region;
  if (region === "Europe") mappedRegion = "EMEA";
  if (region === "Asia-Pacific") mappedRegion = "APAC";
  if (region === "US West Coast" || region === "US East Coast") mappedRegion = "North America";
  if (region === "DACH Region (Europe)") mappedRegion = "EMEA";
  if (region === "Australia East") mappedRegion = "APAC";

  const groupKeys = Object.keys(GEOGRAPHY_MAP);
  const matchedKey = groupKeys.find(k => k.toLowerCase() === mappedRegion.toLowerCase()) || "North America";
  
  const countryMap = GEOGRAPHY_MAP[matchedKey];
  const countries = Object.keys(countryMap);
  const country = getRandomElement(countries);
  const states = countryMap[country];
  const state = getRandomElement(states);

  return { country, state };
}

export function generateSaaSDataset(): SalesRecord[] {
  const records: SalesRecord[] = [];
  const products = [
    { name: "Enterprise SaaS License", category: "Subscription", price: 2400, costRatio: 0.15 },
    { name: "Team SaaS License", category: "Subscription", price: 490, costRatio: 0.10 },
    { name: "Starter SaaS Plan", category: "Subscription", price: 120, costRatio: 0.08 },
    { name: "Enterprise Setup & Migration", category: "Professional Services", price: 5000, costRatio: 0.60 },
    { name: "Dedicated Training Workshop", category: "Professional Services", price: 1500, costRatio: 0.50 },
    { name: "Advanced Security Suite Add-On", category: "Add-ons", price: 600, costRatio: 0.20 },
    { name: "Analytics Premium Suite Add-On", category: "Add-ons", price: 350, costRatio: 0.18 }
  ];

  const regions = ["North America", "EMEA", "APAC", "LATAM"];
  const channels = ["Online Sales", "Website Sales", "Mobile App Sales", "Offline Sales", "Retail Sales", "Wholesale Sales"];
  const reps = ["Alex Mercer", "Sarah Jenkins", "Michael Chang", "Diana Prince", "Carlos Santana"];

  const baseDate = new Date("2025-06-01");
  
  for (let i = 0; i < 220; i++) {
    const recordDate = new Date(baseDate);
    recordDate.setDate(baseDate.getDate() + Math.floor(Math.random() * 365));
    
    const month = recordDate.getMonth();
    let seasonality = 1.0;
    if (month === 11 || month === 10) seasonality = 1.35; // End-of-year rush
    if (month === 6 || month === 7) seasonality = 0.85; // Summer slowdown

    // Select product
    const prod = getRandomElement(products);
    const quantity = prod.category === "Subscription" ? Math.floor(getRandomRange(1, 5)) : 1;
    
    // Multipliers for SaaS enterprise sales
    const ch = getRandomElement(channels);
    let qtyMultiplier = 1;
    if (ch === "Offline Sales" && prod.name.includes("Enterprise")) {
      qtyMultiplier = Math.floor(getRandomRange(2, 6)); // bulk licensing
    }

    const finalQty = quantity * qtyMultiplier;
    const baseDiscount = getRandomElement([0, 0, 0, 0.05, 0.1, 0.15, 0.2]); 
    const discount = (ch === "Online Sales" || ch === "Website Sales" || ch === "Mobile App Sales") ? 0 : baseDiscount;
    
    const recordPrice = prod.price;
    const rawRevenue = finalQty * recordPrice * seasonality;
    const revenue = Math.round(rawRevenue * (1 - discount));
    const cost = Math.round(rawRevenue * prod.costRatio * getRandomRange(0.9, 1.1));
    const profit = revenue - cost;

    const formattedDate = recordDate.toISOString().split("T")[0];
    const region = getRandomElement(regions);
    const geo = getGeoForRegion(region);

    records.push({
      id: `SAAS-${1000 + i}`,
      date: formattedDate,
      product: prod.name,
      category: prod.category,
      region,
      country: geo.country,
      state: geo.state,
      channel: ch,
      quantity: finalQty,
      unitPrice: recordPrice,
      discount,
      cost,
      revenue,
      profit,
      salesRep: ch !== "Online Sales" ? getRandomElement(reps) : "None (Auto)",
      targetAchievement: getRandomRange(0.65, 1.25)
    });
  }

  return records.sort((a, b) => a.date.localeCompare(b.date));
}

export function generateRetailDataset(): SalesRecord[] {
  const records: SalesRecord[] = [];
  const products = [
    { name: "Pulse Over-Ear ANC Headphones", category: "Audio", price: 299, costRatio: 0.40 },
    { name: "Acoustic Mini Bluetooth Speaker", category: "Audio", price: 89, costRatio: 0.35 },
    { name: "Econ Wireless Buds", category: "Audio", price: 49, costRatio: 0.30 },
    { name: "Vision Hub 7 Smart Display", category: "Smart Home", price: 149, costRatio: 0.45 },
    { name: "Glow Smart LED Bulb Pack", category: "Smart Home", price: 59, costRatio: 0.30 },
    { name: "Aero Power Delivery Powerbank", category: "Accessories", price: 39, costRatio: 0.25 },
    { name: "FlexFit Activity Tracker Band", category: "Devices", price: 119, costRatio: 0.38 },
    { name: "PrimeCharge Duo USB-C Charger", category: "Accessories", price: 29, costRatio: 0.20 }
  ];

  const regions = ["North America", "Europe", "Asia-Pacific", "LATAM"];
  const channels = ["Online Sales", "Website Sales", "Mobile App Sales", "Retail Sales", "Wholesale Sales", "Offline Sales"];
  const reps = ["John Doe", "Jane Smith", "Bob Johnson", "Emily Davis", "Marcus Aurelius"];

  const baseDate = new Date("2025-06-01");

  for (let i = 0; i < 350; i++) {
    const recordDate = new Date(baseDate);
    recordDate.setDate(baseDate.getDate() + Math.floor(Math.random() * 365));
    
    // Holiday retail spike (November/December are huge)
    const month = recordDate.getMonth();
    let seasonality = 1.0;
    if (month === 11) seasonality = 1.6; // Black Friday & Holidays
    if (month === 10) seasonality = 1.25;
    if (month === 0) seasonality = 0.8; // Post-holiday slump

    const prod = getRandomElement(products);
    const ch = getRandomElement(channels);
    
    // Wholesale behaves differently
    let quantity = 1;
    let discount = 0;
    if (ch === "Wholesale Sales") {
      quantity = Math.floor(getRandomRange(10, 50));
      discount = 0.35; // 35% wholesale margin cut
    } else {
      quantity = Math.floor(getRandomRange(1, 4));
      discount = getRandomElement([0, 0, 0, 0, 0.05, 0.1, 0.15, 0.2]); // common consumer discounts
    }

    const unitPrice = prod.price;
    const rawRevenue = quantity * unitPrice * seasonality;
    const revenue = Math.round(rawRevenue * (1 - discount));
    const cost = Math.round(rawRevenue * prod.costRatio * getRandomRange(0.85, 1.15));
    const profit = revenue - cost;

    const formattedDate = recordDate.toISOString().split("T")[0];
    const region = getRandomElement(regions);
    const geo = getGeoForRegion(region);

    records.push({
      id: `RET-${1000 + i}`,
      date: formattedDate,
      product: prod.name,
      category: prod.category,
      region,
      country: geo.country,
      state: geo.state,
      channel: ch,
      quantity,
      unitPrice,
      discount,
      cost,
      revenue,
      profit,
      salesRep: (ch === "Retail Sales" || ch === "Wholesale Sales" || ch === "Offline Sales") ? getRandomElement(reps) : "E-Commerce System",
      targetAchievement: getRandomRange(0.55, 1.15)
    });
  }

  return records.sort((a, b) => a.date.localeCompare(b.date));
}

export function generateHardwareDataset(): SalesRecord[] {
  const records: SalesRecord[] = [];
  const products = [
    { name: "HelioVolt Mono Solar Panel 450W", category: "Solar Panels", price: 320, costRatio: 0.55 },
    { name: "HelioVolt Bifacial Solar Panel 500W", category: "Solar Panels", price: 410, costRatio: 0.58 },
    { name: "TerraStore Home Battery 10kWh", category: "Batteries", price: 4800, costRatio: 0.65 },
    { name: "TerraStore Expansion Pod 5kWh", category: "Batteries", price: 2600, costRatio: 0.62 },
    { name: "Apollo Hybrid Inverter 10kW", category: "Inverters", price: 1800, costRatio: 0.50 },
    { name: "Apollo Microinverter Quad Pack", category: "Inverters", price: 650, costRatio: 0.48 },
    { name: "RoofMount Mounting Rail Set (12 Rails)", category: "Installation Kits", price: 210, costRatio: 0.35 },
    { name: "VoltLink Heavy Cable & Junction Set", category: "Installation Kits", price: 120, costRatio: 0.30 }
  ];

  const regions = ["North America", "EMEA", "APAC", "LATAM"];
  const channels = ["Wholesale Sales", "Offline Sales", "Online Sales", "Website Sales", "Mobile App Sales", "Retail Sales"];
  const reps = ["Marcus Aurelius", "Seneca Younger", "Lucretius Carus", "Zeno Elea", "Zeno Cition"];

  const baseDate = new Date("2025-06-01");

  for (let i = 0; i < 180; i++) {
    const recordDate = new Date(baseDate);
    recordDate.setDate(baseDate.getDate() + Math.floor(Math.random() * 365));

    // Spring/Summer solar energy spike (May-August are high)
    const month = recordDate.getMonth();
    let seasonality = 1.0;
    if (month >= 4 && month <= 7) seasonality = 1.4; // Sunny months installation boom
    if (month === 11 || month === 0) seasonality = 0.7; // Winter freeze

    const prod = getRandomElement(products);
    const ch = getRandomElement(channels);
    
    let quantity = 1;
    let discount = 0;

    if (ch === "Wholesale Sales") {
      quantity = Math.floor(getRandomRange(6, 24));
      discount = getRandomElement([0.15, 0.20, 0.25]);
    } else if (ch === "Offline Sales") {
      quantity = Math.floor(getRandomRange(2, 10));
      discount = getRandomElement([0.05, 0.10, 0.12]);
    } else {
      quantity = Math.floor(getRandomRange(1, 3));
      discount = getRandomElement([0, 0, 0.05]);
    }

    const unitPrice = prod.price;
    const rawRevenue = quantity * unitPrice * seasonality;
    const revenue = Math.round(rawRevenue * (1 - discount));
    const cost = Math.round(rawRevenue * prod.costRatio * getRandomRange(0.9, 1.1));
    const profit = revenue - cost;

    const formattedDate = recordDate.toISOString().split("T")[0];
    const region = getRandomElement(regions);
    const geo = getGeoForRegion(region);

    records.push({
      id: `HDW-${1000 + i}`,
      date: formattedDate,
      product: prod.name,
      category: prod.category,
      region,
      country: geo.country,
      state: geo.state,
      channel: ch,
      quantity,
      unitPrice,
      discount,
      cost,
      revenue,
      profit,
      salesRep: getRandomElement(reps),
      targetAchievement: getRandomRange(0.70, 1.30)
    });
  }

  return records.sort((a, b) => a.date.localeCompare(b.date));
}

export const DATASET_PRESETS = [
  { id: "retail", name: "High-Volume Consumer Electronics", industry: "Retail Electronics", function: generateRetailDataset },
  { id: "saas", name: "B2B Enterprise SaaS Platform", industry: "Software as a Service", function: generateSaaSDataset },
  { id: "hardware", name: "Solar Energy & Storage Solutions", industry: "Renewable Hardware", function: generateHardwareDataset }
];
