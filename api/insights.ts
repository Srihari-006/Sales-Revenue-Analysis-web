import type { VercelRequest, VercelResponse } from "@vercel/node";
import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not set.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { metricsSummary, customQuestion, focusArea } = req.body;

    if (!metricsSummary) {
      return res.status(400).json({ error: "Missing metricsSummary in request body" });
    }

    const ai = getAiClient();

    const dateContext = `Date Range: ${metricsSummary.startDate || "All"} to ${metricsSummary.endDate || "All"}.`;
    const kpiContext = `KPI Metrics Summary:
- Total Sales Transacted: ${metricsSummary.totalTransactions}
- Total Gross Revenue: $${metricsSummary.totalRevenue.toLocaleString()}
- Total Units Sold: ${metricsSummary.totalUnits.toLocaleString()}
- Average Order Value (AOV): $${metricsSummary.avgOrderValue.toFixed(2)}
- Average Discount Applied: ${(metricsSummary.avgDiscount * 100).toFixed(1)}%
- Total Cost of Goods Sold (COGS): $${metricsSummary.totalCost.toLocaleString()}
- Net Profit: $${metricsSummary.totalProfit.toLocaleString()}
- Gross Profit Margin: ${metricsSummary.profitMargin.toFixed(1)}%
`;

    const categoryContext = `Category Breakdown (Revenue & Units Sold):
${(metricsSummary.categoryBreakdown || []).map((c: any) => `  * ${c.category}: Revenue $${c.revenue.toLocaleString()} (${c.percentage.toFixed(1)}%), Units: ${c.quantity}`).join("\n")}
`;

    const productContext = `Top Products Performance List:
${(metricsSummary.topProducts || []).map((p: any) => `  * ${p.product}: Quantity ${p.quantity}, Revenue $${p.revenue.toLocaleString()}, Profit $${p.profit.toLocaleString()}`).join("\n")}
`;

    const channelsContext = `Sales Distribution Channels & Regional Performance:
- Channels: ${(metricsSummary.channelsBreakdown || []).map((c: any) => `${c.channel} ($${c.revenue.toLocaleString()})`).join(", ")}
- Regions: ${(metricsSummary.regionsBreakdown || []).map((r: any) => `${r.region} ($${r.revenue.toLocaleString()})`).join(", ")}
- Top Sales Reps: ${(metricsSummary.repsBreakdown || []).map((e: any) => `${e.rep} ($${e.revenue.toLocaleString()})`).join(", ")}
`;

    const systemPrompt = `You are an elite Chief Financial Officer (CFO) & Business Intelligence (BI) Analyst consultant.
Your objective is to provide pristine, data-backed operational insights based on the supplied sales performance dashboard summary.

Format your responses in clean, markdown structure.
When writing recommendations or analysis:
1. Always base statements directly on the provided numbers. Mention exact numbers ($ values, percentages) to establish authority.
2. Structure your response with elegant headers:
   - **Executive Sales Summary** (a concise overview of current commercial performance)
   - **Performance Drivers & Anomaly Audits** (highlight categories, products, or channels leading growth or lagging behind)
   - **Strategic Tactical Recommendations** (3-4 highly specific, actionable strategies for improvement)
3. Keep the tone sophisticated, direct, business-oriented, and objective. Avoid generic business waffle or introductory fluff.
4. If a custom user query is supplied, prioritize addressing it directly while using the KPIs for empirical backing.
`;

    let queryMessage = "";
    if (customQuestion && customQuestion.trim().length > 0) {
      queryMessage = `A business stakeholder is reviewing this dashboard and has asked you this specific question: "${customQuestion}". 
Please analyze the data and answer this question directly, incorporating empirical details from the performance context above. Let your entire response focus heavily on satisfying this specific business concern: "${customQuestion}".`;
    } else {
      queryMessage = `Please perform a comprehensive fiscal and product portfolio analysis from the data. 
Identify the top growth drivers, margins of concern, and recommend concrete pricing, marketing, or cost strategies. Focus areas requested by user: ${focusArea || "Overall Portfolio"}.`;
    }

    const contents = `--- CURRENT PERFORMANCE PORTFOLIO DATA ---
${dateContext}
${kpiContext}
${categoryContext}
${productContext}
${channelsContext}

--- OBJECTIVE / REQUEST ---
${queryMessage}
`;

    let response;
    const modelsToTry = [
      "gemini-3.5-flash",
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-3.1-flash-lite",
      "gemini-2.5-pro",
      "gemini-pro-latest",
    ];
    let lastError = null;

    for (const modelName of modelsToTry) {
      try {
        console.log(`Attempting insight generation with model: ${modelName}`);
        response = await ai.models.generateContent({
          model: modelName,
          contents,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.7,
          },
        });
        break;
      } catch (err: any) {
        console.warn(`Model ${modelName} failed:`, err.message || err);
        lastError = err;
      }
    }

    if (!response) {
      throw lastError || new Error("All models in the fallback chain were unavailable.");
    }

    const responseText = response.text || "No response text generated by the analysis engine.";

    return res.json({
      success: true,
      summary: responseText,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Analytical Engine Error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Internal server error occurred while invoking corporate analyzer.",
    });
  }
}
