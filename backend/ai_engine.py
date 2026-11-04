from typing import Dict, Union

class AICarbonEngine:
    """
    Explainable AI Engine for Carbon Credit Calculation.
    Uses international standards for emission factors and simple anomaly detection.
    """
    
    # Emission Factors (kg CO2 saved per unit)
    EMISSION_FACTORS = {
        "cycling": 0.21,          # kg per km
        "walking": 0.25,          # kg per km
        "public_transport": 0.15, # kg per km (vs driving)
        "electricity_saved": 0.92,# kg per kWh
        "solar_energy": 0.50,     # kg per kWh
        "tree_plantation": 22.0,  # kg per tree per year
        "waste_recycling": 0.50,  # kg per kg
        "ev_charging": 0.40       # kg per kWh (vs gasoline equivalent)
    }
    
    # Suspicious activity thresholds (per entry)
    THRESHOLDS = {
        "cycling": 200,    # 200km in one go is unlikely
        "walking": 50,
        "tree_plantation": 1000,
        "waste_recycling": 500
    }

    @classmethod
    def calculate_co2_reduction(cls, activity_type: str, value: float) -> Dict[str, Union[float, str]]:
        if activity_type not in cls.EMISSION_FACTORS:
            return {"error": "Invalid activity type"}
        
        factor = cls.EMISSION_FACTORS[activity_type]
        reduction = value * factor
        
        # Simple Anomaly Detection
        is_suspicious = False
        if activity_type in cls.THRESHOLDS and value > cls.THRESHOLDS[activity_type]:
            is_suspicious = True
            
        return {
            "co2_saved_kg": round(reduction, 2),
            "credits_earned": round(reduction / 1000.0, 6), # 1 credit = 1000kg (1 ton)
            "is_suspicious": is_suspicious,
            "factor_used": factor
        }

    @classmethod
    def get_market_value(cls, credits: float) -> float:
        """Estimate current market value in USD/Credits."""
        # Mock market value logic (real-world price varies ~$15-$40 per ton)
        CURRENT_RATE = 25.0 
        return round(credits * CURRENT_RATE, 2)
