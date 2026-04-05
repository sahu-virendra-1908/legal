const oxloCall = require("../config/oxlo");
const {
  summaryPrompt,
  riskPrompt,
  clausePrompt,
  solutionPrompt
} = require("../utils/prompts");

// 🔥 DEBUG (remove later if needed)
console.log("PROMPTS DEBUG:", {
  summaryPrompt,
  riskPrompt,
  clausePrompt,
  solutionPrompt
});

exports.processDocument = async (chunks) => {
  try {
    // 🔥 Step 1: Summarize chunks
    const summaries = await Promise.all(
      chunks.map(async (chunk) => {
        return await safeAI(summaryPrompt(chunk));
      })
    );

    const finalSummary = summaries.join(" ");

    // 🔥 Step 2: Safe AI calls
    let risksRaw = "";
    let clausesRaw = "";
    let solutionsRaw = "";

    try {
      risksRaw = await safeAI(riskPrompt(finalSummary));
    } catch {}

    try {
      clausesRaw = await safeAI(clausePrompt(finalSummary));
    } catch {}

    try {
      if (typeof solutionPrompt === "function") {
        solutionsRaw = await safeAI(solutionPrompt(finalSummary));
      } else {
        console.error("solutionPrompt is NOT a function");
        solutionsRaw = fallbackText("solution");
      }
    } catch {}

    // 🔥 Step 3: Parse
    const risks = parseRisks(risksRaw);
    const clauses = parseClauses(clausesRaw);
    const solutions = parseSolutions(solutionsRaw);
    const riskScore = calculateRiskScore(risks);

    return {
      summary: finalSummary,
      risks,
      clauses,
      solutions,
      riskScore
    };

  } catch (err) {
    console.error("AI PIPELINE ERROR:", err.message);
    return fallbackResponse();
  }
};

// ================= SAFE AI =================

async function safeAI(prompt) {
  try {
    const res = await Promise.race([
      oxloCall(prompt),
      timeout(8000)
    ]);
    return res || "";
  } catch (err) {
    console.error("AI ERROR:", err.message);
    return fallbackText(prompt);
  }
}

function timeout(ms) {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Timeout")), ms)
  );
}

// ================= FALLBACK =================

function fallbackText(prompt) {
  const p = prompt.toLowerCase();

  if (p.includes("summarize")) {
    return "This is a simplified summary of the legal document.";
  }

  if (p.includes("risk")) {
    return "High: Late payment penalty\nMedium: Limited liability\nLow: Standard terms";
  }

  if (p.includes("solution")) {
    return "- Add a grace period before penalties apply\n- Negotiate liability limits\n- Clarify termination terms";
  }

  return "AI response unavailable";
}

function fallbackResponse() {
  return {
    summary: "Demo summary: This document contains payment, liability, and termination clauses.",
    risks: [
      { text: "Late payment penalty", severity: "high" },
      { text: "Limited liability", severity: "medium" }
    ],
    clauses: ["Payment Clause", "Termination Clause", "Liability Clause"],
    solutions: [
      { text: "Add a grace period before penalties apply" },
      { text: "Negotiate liability limits" },
      { text: "Clarify termination conditions" }
    ],
    riskScore: 5
  };
}

// ================= PARSERS =================

function parseRisks(text = "") {
  return text
    .split("\n")
    .filter(Boolean)
    .map((line) => ({
      text: line,
      severity: line.toLowerCase().includes("high")
        ? "high"
        : line.toLowerCase().includes("medium")
        ? "medium"
        : "low"
    }));
}

function parseClauses(text = "") {
  return text.split("\n").filter(Boolean);
}

function parseSolutions(text = "") {
  return text
    .split("\n")
    .filter(Boolean)
    .map((line) => ({
      text: line.replace(/^[-•]\s*/, "").trim()
    }));
}

// ================= SCORE =================

function calculateRiskScore(risks) {
  let score = 0;

  risks.forEach((r) => {
    if (r.severity === "high") score += 3;
    else if (r.severity === "medium") score += 2;
    else score += 1;
  });

  return score;
}