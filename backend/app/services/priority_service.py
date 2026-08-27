import math
from typing import Dict, Any

def calculate_survivor_priority(
    confidence: float,
    rgb_confirmed: bool,
    thermal_confirmed: bool,
    hazard_nearby: bool = False,
    age_seconds: float = 0.0
) -> Dict[str, Any]:
    """
    Computes AI-assisted decision-support priority score (0 - 100)
    for survivor rescue ranking based on multi-sensor confirmation and risk factors.
    NOTE: Explicitly labeled as AI-assisted decision support, NOT actual medical diagnosis.
    """
    base = confidence * 50.0 # up to 50 pts
    
    # Sensor confirmation bonuses
    if rgb_confirmed and thermal_confirmed:
        sensor_bonus = 30.0
    elif rgb_confirmed or thermal_confirmed:
        sensor_bonus = 15.0
    else:
        sensor_bonus = 5.0
        
    # Hazard proximity penalty/urgency boost
    hazard_bonus = 15.0 if hazard_nearby else 0.0
    
    # Age factor: older unrescued detections gain slight urgency weighting
    age_factor = min(5.0, age_seconds / 120.0)
    
    total_score = min(100.0, round(base + sensor_bonus + hazard_bonus + age_factor, 1))
    
    if total_score >= 88.0:
        priority_label = "CRITICAL"
        rec = "Deploy immediate primary rescue team; dual-sensor confirmation & high risk."
    elif total_score >= 70.0:
        priority_label = "HIGH"
        rec = "Dispatch secondary response unit and supply payload drop."
    elif total_score >= 50.0:
        priority_label = "MEDIUM"
        rec = "Keep under active drone surveillance; queue for evacuation."
    else:
        priority_label = "LOW"
        rec = "Secondary verification scan recommended."
        
    return {
        "score": total_score,
        "priority": priority_label,
        "action_recommendation": rec
    }
