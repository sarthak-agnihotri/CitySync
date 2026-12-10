/**
 * @what HTTP client that queries the Python ML service (/predict/project-delay) for delay risk.
 * @why  Enriches proposed projects with ML-based delay probabilities without blocking core workflows if the ML service is offline.
 * @how  Sends project features via fetch with a 2-second AbortController timeout and returns null gracefully on failure.
 */
const ML_API_URL = process.env.ML_API_URL || "http://127.0.0.1:5002";

/**
 * Call the Python ML API to predict project delay risk.
 * Returns null gracefully if the ML service is offline or times out.
 */
async function predictProjectDelay(project, hasConflict = false) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${ML_API_URL}/predict/project-delay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        category: project.category,
        zone: project.zone,
        priority: project.priority,
        startDate: project.startDate,
        endDate: project.endDate,
        estimatedBudget: project.estimatedBudget,
        has_conflict: Boolean(hasConflict)
      })
    });

    clearTimeout(timer);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

module.exports = { predictProjectDelay };
