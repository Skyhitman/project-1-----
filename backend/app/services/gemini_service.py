import asyncio
import random
from openai import AsyncOpenAI

# -------------------------
# API Key Configuration (MANUAL)
# -------------------------
OPENROUTER_API_KEY = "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"   # 🔑 PASTE YOUR KEY HERE

client = None
if OPENROUTER_API_KEY.strip():
    client = AsyncOpenAI(
        api_key=OPENROUTER_API_KEY.strip(),
        base_url="https://openrouter.ai/api/v1"
    )
else:
    print("⚠️ No OpenRouter API key provided. Using Heuristic Engine.")

# -------------------------
# Models (SAFE + FREE)
# -------------------------
MODELS = [
    "deepseek/deepseek-chat",
    "qwen/qwen-2.5-7b-instruct",
    "mistralai/mistral-7b-instruct",
]

# -------------------------
# Heuristic AI Engine
# -------------------------
HEURISTICS = {
    "bp": {
        "normal": [
            "Your blood pressure is within an optimal range. This reflects good cardiovascular efficiency and balanced arterial tension.",
            "Great job maintaining a healthy blood pressure. Your heart is working efficiently without excessive strain on the vessel walls.",
            "Levels are stable. Consistent monitoring is key to maintaining this heart-healthy baseline."
        ],
        "elevated": [
            "Your readings show a slight elevation above the ideal threshold. Monitoring salt intake and maintaining activity may help.",
            "A mildly elevated reading was noted. Stress management and hydration can support better regulation.",
            "Blood pressure is slightly above optimal. Regular follow-up measurements are recommended."
        ],
        "high": [
            "Blood pressure readings are high, which can increase cardiovascular strain. Consulting a healthcare professional is advised.",
            "High values were observed. Lifestyle adjustments and medical guidance may be important.",
            "Elevated arterial pressure can affect long-term heart health. Professional evaluation is recommended."
        ]
    },
    "vitals": {
        "low": "Heart and breathing rates are below average. This may be normal for some individuals but should be monitored if symptoms occur.",
        "normal": "Vital signs appear stable, indicating good coordination between heart and lung function.",
        "high": "Vital signs are elevated, which may reflect recent activity or stress. Rest and reassessment are advised."
    },
    "spo2": {
        "normal": "Oxygen saturation is within the normal range, indicating effective oxygen delivery to tissues.",
        "low": "Oxygen saturation is below the ideal range. If persistent, medical evaluation may be needed."
    },
    "bmi": {
        "normal": "Body mass index falls within the healthy range, supporting metabolic and cardiovascular health.",
        "overweight": "BMI is above the ideal range. Balanced nutrition and regular activity may be beneficial.",
        "underweight": "BMI is below the recommended range. Nutrient-dense intake and medical guidance may help."
    },
    "risk": {
        "normal": [
            "Your cardiac risk score is low, reflecting stable vital signs and a normal ECG pattern.",
            "Minimal risk detected. Maintaining heart-healthy habits such as regular cardio and low sodium intake is recommended.",
            "Cardiac analysis shows optimal performance. Continue regular monitoring to maintain this baseline."
        ],
        "moderate": [
            "Moderate risk detected. Some metrics show subtle deviations from the ideal range.",
            "Readings suggest a moderate cardiac risk. Consider stress management and activity monitoring.",
            "Moderate elevation in risk factors noted. A follow-up check with a professional is advisable."
        ],
        "high": [
            "HIGH RISK detected. Significant deviations in cardiac patterns or vitals observed. Please seek immediate medical evaluation.",
            "Warning: Analysis indicates high cardiac risk. Prioritize rest and contact your healthcare provider.",
            "High probability of cardiovascular strain. Immediate clinical consultation is strongly recommended."
        ]
    }
}

import re

# -------------------------
# Explanation Generator
# -------------------------
async def generate_explanation(metric_type: str, data: dict) -> str:
    """
    Generate SAFE medical explanations using OpenRouter.
    Falls back to heuristic engine if API fails.
    """
    if not client:
        return get_heuristic_explanation(metric_type, data)

    level = str(data.get("level", data.get("category", ""))).lower()

    prompt_templates = {
        "bp": "Blood pressure {systolic}/{diastolic} mmHg is categorized as {level}. Explain generally without diagnosing.",
        "vitals": "Heart rate {heart_rate} bpm and breathing {breath_rate}/min are {level}. Explain significance briefly.",
        "spo2": "SpO2 {spo2}% with pulse {pulse_rate} is {level}. Explain oxygen levels simply.",
        "bmi": "BMI {bmi} (height {height}, weight {weight}) is {category}. Give general health guidance.",
        "diabetes": "Blood glucose {glucose} mg/dL is {category}. Explain general metabolic meaning.",
        "risk": "Cardiac risk assessment shows {level} risk (Score {score}/10). Explain the heart health significance safely."
    }

    template = prompt_templates.get(metric_type, "Explain these health metrics safely: {data}")

    try:
        content = template.format(**{**data, "level": level})
    except Exception:
        content = f"Explain these health metrics in a general, educational way: {data}"

    for model_name in MODELS:
        try:
            response = await client.chat.completions.create(
                model=model_name,
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are a medical information assistant. Use PLAIN TEXT ONLY. "
                            "DO NOT use Markdown, stars (**), hashes (###), or bullets. "
                            "Write in simple, clear sentences. Do not diagnose conditions."
                        )
                    },
                    {"role": "user", "content": content}
                ],
                temperature=0.3,
                max_tokens=200
            )

            if response.choices and response.choices[0].message.content:
                return clean_output(response.choices[0].message.content.strip())

        except Exception as e:
            err = str(e).lower()
            if "rate" in err or "quota" in err:
                print(f"🔄 OpenRouter limit hit for {model_name}, trying next...")
                continue
            print(f"❌ OpenRouter error with {model_name}: {str(e)[:60]}")
            continue

    print(f"✨ Using heuristic fallback for {metric_type}")
    return get_heuristic_explanation(metric_type, data)

def clean_output(text: str) -> str:
    """Removes Markdown legacy artifacts (stars, hashes, etc.) and ensures plain text."""
    # Remove bold/italic stars **text** or *text*
    text = re.sub(r'\*+', '', text)
    # Remove hashes for headers ###
    text = re.sub(r'#+', '', text)
    # Remove multiple spaces and lead/trail
    text = re.sub(r' +', ' ', text)
    return text.strip()

# -------------------------
# Heuristic Fallback
# -------------------------
def get_heuristic_explanation(metric_type: str, data: dict) -> str:
    level = str(data.get("level", data.get("category", "normal"))).lower()

    if metric_type in HEURISTICS:
        source = HEURISTICS[metric_type]
        for k in source:
            if k in level:
                return random.choice(source[k]) if isinstance(source[k], list) else source[k]
        return random.choice(source.get("normal", []))

    return (
        f"Your {metric_type} readings have been reviewed in a general context. "
        f"Based on the {level} range, regular monitoring and professional guidance are recommended."
    )

# -------------------------
# Test
# -------------------------
if __name__ == "__main__":
    async def test():
        print("\n--- Testing OpenRouter Integration & Fallback ---")
        
        print("\n[TEST: BP HIGH]")
        res1 = await generate_explanation("bp", {"systolic": 145, "diastolic": 95, "level": "high"})
        print(f"Insight: {res1}")
        
        print("\n[TEST: CARDIAC RISK HIGH]")
        res2 = await generate_explanation("risk", {"score": 8.5, "level": "HIGH"})
        print(f"Insight: {res2}")

    asyncio.run(test())
