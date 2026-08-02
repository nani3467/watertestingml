import os
import re
import json
import random
import pandas as pd

def parse_raw_dataset(raw_path):
    with open(raw_path, 'r', encoding='utf-8') as f:
        text = f.read()

    blocks = text.split("------------------------------------------------")
    villages = []

    for block in blocks:
        lines = block.strip().split('\n')
        record = {}
        for line in lines:
            if ':' in line:
                key, val = line.split(':', 1)
                key = key.strip()
                val = val.strip()
                if key and val and val != 'None':
                    record[key] = val
        if 'Village Name' in record:
            try:
                bacteria_str = record.get('Bacteria', 'Absent')
                bacteria_val = 1 if bacteria_str.lower() == 'present' else 0

                v = {
                    "District": record.get('District', 'Tirupati').strip(),
                    "Mandal": record.get('Mandal', 'Renigunta').strip(),
                    "Village": record.get('Village Name', '').strip(),
                    "pH": float(record.get('pH', 7.0)),
                    "TDS": float(record.get('TDS', 300)),
                    "Turbidity": float(record.get('Turbidity', 1.0)),
                    "Fluoride": float(record.get('Fluoride', 0.6)),
                    "Nitrate": float(record.get('Nitrate', 15.0)),
                    "Iron": float(record.get('Iron', 0.1)),
                    "Hardness": float(record.get('Hardness', 150)),
                    "Chloride": float(record.get('Chloride', 100)),
                    "Bacteria": bacteria_val,
                    "Water Quality Status": record.get('Water Quality Status', 'Safe').strip()
                }
                villages.append(v)
            except Exception as e:
                print(f"Error parsing record {record}: {e}")

    return villages

DISTRICT_COORDS = {
    "Tirupati": {"lat": 13.6288, "lng": 79.4192},
    "Chittoor": {"lat": 13.2172, "lng": 79.1003},
    "Visakhapatnam": {"lat": 17.6868, "lng": 83.2185},
    "Guntur": {"lat": 16.3067, "lng": 80.4365},
    "Kurnool": {"lat": 15.8281, "lng": 78.0373},
    "Krishna": {"lat": 16.1809, "lng": 81.1303},
    "Anantapur": {"lat": 14.6819, "lng": 77.6006}
}

ADDITIONAL_VILLAGES = [
    {"District": "Tirupati", "Mandal": "Renigunta", "Village": "Chandragiri Border", "pH": 8.4, "TDS": 480, "Turbidity": 4.2, "Fluoride": 1.3, "Nitrate": 38.0, "Iron": 0.25, "Hardness": 280, "Chloride": 210, "Bacteria": 0, "Water Quality Status": "Safe"},
    {"District": "Tirupati", "Mandal": "Renigunta", "Village": "Gajulamandyam North", "pH": 8.6, "TDS": 520, "Turbidity": 5.2, "Fluoride": 1.55, "Nitrate": 46.0, "Iron": 0.32, "Hardness": 310, "Chloride": 260, "Bacteria": 0, "Water Quality Status": "Unsafe"},
    {"District": "Tirupati", "Mandal": "Srikalahasti", "Village": "Kalahasti East", "pH": 7.9, "TDS": 440, "Turbidity": 3.8, "Fluoride": 1.2, "Nitrate": 32.0, "Iron": 0.22, "Hardness": 260, "Chloride": 180, "Bacteria": 0, "Water Quality Status": "Safe"},
    {"District": "Tirupati", "Mandal": "Venkatagiri", "Village": "Venkatagiri Fort", "pH": 6.4, "TDS": 510, "Turbidity": 4.8, "Fluoride": 1.4, "Nitrate": 41.0, "Iron": 0.28, "Hardness": 290, "Chloride": 240, "Bacteria": 0, "Water Quality Status": "Unsafe"},
    {"District": "Chittoor", "Mandal": "Chittoor Rural", "Village": "Gudipala", "pH": 7.4, "TDS": 280, "Turbidity": 1.2, "Fluoride": 0.5, "Nitrate": 18.0, "Iron": 0.1, "Hardness": 160, "Chloride": 110, "Bacteria": 0, "Water Quality Status": "Safe"},
    {"District": "Chittoor", "Mandal": "Chittoor Rural", "Village": "Bangarupalem", "pH": 5.8, "TDS": 890, "Turbidity": 6.8, "Fluoride": 1.8, "Nitrate": 55.0, "Iron": 0.8, "Hardness": 420, "Chloride": 390, "Bacteria": 1, "Water Quality Status": "Unsafe"}
]

def compute_village_metrics(v):
    ph = v["pH"]
    tds = v["TDS"]
    turb = v["Turbidity"]
    fl = v["Fluoride"]
    nit = v["Nitrate"]
    iron = v["Iron"]
    hard = v["Hardness"]
    chlo = v["Chloride"]
    bact = v["Bacteria"]

    # Continuous penalty math for precise distinct percentage per village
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
    water_quality_score = round(max(4.0, min(97.8, base_score)), 1)

    if bact == 1:
        safe_prob = round(max(3.0, min(19.5, base_score * 0.25)), 1)
    else:
        safe_prob = round(max(15.0, min(97.5, base_score)), 1)

    unsafe_prob = round(100.0 - safe_prob, 1)
    is_safe = (safe_prob >= 50.0) and (bact == 0)

    reasons = []
    if 6.5 <= ph <= 8.5: reasons.append("• pH is within WHO limits.")
    else: reasons.append(f"• pH level is {ph}, outside optimal range.")

    if tds <= 500: reasons.append(f"• TDS is acceptable ({tds} mg/L).")
    else: reasons.append(f"• TDS is high ({tds} mg/L).")

    if fl <= 1.5: reasons.append(f"• Fluoride is within safe limits ({fl} mg/L).")
    else: reasons.append(f"• Fluoride is high ({fl} mg/L).")

    if nit <= 45: reasons.append("• Nitrate level is safe.")
    else: reasons.append(f"• Nitrate is elevated ({nit} mg/L).")

    if bact == 0: reasons.append("• No bacterial contamination detected.")
    else: reasons.append("• CRITICAL: Bacterial contamination detected!")

    recommendation = "Suitable for drinking. Regular testing every 6 months is recommended." if is_safe else \
                     ("Bacterial contamination present! Boiling/chlorination required." if bact == 1 else "High mineral/contaminant levels. RO filtration required.")

    return {
        "safeProbability": safe_prob,
        "unsafeProbability": unsafe_prob,
        "waterQualityScore": water_quality_score,
        "safetyScore": water_quality_score,
        "confidence": safe_prob,
        "drinkable": "Drinkable" if is_safe else "Not Drinkable",
        "WaterQualityStatus": "Safe" if is_safe else "Unsafe",
        "reasons": reasons,
        "recommendation": recommendation,
        "aiInsights": " ".join(reasons) + " " + recommendation
    }

def add_coordinates_and_id(data):
    seen = set()
    cleaned = []
    
    for idx, item in enumerate(data):
        key = (item["District"].lower(), item["Mandal"].lower(), item["Village"].lower())
        if key in seen:
            continue
        seen.add(key)
        
        d = item["District"]
        base_coord = DISTRICT_COORDS.get(d, {"lat": 13.6288, "lng": 79.4192})
        random.seed(hash(item["Village"]))
        lat = round(base_coord["lat"] + random.uniform(-0.15, 0.15), 5)
        lng = round(base_coord["lng"] + random.uniform(-0.15, 0.15), 5)
        
        metrics = compute_village_metrics(item)
        item.update(metrics)

        item["_id"] = f"vil_{idx + 1:04d}"
        item["latitude"] = lat
        item["longitude"] = lng
        item["createdAt"] = "2026-07-24T12:00:00.000Z"
        item["updatedAt"] = "2026-07-24T12:00:00.000Z"
        cleaned.append(item)
        
    return cleaned

def main():
    raw_path = os.path.join(os.path.dirname(__file__), 'dataset_raw.txt')
    parsed = parse_raw_dataset(raw_path)
    combined = parsed + ADDITIONAL_VILLAGES
    final_data = add_coordinates_and_id(combined)
    
    print(f"Parsed {len(parsed)} villages from dataset_raw.txt, total: {len(final_data)}")

    df = pd.DataFrame(final_data)
    
    csv_path = os.path.join(os.path.dirname(__file__), 'water_quality_dataset.csv')
    df.to_csv(csv_path, index=False)

    excel_path = os.path.join(os.path.dirname(__file__), 'water_quality_dataset.xlsx')
    df.to_excel(excel_path, index=False)

    backend_data_dir = os.path.join(os.path.dirname(__file__), '..', 'backend', 'data')
    os.makedirs(backend_data_dir, exist_ok=True)
    json_path = os.path.join(backend_data_dir, 'villages.json')
    with open(json_path, 'w', encoding='utf-8') as f:
        json.dump(final_data, f, indent=2)
    print(f"Saved unique continuous percentage metrics for all {len(final_data)} villages!")

if __name__ == '__main__':
    main()
