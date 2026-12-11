"""Lightweight HTTP Prediction API for CitySync ML Models (Port 5002).

Uses Python's built-in ThreadingHTTPServer (no extra packages needed beyond
scikit-learn, pandas, and joblib).

Endpoints:
  GET  /health
  POST /predict/project-delay
  POST /predict/grievance
"""

from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
PORT = int(os.environ.get("ML_PORT", "5002"))

DELAY_MODEL = joblib.load(os.path.join(MODELS_DIR, "project_delay_rf.joblib"))
CATEGORY_MODEL = joblib.load(os.path.join(MODELS_DIR, "grievance_category_nlp.joblib"))
PRIORITY_MODEL = joblib.load(os.path.join(MODELS_DIR, "grievance_priority_nlp.joblib"))

CATEGORY_TO_DEPARTMENT = {
    "broken_road": "Public Works Department",
    "pothole": "Public Works Department",
    "water_leakage": "Water Supply & Sewerage Board",
    "sewage_overflow": "Water Supply & Sewerage Board",
    "street_light": "Electricity DISCOM",
    "garbage_dumping": "Solid Waste Management",
    "traffic_signal": "Traffic Police Division",
    "other": "Municipal Corporation",
}


def parse_project_features(payload: dict) -> pd.DataFrame:
    """Normalize Node.js Project fields or direct numeric fields into a DataFrame."""
    start_month = payload.get("start_month")
    duration_days = payload.get("duration_days")

    if (start_month is None or duration_days is None) and payload.get("startDate"):
        start_dt = datetime.fromisoformat(str(payload["startDate"]).replace("Z", "+00:00"))
        if start_month is None:
            start_month = start_dt.month
        if duration_days is None and payload.get("endDate"):
            end_dt = datetime.fromisoformat(str(payload["endDate"]).replace("Z", "+00:00"))
            duration_days = max(1, (end_dt - start_dt).days)

    start_month = int(start_month or 1)
    duration_days = int(duration_days or 30)
    is_monsoon = payload.get("is_monsoon")
    if is_monsoon is None:
        is_monsoon = 1 if start_month in (6, 7, 8, 9) else 0

    raw_budget = payload.get("estimated_budget")
    if raw_budget is None or raw_budget == "":
        raw_budget = payload.get("estimatedBudget")
    if raw_budget is None or raw_budget == "":
        raw_budget = 1000000

    return pd.DataFrame(
        [
            {
                "category": str(payload.get("category", "roadwork")),
                "zone": str(payload.get("zone", "Zone A - Central")),
                "priority": str(payload.get("priority", "medium")),
                "start_month": start_month,
                "duration_days": duration_days,
                "estimated_budget": float(raw_budget),
                "is_monsoon": int(is_monsoon),
                "has_conflict": int(bool(payload.get("has_conflict", False))),
            }
        ]
    )


class MLRequestHandler(BaseHTTPRequestHandler):
    def _send_json(self, status_code: int, data: dict) -> None:
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(200, {"status": "ok"})

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(
                200,
                {
                    "status": "ok",
                    "service": "CitySync ML Prediction API",
                    "port": PORT,
                    "modelsLoaded": [
                        "project_delay_rf",
                        "grievance_category_nlp",
                        "grievance_priority_nlp",
                    ],
                },
            )
            return
        self._send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:
        try:
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            payload = json.loads(raw)
        except Exception as exc:
            self._send_json(400, {"error": f"Invalid JSON body: {exc}"})
            return

        if self.path == "/predict/project-delay":
            try:
                features = parse_project_features(payload)
                prob = float(DELAY_MODEL.predict_proba(features)[0][1])
                risk_pct = round(prob * 100, 1)
                risk_level = "high" if prob >= 0.65 else ("medium" if prob >= 0.4 else "low")
                self._send_json(
                    200,
                    {
                        "delayed": prob >= 0.5,
                        "delayProbability": round(prob, 4),
                        "delayRiskPercent": risk_pct,
                        "riskLevel": risk_level,
                    },
                )
            except Exception as exc:
                self._send_json(400, {"error": f"Prediction failed: {exc}"})
            return

        if self.path == "/predict/grievance":
            text = str(
                payload.get("text")
                or f"{payload.get('title', '')}. {payload.get('description', '')}".strip()
            ).strip()
            if not text or text == ".":
                self._send_json(400, {"error": "Provide 'text' or 'title'/'description'"})
                return

            cat = str(CATEGORY_MODEL.predict([text])[0])
            cat_conf = float(max(CATEGORY_MODEL.predict_proba([text])[0]))
            pri = str(PRIORITY_MODEL.predict([text])[0])
            pri_conf = float(max(PRIORITY_MODEL.predict_proba([text])[0]))

            self._send_json(
                200,
                {
                    "category": cat,
                    "categoryConfidence": round(cat_conf, 4),
                    "recommendedDepartment": CATEGORY_TO_DEPARTMENT.get(
                        cat, "Municipal Corporation"
                    ),
                    "priority": pri,
                    "priorityConfidence": round(pri_conf, 4),
                },
            )
            return

        self._send_json(404, {"error": "Not found"})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), MLRequestHandler)
    print(f"CitySync ML API listening on http://127.0.0.1:{PORT}")
    server.serve_forever()
