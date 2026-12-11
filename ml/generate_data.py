"""Synthetic dataset generator for CitySync ML models.

Generates two CSV datasets aligned with CitySync's MongoDB schemas:
1. projects_delay_dataset.csv  -> Random Forest (Project Delay Risk Prediction)
2. grievances_nlp_dataset.csv  -> TF-IDF + Logistic Regression (Category & Priority)
"""

import csv
import os
import random

SEED = 42
random.seed(SEED)

OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def generate_projects_dataset(num_rows: int = 400) -> str:
    categories = [
        "roadwork",
        "water_sewage",
        "electricity",
        "telecom",
        "metro_transit",
        "other",
    ]
    priorities = ["low", "medium", "high", "critical"]
    zones = [
        "Zone A - Central",
        "Zone B - North",
        "Zone C - South",
        "Zone D - East",
        "Zone E - West",
    ]

    out_path = os.path.join(OUT_DIR, "projects_delay_dataset.csv")
    fieldnames = [
        "category",
        "zone",
        "priority",
        "start_month",
        "duration_days",
        "estimated_budget",
        "is_monsoon",
        "has_conflict",
        "delayed",
    ]

    rows = []
    for _ in range(num_rows):
        category = random.choice(categories)
        zone = random.choice(zones)
        priority = random.choices(priorities, weights=[0.2, 0.4, 0.25, 0.15])[0]
        start_month = random.randint(1, 12)
        is_monsoon = 1 if start_month in (6, 7, 8, 9) else 0
        has_conflict = 1 if random.random() < 0.28 else 0

        if category == "metro_transit":
            duration_days = random.randint(45, 180)
            estimated_budget = random.randint(5_000_000, 25_000_000)
        elif category in ("roadwork", "water_sewage"):
            duration_days = random.randint(15, 110)
            estimated_budget = random.randint(800_000, 10_000_000)
        elif category == "electricity":
            duration_days = random.randint(10, 75)
            estimated_budget = random.randint(400_000, 6_000_000)
        else:
            duration_days = random.randint(7, 45)
            estimated_budget = random.randint(200_000, 2_500_000)

        # Compute realistic delay risk score
        risk_score = 0.10
        if is_monsoon and category in ("roadwork", "water_sewage", "metro_transit"):
            risk_score += 0.32
        elif is_monsoon:
            risk_score += 0.12

        if has_conflict:
            risk_score += 0.28
        if duration_days > 60:
            risk_score += 0.18
        if estimated_budget > 5_000_000:
            risk_score += 0.14
        if category == "metro_transit":
            risk_score += 0.12
        if priority == "critical":
            # Critical projects get expedited attention, slightly reducing delay
            risk_score -= 0.08
        if zone == "Zone A - Central":
            # High traffic congestion area
            risk_score += 0.08

        # Add slight real-world noise
        risk_score = max(0.05, min(0.95, risk_score + random.uniform(-0.10, 0.10)))
        delayed = 1 if random.random() < risk_score else 0

        rows.append(
            {
                "category": category,
                "zone": zone,
                "priority": priority,
                "start_month": start_month,
                "duration_days": duration_days,
                "estimated_budget": estimated_budget,
                "is_monsoon": is_monsoon,
                "has_conflict": has_conflict,
                "delayed": delayed,
            }
        )

    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    return out_path


def generate_grievances_dataset() -> str:
    locations = [
        "near Sector 14 Metro Station",
        "on Outer Ring Road flyover",
        "outside Sector 9 Market",
        "near Civil Hospital main gate",
        "at MG Road crossing",
        "in Shastri Nagar Block B",
        "near Railway Underpass",
        "outside Government High School",
        "along Station Road",
        "near Bus Stand Chowk",
        "in Gandhi Nagar Lane 4",
        "near Indraprastha Park",
    ]

    templates = {
        "pothole": [
            ("Deep crater pothole {loc}", "causing bike accidents daily", "critical"),
            ("Dangerous pothole in middle of road {loc}", "two-wheelers slipping at night", "critical"),
            ("Multiple potholes {loc}", "traffic moving very slowly", "high"),
            ("Large pothole filled with rainwater {loc}", "cars getting damaged", "high"),
            ("Road surface has a pothole {loc}", "needs patchwork repair", "medium"),
            ("Small pothole forming near curb {loc}", "please fill before it grows", "low"),
            ("Uneven pothole patch {loc}", "bumpy ride for commuters", "medium"),
            ("Sunken pothole {loc}", "school buses struggling to pass", "high"),
        ],
        "broken_road": [
            ("Entire road caved in {loc}", "road completely blocked and unsafe", "critical"),
            ("Main asphalt road collapsed {loc}", "major traffic jam and hazard", "critical"),
            ("Road dug up and left unpaved {loc}", "heavy dust and stones everywhere", "high"),
            ("Broken road stretch after trenching {loc}", "vehicles getting stuck", "high"),
            ("Cracked and damaged road surface {loc}", "needs resurfacing soon", "medium"),
            ("Damaged lane edge {loc}", "asphalt peeling off", "medium"),
            ("Minor cracks on service road {loc}", "surface wearing out", "low"),
            ("Rough broken pavement {loc}", "difficult for elderly pedestrians", "medium"),
        ],
        "water_leakage": [
            ("Main drinking water pipeline burst {loc}", "huge flooding and water wastage", "critical"),
            ("Pressurized water pipe ruptured {loc}", "entire street submerged", "critical"),
            ("Continuous clean water leakage {loc}", "water flowing for 3 days", "high"),
            ("Underground water valve leaking {loc}", "low pressure in nearby homes", "high"),
            ("Water pipe joint dripping {loc}", "puddle forming on roadside", "medium"),
            ("Slow water seepage near meter box {loc}", "needs plumber inspection", "medium"),
            ("Minor tap leak at public standpost {loc}", "small trickle of water", "low"),
            ("Broken municipal water line {loc}", "drinking water getting contaminated", "critical"),
        ],
        "sewage_overflow": [
            ("Open manhole overflowing with sewage {loc}", "severe health hazard near hospital", "critical"),
            ("Blocked trunk sewer flooding street {loc}", "foul smell and dirty water entering shops", "critical"),
            ("Drainage gutter overflowing {loc}", "mosquito breeding and bad odor", "high"),
            ("Sewer line choked {loc}", "wastewater backing up into lane", "high"),
            ("Stormwater drain clogged with silt {loc}", "waterlogging expected", "medium"),
            ("Manhole cover broken and leaking {loc}", "unsafe for pedestrians", "high"),
            ("Slow drainage flow {loc}", "minor stagnant water near corner", "low"),
            ("Sewage water spilling onto footpath {loc}", "commuters unable to walk", "high"),
        ],
        "street_light": [
            ("Live electric wire hanging from pole {loc}", "sparks flying, extreme danger", "critical"),
            ("Electric pole tilted and sparking {loc}", "risk of electrocution", "critical"),
            ("Entire stretch of 10 streetlights off {loc}", "pitch dark and unsafe at night", "high"),
            ("Streetlights not working for a week {loc}", "theft and accident risk", "high"),
            ("LED street lamp flickering {loc}", "dim lighting in the lane", "medium"),
            ("Two streetlights fused {loc}", "needs bulb replacement", "medium"),
            ("One corner streetlight stays on during daytime {loc}", "timer switch issue", "low"),
            ("Streetlight pole dark {loc}", "pedestrians using phone flashlights", "medium"),
        ],
        "garbage_dumping": [
            ("Toxic medical and rotting waste dumped {loc}", "spreading disease and stench", "critical"),
            ("Massive garbage pile blocking half the road {loc}", "stray animals and traffic hazard", "high"),
            ("Overflowing community dustbin {loc}", "trash scattered everywhere for 5 days", "high"),
            ("Garbage truck has not visited {loc}", "waste bags piling up", "medium"),
            ("Construction debris dumped illegally {loc}", "blocking footpath", "medium"),
            ("Dry leaves and litter pile {loc}", "needs sweeping", "low"),
            ("Uncollected household trash {loc}", "bad smell near residential gate", "medium"),
            ("Burning garbage pile {loc}", "heavy smoke causing breathing trouble", "critical"),
        ],
        "traffic_signal": [
            ("Main intersection traffic signal completely dead {loc}", "near-miss accidents happening", "critical"),
            ("Traffic light showing green on all sides {loc}", "severe collision danger", "critical"),
            ("Traffic signal stuck on red {loc}", "kilometer-long traffic jam", "high"),
            ("Pedestrian crossing signal broken {loc}", "school children cannot cross safely", "high"),
            ("Blinker light not working {loc}", "confusing drivers at evening", "medium"),
            ("Traffic signal timer display faulty {loc}", "countdown numbers missing", "medium"),
            ("Yellow caution light dim {loc}", "needs LED check", "low"),
            ("Signal pole rotated after wind {loc}", "drivers cannot see red light", "high"),
        ],
        "other": [
            ("Fallen tree blocking entire lane {loc}", "emergency clearance needed", "critical"),
            ("Stray cattle blocking busy road {loc}", "causing sudden braking and accidents", "high"),
            ("Illegal hoarding leaning dangerously {loc}", "could fall on pedestrians", "critical"),
            ("Broken public bench and park railing {loc}", "needs municipal maintenance", "low"),
            ("Encroachment on public footpath {loc}", "forcing walkers onto main road", "medium"),
            ("Missing road sign board {loc}", "drivers taking wrong turn", "medium"),
            ("Overgrown bushes blocking road visibility {loc}", "needs trimming", "low"),
            ("Dead animal carcass on roadside {loc}", "needs urgent sanitary removal", "high"),
        ],
    }

    prefixes = [
        "",
        "Urgent: ",
        "Please fix: ",
        "Complaint regarding ",
        "Repeated issue - ",
        "Since last week, ",
    ]

    out_path = os.path.join(OUT_DIR, "grievances_nlp_dataset.csv")
    fieldnames = ["text", "category", "priority"]

    rows = []
    # Generate 40 diverse rows per category (320 total)
    for category, items in templates.items():
        for i in range(40):
            title_tpl, desc, priority = items[i % len(items)]
            loc = random.choice(locations)
            prefix = random.choice(prefixes)
            title = title_tpl.format(loc=loc)
            text = f"{prefix}{title}. {desc}.".strip()
            rows.append(
                {
                    "text": text,
                    "category": category,
                    "priority": priority,
                }
            )

    random.shuffle(rows)

    with open(out_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    return out_path


if __name__ == "__main__":
    p_path = generate_projects_dataset(400)
    g_path = generate_grievances_dataset()
    print(f"Generated: {p_path}")
    print(f"Generated: {g_path}")
