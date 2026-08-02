import sys
import os
import json
import numpy as np
import pandas as pd
import joblib
import warnings
warnings.filterwarnings("ignore")

FEATURE_COLS = ['pH', 'TDS', 'Turbidity', 'Fluoride', 'Nitrate', 'Iron', 'Hardness', 'Chloride', 'Bacteria']

PARAM_LIMITS = {
    'pH': {'min': 6.5, 'max': 8.5, 'unit': ''},
    'TDS': {'min': 0, 'max': 500.0, 'unit': 'mg/L'},
    'Turbidity': {'min': 0, 'max': 5.0, 'unit': 'NTU'},
    'Fluoride': {'min': 0, 'max': 1.5, 'unit': 'mg/L'},
    'Nitrate': {'min': 0, 'max': 45.0, 'unit': 'mg/L'},
    'Iron': {'min': 0, 'max': 0.3, 'unit': 'mg/L'},
    'Hardness': {'min': 0, 'max': 300.0, 'unit': 'mg/L'},
    'Chloride': {'min': 0, 'max': 250.0, 'unit': 'mg/L'},
    'Bacteria': {'min': 0, 'max': 0, 'unit': 'Presence'}
}

def analyze_parameters_detailed(params):
    safe_list = []
    risk_list = []
    reasons = []
    analysis_dict = {}

    # 1. pH
    ph = float(params.get('pH', 7.0))
    if 6.5 <= ph <= 8.5:
        safe_list.append({'parameter': 'pH', 'value': ph, 'limit': '6.5 - 8.5', 'status': 'Normal'})
        reasons.append("• pH is within WHO optimal drinking limits (6.5–8.5).")
        analysis_dict['pH'] = {'status': 'Normal', 'symbol': '✔', 'label': f'pH: Normal ({ph})', 'isSafe': True}
    else:
        lbl = 'Acidic' if ph < 6.5 else 'Alkaline'
        risk_list.append({'parameter': 'pH', 'value': ph, 'limit': '6.5 - 8.5', 'status': f'Elevated ({lbl})'})
        reasons.append(f"• pH level is {ph} ({lbl}), outside the neutral drinking range.")
        analysis_dict['pH'] = {'status': f'Unsafe ({lbl})', 'symbol': '⚠', 'label': f'pH: {lbl} ({ph})', 'isSafe': False}

    # 2. TDS
    tds = float(params.get('TDS', 300))
    if tds <= 300:
        safe_list.append({'parameter': 'TDS', 'value': tds, 'limit': '≤ 500 mg/L', 'status': 'Good'})
        reasons.append("• TDS is good (below 300 mg/L).")
        analysis_dict['TDS'] = {'status': 'Good', 'symbol': '✔', 'label': f'TDS: Good ({tds} mg/L)', 'isSafe': True}
    elif tds <= 500:
        safe_list.append({'parameter': 'TDS', 'value': tds, 'limit': '≤ 500 mg/L', 'status': 'Acceptable'})
        reasons.append("• TDS is acceptable (300–500 mg/L).")
        analysis_dict['TDS'] = {'status': 'Acceptable', 'symbol': '✔', 'label': f'TDS: Acceptable ({tds} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'TDS', 'value': tds, 'limit': '≤ 500 mg/L', 'status': 'Elevated'})
        reasons.append(f"• TDS is high ({tds} mg/L), exceeding 500 mg/L threshold.")
        analysis_dict['TDS'] = {'status': 'High', 'symbol': '⚠', 'label': f'TDS: High ({tds} mg/L)', 'isSafe': False}

    # 3. Turbidity
    turb = float(params.get('Turbidity', 1.0))
    if turb <= 1.0:
        safe_list.append({'parameter': 'Turbidity', 'value': turb, 'limit': '≤ 5.0 NTU', 'status': 'Clear'})
        reasons.append("• Turbidity is low and water is clear.")
        analysis_dict['Turbidity'] = {'status': 'Clear', 'symbol': '✔', 'label': f'Turbidity: Clear ({turb} NTU)', 'isSafe': True}
    elif turb <= 5.0:
        safe_list.append({'parameter': 'Turbidity', 'value': turb, 'limit': '≤ 5.0 NTU', 'status': 'Acceptable'})
        reasons.append("• Turbidity is acceptable.")
        analysis_dict['Turbidity'] = {'status': 'Acceptable', 'symbol': '✔', 'label': f'Turbidity: Acceptable ({turb} NTU)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Turbidity', 'value': turb, 'limit': '≤ 5.0 NTU', 'status': 'High Cloudiness'})
        reasons.append(f"• Turbidity is high ({turb} NTU), indicating cloudiness/suspended solids.")
        analysis_dict['Turbidity'] = {'status': 'High', 'symbol': '⚠', 'label': f'Turbidity: High ({turb} NTU)', 'isSafe': False}

    # 4. Fluoride
    fl = float(params.get('Fluoride', 0.6))
    if fl <= 1.0:
        safe_list.append({'parameter': 'Fluoride', 'value': fl, 'limit': '≤ 1.5 mg/L', 'status': 'Safe'})
        reasons.append("• Fluoride level is safe.")
        analysis_dict['Fluoride'] = {'status': 'Safe', 'symbol': '✔', 'label': f'Fluoride: Safe ({fl} mg/L)', 'isSafe': True}
    elif fl <= 1.5:
        safe_list.append({'parameter': 'Fluoride', 'value': fl, 'limit': '≤ 1.5 mg/L', 'status': 'Slightly Elevated'})
        reasons.append("• Fluoride is slightly elevated but within permissible 1.5 mg/L limit.")
        analysis_dict['Fluoride'] = {'status': 'Moderate', 'symbol': '✔', 'label': f'Fluoride: Moderate ({fl} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Fluoride', 'value': fl, 'limit': '≤ 1.5 mg/L', 'status': 'High (Fluorosis Risk)'})
        reasons.append(f"• Fluoride is high ({fl} mg/L), exceeding 1.5 mg/L limit.")
        analysis_dict['Fluoride'] = {'status': 'High', 'symbol': '⚠', 'label': f'Fluoride: High ({fl} mg/L)', 'isSafe': False}

    # 5. Nitrate
    nit = float(params.get('Nitrate', 15.0))
    if nit <= 25.0:
        safe_list.append({'parameter': 'Nitrate', 'value': nit, 'limit': '≤ 45 mg/L', 'status': 'Safe'})
        reasons.append("• Nitrate level is safe.")
        analysis_dict['Nitrate'] = {'status': 'Safe', 'symbol': '✔', 'label': f'Nitrate: Safe ({nit} mg/L)', 'isSafe': True}
    elif nit <= 45.0:
        safe_list.append({'parameter': 'Nitrate', 'value': nit, 'limit': '≤ 45 mg/L', 'status': 'Moderate'})
        reasons.append("• Nitrate is moderate but within safe 45 mg/L limit.")
        analysis_dict['Nitrate'] = {'status': 'Moderate', 'symbol': '✔', 'label': f'Nitrate: Moderate ({nit} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Nitrate', 'value': nit, 'limit': '≤ 45 mg/L', 'status': 'High Risk'})
        reasons.append(f"• Nitrate is high ({nit} mg/L), exceeding 45 mg/L limit.")
        analysis_dict['Nitrate'] = {'status': 'High', 'symbol': '⚠', 'label': f'Nitrate: High ({nit} mg/L)', 'isSafe': False}

    # 6. Iron
    iron = float(params.get('Iron', 0.1))
    if iron <= 0.1:
        safe_list.append({'parameter': 'Iron', 'value': iron, 'limit': '≤ 0.3 mg/L', 'status': 'Good'})
        reasons.append("• Iron level is good.")
        analysis_dict['Iron'] = {'status': 'Good', 'symbol': '✔', 'label': f'Iron: Good ({iron} mg/L)', 'isSafe': True}
    elif iron <= 0.3:
        safe_list.append({'parameter': 'Iron', 'value': iron, 'limit': '≤ 0.3 mg/L', 'status': 'Acceptable'})
        reasons.append("• Iron is acceptable.")
        analysis_dict['Iron'] = {'status': 'Acceptable', 'symbol': '✔', 'label': f'Iron: Acceptable ({iron} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Iron', 'value': iron, 'limit': '≤ 0.3 mg/L', 'status': 'High'})
        reasons.append(f"• Iron is high ({iron} mg/L), exceeding 0.3 mg/L threshold.")
        analysis_dict['Iron'] = {'status': 'High', 'symbol': '⚠', 'label': f'Iron: High ({iron} mg/L)', 'isSafe': False}

    # 7. Hardness
    hard = float(params.get('Hardness', 150))
    if hard <= 200:
        safe_list.append({'parameter': 'Hardness', 'value': hard, 'limit': '≤ 300 mg/L', 'status': 'Good'})
        reasons.append("• Hardness is good.")
        analysis_dict['Hardness'] = {'status': 'Good', 'symbol': '✔', 'label': f'Hardness: Good ({hard} mg/L)', 'isSafe': True}
    elif hard <= 300:
        safe_list.append({'parameter': 'Hardness', 'value': hard, 'limit': '≤ 300 mg/L', 'status': 'Acceptable'})
        reasons.append("• Hardness is acceptable.")
        analysis_dict['Hardness'] = {'status': 'Acceptable', 'symbol': '✔', 'label': f'Hardness: Acceptable ({hard} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Hardness', 'value': hard, 'limit': '≤ 300 mg/L', 'status': 'Hard Water'})
        reasons.append(f"• Hardness is elevated ({hard} mg/L).")
        analysis_dict['Hardness'] = {'status': 'High', 'symbol': '⚠', 'label': f'Hardness: High ({hard} mg/L)', 'isSafe': False}

    # 8. Chloride
    chlo = float(params.get('Chloride', 100))
    if chlo <= 150:
        safe_list.append({'parameter': 'Chloride', 'value': chlo, 'limit': '≤ 250 mg/L', 'status': 'Safe'})
        reasons.append("• Chloride level is safe.")
        analysis_dict['Chloride'] = {'status': 'Safe', 'symbol': '✔', 'label': f'Chloride: Safe ({chlo} mg/L)', 'isSafe': True}
    elif chlo <= 250:
        safe_list.append({'parameter': 'Chloride', 'value': chlo, 'limit': '≤ 250 mg/L', 'status': 'Acceptable'})
        reasons.append("• Chloride is acceptable.")
        analysis_dict['Chloride'] = {'status': 'Acceptable', 'symbol': '✔', 'label': f'Chloride: Acceptable ({chlo} mg/L)', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Chloride', 'value': chlo, 'limit': '≤ 250 mg/L', 'status': 'High Salinity'})
        reasons.append(f"• Chloride is high ({chlo} mg/L).")
        analysis_dict['Chloride'] = {'status': 'High', 'symbol': '⚠', 'label': f'Chloride: High ({chlo} mg/L)', 'isSafe': False}

    # 9. Bacteria
    bact = 1 if (params.get('Bacteria') == 1 or str(params.get('Bacteria')).lower() == 'present') else 0
    if bact == 0:
        safe_list.append({'parameter': 'Bacteria', 'value': 'Absent', 'limit': 'Absent', 'status': 'Safe'})
        reasons.append("• No bacterial contamination detected.")
        analysis_dict['Bacteria'] = {'status': 'Absent', 'symbol': '✔', 'label': 'Bacteria: Absent', 'isSafe': True}
    else:
        risk_list.append({'parameter': 'Bacteria', 'value': 'Present', 'limit': 'Absent', 'status': 'Critical Hazard'})
        reasons.append("• CRITICAL: Coliform bacterial contamination detected!")
        analysis_dict['Bacteria'] = {'status': 'Critical Hazard', 'symbol': '⚠', 'label': 'Bacteria: Present (Hazard)', 'isSafe': False}

    return safe_list, risk_list, reasons, analysis_dict

def predict_sample(params):
    ml_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(ml_dir, 'water_model.joblib')

    ph = float(params.get('pH', 7.0))
    tds = float(params.get('TDS', 300))
    turb = float(params.get('Turbidity', 1.0))
    fl = float(params.get('Fluoride', 0.6))
    nit = float(params.get('Nitrate', 15.0))
    iron = float(params.get('Iron', 0.1))
    hard = float(params.get('Hardness', 150))
    chlo = float(params.get('Chloride', 100))
    bact = 1 if (params.get('Bacteria') == 1 or str(params.get('Bacteria')).lower() == 'present') else 0

    # 1. Continuous Penalty Math for exact unique percentage per sample
    ph_penalty = (abs(ph - 7.3) / 1.2) * 5.0 if (6.5 <= ph <= 8.5) else (abs(ph - 7.5) * 18.0)
    tds_penalty = (tds / 500.0) * 12.0 if tds <= 500 else (12.0 + ((tds - 500) / 400.0) * 25.0)
    turb_penalty = (turb / 5.0) * 8.0 if turb <= 5.0 else (8.0 + ((turb - 5.0) / 4.0) * 20.0)
    fl_penalty = (abs(fl - 0.7) / 0.8) * 6.0 if fl <= 1.5 else (6.0 + ((fl - 1.5) / 1.0) * 32.0)
    nit_penalty = (nit / 45.0) * 10.0 if nit <= 45 else (10.0 + ((nit - 45) / 45.0) * 25.0)
    iron_penalty = (iron / 0.3) * 8.0 if iron <= 0.3 else (8.0 + ((iron - 0.3) / 0.3) * 25.0)
    hard_penalty = (hard / 300.0) * 8.0 if hard <= 300 else (8.0 + ((hard - 300) / 300.0) * 18.0)
    chlo_penalty = (chlo / 250.0) * 8.0 if chlo <= 250 else (8.0 + ((chlo - 250) / 250.0) * 18.0)
    bact_penalty = 42.0 if bact == 1 else 0.0

    total_penalty = ph_penalty + tds_penalty + turb_penalty + fl_penalty + nit_penalty + iron_penalty + hard_penalty + chlo_penalty + bact_penalty
    base_score = 100.0 - total_penalty

    # ML Model predict_proba blending
    rf_safe_prob = base_score
    if os.path.exists(model_path):
        try:
            bundle = joblib.load(model_path)
            rf_model = bundle['rf_model']
            imputer = bundle.get('imputer')
            scaler = bundle.get('scaler')

            df_input = pd.DataFrame([[ph, tds, turb, fl, nit, iron, hard, chlo, bact]], columns=FEATURE_COLS)
            if imputer: df_input = imputer.transform(df_input)
            if scaler: df_input = scaler.transform(df_input)

            probs = rf_model.predict_proba(df_input)[0]
            classes = list(rf_model.classes_)
            safe_idx = classes.index(1) if 1 in classes else 0
            p_safe = float(probs[safe_idx])
            rf_safe_prob = (0.5 * p_safe * 100.0) + (0.5 * base_score)
        except Exception:
            rf_safe_prob = base_score

    water_quality_score = round(max(4.0, min(97.8, base_score)), 1)

    if bact == 1:
        safe_prob = round(max(2.0, min(19.5, rf_safe_prob * 0.25)), 1)
    else:
        safe_prob = round(max(12.0, min(97.5, rf_safe_prob)), 1)

    unsafe_prob = round(100.0 - safe_prob, 1)
    is_safe = (safe_prob >= 50.0) and (bact == 0)

    safe_list, risk_list, reasons, analysis_dict = analyze_parameters_detailed(params)

    recommendation = "Suitable for drinking. Regular testing every 6 months is recommended." if is_safe else \
                     ("Bacterial contamination present! Boiling/chlorination required." if bact == 1 else "High mineral/contaminant levels. RO filtration required.")

    result = {
        "prediction": "Safe for Drinking" if is_safe else "Not Drinkable",
        "status": "Safe" if is_safe else "Unsafe",
        "drinkable": "Drinkable" if is_safe else "Not Drinkable",
        "waterQualityScore": water_quality_score,
        "safetyScore": water_quality_score,
        "safeProbability": safe_prob,
        "unsafeProbability": unsafe_prob,
        "confidence": safe_prob,
        "reasons": reasons,
        "recommendation": recommendation,
        "parameterAnalysis": analysis_dict,
        "safeParameters": safe_list,
        "riskParameters": risk_list,
        "aiInsights": " ".join(reasons) + " " + recommendation
    }

    return result

if __name__ == '__main__':
    if len(sys.argv) > 1:
        raw_input = sys.argv[1]
    else:
        raw_input = sys.stdin.read()

    try:
        data = json.loads(raw_input)
    except Exception as e:
        data = {
            "pH": 7.3, "TDS": 300, "Turbidity": 1.2, "Fluoride": 0.6,
            "Nitrate": 15, "Iron": 0.1, "Hardness": 150, "Chloride": 100, "Bacteria": "Absent"
        }

    output = predict_sample(data)
    print(json.dumps(output))
