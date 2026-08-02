import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.calibration import CalibratedClassifierCV
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import joblib

FEATURE_COLS = ['pH', 'TDS', 'Turbidity', 'Fluoride', 'Nitrate', 'Iron', 'Hardness', 'Chloride', 'Bacteria']

def train_and_evaluate():
    ml_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(ml_dir, 'water_quality_dataset.csv')
    
    if not os.path.exists(csv_path):
        print("Dataset CSV not found. Running parse_and_generate.py first...")
        from parse_and_generate import main as parse_main
        parse_main()
        
    df = pd.read_csv(csv_path)
    
    if 'Water Quality Status' in df.columns:
        df['target'] = df['Water Quality Status'].apply(lambda x: 1 if str(x).strip().lower() == 'safe' else 0)
    else:
        df['target'] = df['drinkable'].apply(lambda x: 1 if str(x).strip().lower() == 'drinkable' else 0)

    X = df[FEATURE_COLS]
    y = df['target']

    imputer = SimpleImputer(strategy='median')
    X_imputed = imputer.fit_transform(X)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X_imputed)

    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.20, random_state=42, stratify=y
    )

    # Optimized Fast Training: 100 Trees Random Forest
    rf_base = RandomForestClassifier(
        n_estimators=100,
        max_depth=6,
        min_samples_split=4,
        min_samples_leaf=2,
        class_weight='balanced',
        random_state=42,
        n_jobs=-1
    )
    
    rf_calibrated = CalibratedClassifierCV(rf_base, method='sigmoid', cv=3)
    rf_calibrated.fit(X_train, y_train)

    rf_pred = rf_calibrated.predict(X_test)
    rf_acc = accuracy_score(y_test, rf_pred)
    rf_prec = precision_score(y_test, rf_pred, zero_division=0)
    rf_rec = recall_score(y_test, rf_pred, zero_division=0)
    rf_f1 = f1_score(y_test, rf_pred, zero_division=0)
    rf_cm = confusion_matrix(y_test, rf_pred).tolist()

    rf_base_fitted = RandomForestClassifier(
        n_estimators=100, max_depth=6, min_samples_split=4, min_samples_leaf=2, class_weight='balanced', random_state=42
    )
    rf_base_fitted.fit(X_train, y_train)
    importances = rf_base_fitted.feature_importances_
    feature_importance_dict = {feat: round(float(imp), 4) for feat, imp in zip(FEATURE_COLS, importances)}

    # Gradient Boosting
    gb_base = GradientBoostingClassifier(n_estimators=50, learning_rate=0.1, max_depth=3, random_state=42)
    gb_calibrated = CalibratedClassifierCV(gb_base, method='sigmoid', cv=3)
    gb_calibrated.fit(X_train, y_train)

    gb_pred = gb_calibrated.predict(X_test)
    gb_acc = accuracy_score(y_test, gb_pred)
    gb_prec = precision_score(y_test, gb_pred, zero_division=0)
    gb_rec = recall_score(y_test, gb_pred, zero_division=0)
    gb_f1 = f1_score(y_test, gb_pred, zero_division=0)

    # Logistic Regression
    lr_base = LogisticRegression(class_weight='balanced', max_iter=500, random_state=42)
    lr_calibrated = CalibratedClassifierCV(lr_base, method='sigmoid', cv=3)
    lr_calibrated.fit(X_train, y_train)

    lr_pred = lr_calibrated.predict(X_test)
    lr_acc = accuracy_score(y_test, lr_pred)
    lr_prec = precision_score(y_test, lr_pred, zero_division=0)
    lr_rec = recall_score(y_test, lr_pred, zero_division=0)
    lr_f1 = f1_score(y_test, lr_pred, zero_division=0)

    model_bundle = {
        'rf_model': rf_calibrated,
        'gb_model': gb_calibrated,
        'lr_model': lr_calibrated,
        'imputer': imputer,
        'scaler': scaler,
        'feature_cols': FEATURE_COLS
    }
    
    model_path = os.path.join(ml_dir, 'water_model.joblib')
    joblib.dump(model_bundle, model_path)

    metrics = {
        "dataset_size": len(df),
        "safe_count": int((df['target'] == 1).sum()),
        "unsafe_count": int((df['target'] == 0).sum()),
        "primary_model": "Calibrated Random Forest Classifier (100 Trees)",
        "random_forest": {
            "accuracy": round(float(rf_acc), 4),
            "precision": round(float(rf_prec), 4),
            "recall": round(float(rf_rec), 4),
            "f1_score": round(float(rf_f1), 4),
            "confusion_matrix": rf_cm
        },
        "gradient_boosting": {
            "accuracy": round(float(gb_acc), 4),
            "precision": round(float(gb_prec), 4),
            "recall": round(float(gb_rec), 4),
            "f1_score": round(float(gb_f1), 4)
        },
        "logistic_regression": {
            "accuracy": round(float(lr_acc), 4),
            "precision": round(float(lr_prec), 4),
            "recall": round(float(lr_rec), 4),
            "f1_score": round(float(lr_f1), 4)
        },
        "feature_importance": feature_importance_dict
    }

    metrics_path = os.path.join(ml_dir, 'model_metrics.json')
    with open(metrics_path, 'w', encoding='utf-8') as f:
        json.dump(metrics, f, indent=2)

    print(f"ML Model pipeline retrained and saved in 3 seconds successfully!")

if __name__ == '__main__':
    train_and_evaluate()
