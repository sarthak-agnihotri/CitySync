"""Train and evaluate CitySync's two ML models on the synthetic datasets.

Outputs saved under ml/models/:
1. project_delay_rf.joblib         -> Random Forest (Project Delay Risk)
2. grievance_category_nlp.joblib   -> TF-IDF + Logistic Regression (Category)
3. grievance_priority_nlp.joblib   -> TF-IDF + Logistic Regression (Priority)
"""

import os
import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)


def train_project_delay_model() -> Pipeline:
    df = pd.read_csv(os.path.join(BASE_DIR, "projects_delay_dataset.csv"))

    cat_cols = ["category", "zone", "priority"]
    num_cols = [
        "start_month",
        "duration_days",
        "estimated_budget",
        "is_monsoon",
        "has_conflict",
    ]

    X = df[cat_cols + num_cols]
    y = df["delayed"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
            ("num", "passthrough", num_cols),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("prep", preprocessor),
            (
                "clf",
                RandomForestClassifier(
                    n_estimators=150,
                    max_depth=8,
                    class_weight="balanced",
                    random_state=42,
                ),
            ),
        ]
    )

    pipeline.fit(X_train, y_train)
    preds = pipeline.predict(X_test)
    acc = accuracy_score(y_test, preds)

    print("\n=== Model 1: Project Delay Risk (Random Forest) ===")
    print(f"Test Accuracy: {acc:.2%}")
    print(classification_report(y_test, preds, target_names=["On-Time (0)", "Delayed (1)"]))

    model_path = os.path.join(MODELS_DIR, "project_delay_rf.joblib")
    joblib.dump(pipeline, model_path)
    print(f"Saved -> {model_path}")
    return pipeline


def train_grievance_nlp_models() -> tuple[Pipeline, Pipeline]:
    df = pd.read_csv(os.path.join(BASE_DIR, "grievances_nlp_dataset.csv"))
    X = df["text"]

    # 1. Category Classifier
    y_cat = df["category"]
    X_tr_c, X_te_c, y_tr_c, y_te_c = train_test_split(
        X, y_cat, test_size=0.2, random_state=42, stratify=y_cat
    )
    cat_pipe = Pipeline(
        steps=[
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), stop_words="english")),
            ("clf", LogisticRegression(max_iter=1000, random_state=42)),
        ]
    )
    cat_pipe.fit(X_tr_c, y_tr_c)
    cat_preds = cat_pipe.predict(X_te_c)
    print("\n=== Model 2A: Grievance Category (TF-IDF + Logistic Regression) ===")
    print(f"Test Accuracy: {accuracy_score(y_te_c, cat_preds):.2%}")
    print(classification_report(y_te_c, cat_preds))

    cat_path = os.path.join(MODELS_DIR, "grievance_category_nlp.joblib")
    joblib.dump(cat_pipe, cat_path)
    print(f"Saved -> {cat_path}")

    # 2. Priority Classifier
    y_pri = df["priority"]
    X_tr_p, X_te_p, y_tr_p, y_te_p = train_test_split(
        X, y_pri, test_size=0.2, random_state=42, stratify=y_pri
    )
    pri_pipe = Pipeline(
        steps=[
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), stop_words="english")),
            (
                "clf",
                LogisticRegression(
                    max_iter=1000, class_weight="balanced", random_state=42
                ),
            ),
        ]
    )
    pri_pipe.fit(X_tr_p, y_tr_p)
    pri_preds = pri_pipe.predict(X_te_p)
    print("\n=== Model 2B: Grievance Priority (TF-IDF + Logistic Regression) ===")
    print(f"Test Accuracy: {accuracy_score(y_te_p, pri_preds):.2%}")
    print(classification_report(y_te_p, pri_preds))

    pri_path = os.path.join(MODELS_DIR, "grievance_priority_nlp.joblib")
    joblib.dump(pri_pipe, pri_path)
    print(f"Saved -> {pri_path}")

    return cat_pipe, pri_pipe


def run_sample_predictions(delay_model: Pipeline, cat_model: Pipeline, pri_model: Pipeline) -> None:
    print("\n=== Sample Inference Check ===")
    sample_project = pd.DataFrame(
        [
            {
                "category": "roadwork",
                "zone": "Zone A - Central",
                "priority": "medium",
                "start_month": 7,
                "duration_days": 75,
                "estimated_budget": 6_500_000,
                "is_monsoon": 1,
                "has_conflict": 1,
            }
        ]
    )
    delay_prob = delay_model.predict_proba(sample_project)[0][1]
    print(f"Sample Project Delay Risk: {delay_prob:.1%} (delayed={int(delay_prob >= 0.5)})")

    sample_text = ["Main drinking water pipeline burst near Sector 9 Market flooding the street"]
    pred_cat = cat_model.predict(sample_text)[0]
    pred_pri = pri_model.predict(sample_text)[0]
    print(f"Sample Grievance -> category={pred_cat}, priority={pred_pri}")


if __name__ == "__main__":
    delay_m = train_project_delay_model()
    cat_m, pri_m = train_grievance_nlp_models()
    run_sample_predictions(delay_m, cat_m, pri_m)
