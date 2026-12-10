/**
 * @what HTTP client that queries the Python ML service (/predict/grievance) for category and priority.
 * @why  Auto-classifies citizen complaint text into departments and urgency levels without breaking if ML is offline.
 * @how  Posts title and description via fetch with a 2-second timeout and returns null gracefully on error.
 */
const ML_API_URL = process.env.ML_API_URL || "http://127.0.0.1:5002";

/**
 * Call the Python ML API to classify grievance category and priority.
 * Returns null gracefully if the ML service is offline or times out.
 */
async function predictGrievance(title, description) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);

    const response = await fetch(`${ML_API_URL}/predict/grievance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({ title, description })
    });

    clearTimeout(timer);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

module.exports = { predictGrievance };
