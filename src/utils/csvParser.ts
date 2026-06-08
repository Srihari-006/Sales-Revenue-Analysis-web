import { SalesRecord } from "../types";

export function parseCSVToSales(text: string): SalesRecord[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  // Parse headers
  const headers = lines[0].split(",").map(h => h.trim().toLowerCase().replace(/["']/g, ""));
  
  // Find column indexes
  const dateIdx = headers.findIndex(h => h.includes("date"));
  const prodIdx = headers.findIndex(h => h.includes("product") || h.includes("item") || h.includes("name"));
  const catIdx = headers.findIndex(h => h.includes("category") || h.includes("group") || h.includes("class"));
  const regIdx = headers.findIndex(h => h.includes("region") || h.includes("territory") || h.includes("location"));
  const chanIdx = headers.findIndex(h => h.includes("channel") || h.includes("source") || h.includes("type"));
  const qtyIdx = headers.findIndex(h => h.includes("quantity") || h.includes("qty") || h.includes("units") || h.includes("count"));
  const priceIdx = headers.findIndex(h => h.includes("price") || h.includes("unitprice") || h.includes("rate") || h.includes("cost_item"));
  const discountIdx = headers.findIndex(h => h.includes("discount") || h.includes("disc") || h.includes("off"));
  const costIdx = headers.findIndex(h => h.includes("cost") || h.includes("cogs") || h.includes("expense"));
  const repIdx = headers.findIndex(h => h.includes("rep") || h.includes("salesman") || h.includes("employee") || h.includes("agent"));
  const countryIdx = headers.findIndex(h => h.includes("country") || h.includes("nation") || h.includes("co"));
  const stateIdx = headers.findIndex(h => h.includes("state") || h.includes("prov") || h.includes("province") || h.includes("dep") || h.includes("county"));

  const records: SalesRecord[] = [];

  for (let i = 1; i < lines.length; i++) {
    // Basic CSV splitting, taking care of quoted values
    const row = parseCSVRow(lines[i]);
    if (row.length < Math.max(2, headers.length * 0.5)) continue; // ignore empty or severely malformed rows

    const rawDate = dateIdx !== -1 ? row[dateIdx] : "";
    const parsedDate = validateAndFormatDate(rawDate);
    const product = prodIdx !== -1 && row[prodIdx] ? row[prodIdx].trim() : "Custom Product";
    const category = catIdx !== -1 && row[catIdx] ? row[catIdx].trim() : "General";
    const region = regIdx !== -1 && row[regIdx] ? row[regIdx].trim() : "Default Region";
    const channel = chanIdx !== -1 && row[chanIdx] ? row[chanIdx].trim() : "Direct";

    let country = countryIdx !== -1 && row[countryIdx] ? row[countryIdx].trim() : "";
    let state = stateIdx !== -1 && row[stateIdx] ? row[stateIdx].trim() : "";

    // Dynamic inference fallback based on region
    if (!country) {
      const regLower = region.toLowerCase();
      if (regLower.includes("america") || regLower.includes("us") || regLower.includes("west") || regLower.includes("east")) {
        country = "United States";
        if (!state) state = "California";
      } else if (regLower.includes("europe") || regLower.includes("emea") || regLower.includes("dach")) {
        country = "Germany";
        if (!state) state = "Bavaria";
      } else if (regLower.includes("asia") || regLower.includes("apac") || regLower.includes("pacific")) {
        country = "Australia";
        if (!state) state = "New South Wales";
      } else if (regLower.includes("latam") || regLower.includes("brazil")) {
        country = "Brazil";
        if (!state) state = "São Paulo";
      } else {
        country = "United States";
        if (!state) state = "Texas";
      }
    }
    if (!state) {
      state = "Texas";
    }

    // Numbers
    const quantity = qtyIdx !== -1 ? Math.max(1, parseInt(row[qtyIdx], 10) || 1) : 1;
    const unitPrice = priceIdx !== -1 ? Math.max(0, parseFloat(row[priceIdx]) || 0) : 100;
    
    // Discount can be percentage e.g. 10 or float e.g. 0.1
    let discount = 0;
    if (discountIdx !== -1 && row[discountIdx]) {
      const discVal = parseFloat(row[discountIdx]) || 0;
      discount = discVal > 1 ? discVal / 100 : discVal; // auto-map 10% from "10" to "0.10"
    }

    const rawRevenue = quantity * unitPrice;
    const revenue = Math.round(rawRevenue * (1 - discount));
    
    // Cost
    let cost = 0;
    if (costIdx !== -1 && row[costIdx]) {
      cost = Math.round(parseFloat(row[costIdx]) || 0);
    } else {
      // reasonable COGS (cost of goods sold) estimator, e.g. 45% standard retail COGS
      cost = Math.round(rawRevenue * 0.45);
    }

    const profit = revenue - cost;
    const salesRep = repIdx !== -1 && row[repIdx] ? row[repIdx].trim() : "Admin System";

    records.push({
      id: `IMP-${1000 + i}`,
      date: parsedDate,
      product,
      category,
      region,
      country,
      state,
      channel,
      quantity,
      unitPrice,
      discount,
      cost,
      revenue,
      profit,
      salesRep,
      targetAchievement: Math.random() * (1.25 - 0.75) + 0.75
    });
  }

  return records;
}

// Split row considering optional quotes
function parseCSVRow(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"' || char === "'") {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function validateAndFormatDate(raw: string): string {
  if (!raw) return new Date().toISOString().split("T")[0];
  
  // Clean date structure
  const sanitized = raw.replace(/["']/g, "").trim();
  const dateObj = new Date(sanitized);
  
  if (isNaN(dateObj.getTime())) {
    // fallback if date parsing fails, extract numbers or return default
    const match = sanitized.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (match) {
      return `${match[1]}-${match[2].padStart(2, "0")}-${match[3].padStart(2, "0")}`;
    }
    return new Date().toISOString().split("T")[0];
  }
  
  return dateObj.toISOString().split("T")[0];
}

export function convertSalesToCSV(records: SalesRecord[]): string {
  const headers = ["ID", "Date", "Product", "Category", "Region", "Channel", "Quantity", "UnitPrice", "Discount", "Revenue", "Cost", "Profit", "SalesRep"];
  const rows = records.map(r => [
    r.id,
    r.date,
    `"${r.product.replace(/"/g, '""')}"`,
    `"${r.category.replace(/"/g, '""')}"`,
    `"${r.region.replace(/"/g, '""')}"`,
    `"${r.channel.replace(/"/g, '""')}"`,
    r.quantity,
    r.unitPrice,
    r.discount,
    r.revenue,
    r.cost,
    r.profit,
    `"${(r.salesRep || "").replace(/"/g, '""')}"`
  ]);
  
  return [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
}
