exports.summaryPrompt = (text) =>
  `Summarize this legal text in simple English:\n${text}`;

exports.riskPrompt = (text) =>
  `Find risky clauses and classify severity (low, medium, high):\n${text}`;

exports.clausePrompt = (text) =>
  `Extract clauses: termination, payment, liability, penalty:\n${text}`;

exports.solutionPrompt = (text) =>
  `Analyze this legal document and suggest solutions for risky clauses:\n${text}`;