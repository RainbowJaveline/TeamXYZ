/**
 * OfferShield AI - Rule Engine Javascript Implementation
 * This logic runs in the n8n Code Node to scan offer text for fraud indicators
 * and calculate a base risk score before sending to Gemini API.
 */

function runRuleEngine(text) {
  if (!text) {
    return {
      ruleScore: 0,
      detectedIndicators: []
    };
  }

  const normalizedText = text.toLowerCase();
  const detectedIndicators = [];
  let ruleScore = 0;

  const rules = [
    { type: "phrase", pattern: "registration fee", weight: 25, label: "Registration fee requested" },
    { type: "phrase", pattern: "security deposit", weight: 25, label: "Security deposit requested" },
    { type: "phrase", pattern: "processing fee", weight: 25, label: "Processing fee requested" },
    { type: "phrase", pattern: "training fee", weight: 25, label: "Training fee requested" },
    { type: "phrase", pattern: "pay now", weight: 25, label: "Request for immediate payment" },
    { type: "phrase", pattern: "urgent", weight: 15, label: "High urgency wording" },
    { type: "phrase", pattern: "today only", weight: 15, label: "Limited time pressure" },
    { type: "phrase", pattern: "reply immediately", weight: 15, label: "Demand for immediate reply" },
    { type: "phrase", pattern: "without interview", weight: 15, label: "Offer letter without interview" },
    { type: "phrase", pattern: "selected directly", weight: 15, label: "Direct selection claim" },
    { type: "phrase", pattern: "direct selection", weight: 15, label: "Direct selection claim" },
    { type: "phrase", pattern: "upi", weight: 15, label: "UPI payment requested" },
    { type: "phrase", pattern: "gpay", weight: 15, label: "Google Pay payment requested" },
    { type: "phrase", pattern: "paytm", weight: 15, label: "Paytm payment requested" },
    { 
      type: "regex", 
      pattern: /[a-zA-Z0-9._%+-]+@(gmail|yahoo|hotmail|outlook)\.com/i, 
      weight: 20, 
      label: "Free email domain used for HR/business" 
    }
  ];

  for (const rule of rules) {
    let matched = false;
    if (rule.type === "phrase") {
      if (normalizedText.includes(rule.pattern)) {
        matched = true;
      }
    } else if (rule.type === "regex") {
      if (rule.pattern.test(normalizedText)) {
        matched = true;
      }
    }

    if (matched) {
      ruleScore += rule.weight;
      detectedIndicators.push(rule.label);
    }
  }

  // Cap ruleScore at 95 (Gemini can elevate to 100 or adjust down based on context)
  ruleScore = Math.min(ruleScore, 95);

  return {
    ruleScore,
    detectedIndicators
  };
}

// Node.js test wrapper
if (typeof require !== 'undefined' && require.main === module) {
  const fs = require('fs');
  const path = require('path');

  console.log("--- OfferShield AI Rule Engine Test Run ---\n");

  const mockDataDir = path.join(__dirname, 'mock-data');
  const files = ['safe_email.txt', 'fake_email.txt'];

  files.forEach(filename => {
    const filePath = path.join(mockDataDir, filename);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const result = runRuleEngine(content);
      console.log(`File: ${filename}`);
      console.log(`Calculated Score: ${result.ruleScore}`);
      console.log(`Detected Indicators: ${JSON.stringify(result.detectedIndicators, null, 2)}`);
      console.log("-".repeat(40));
    } else {
      console.log(`Error: Mock file ${filename} not found.`);
    }
  });
}

// Export for n8n format mapping
if (typeof module !== 'undefined') {
  module.exports = { runRuleEngine };
}
