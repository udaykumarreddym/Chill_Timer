import joblib
import pandas as pd
from pathlib import Path

# --- Model Loading ---
MODEL_PATH = Path("model/performance_score_model.pkl")
MODEL = None

def load_model():
    """Load the performance score model from the .pkl file."""
    global MODEL
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    MODEL = joblib.load(MODEL_PATH)
    print("Performance score model loaded successfully.")

# --- Define the Label Encoding Mappings ---
# These MUST match the order from your training script's LabelEncoder.
# To find this, run `print(le_occ.classes_)` and `print(le_time.classes_)` in your training script.
OCCUPATION_MAP = {
    'Developer': 0,
    'Manager': 1,
    'Student': 2
    # Add other occupations as needed, e.g., 'Teacher': 3
}

# The time_of_the_day was also encoded. We'll map the hour to a category.
# Let's assume your training data had 'Morning', 'Afternoon', 'Evening'.
def map_hour_to_time_of_day(hour: int) -> int:
    if 5 <= hour < 12:
        return 2 # Corresponds to 'Morning'
    elif 12 <= hour < 17:
        return 0 # Corresponds to 'Afternoon'
    else:
        return 1 # Corresponds to 'Evening'

# --- Correct Feature List (from your training script) ---
# This list must match the columns in your CSV file, minus the target.
MODEL_FEATURES = [
    'occupation', 'mood_rating', 'average_feedback', 'break_duration_minutes',
    'number_of_tasks_completed', 'time_of_the_day', 'average_task_length_minutes'
]

def predict_performance_score(metrics: dict) -> float:
    """Prepares data using label encoding and predicts a performance score."""
    if MODEL is None:
        raise RuntimeError("Performance score model is not loaded.")

    # 1. Create a copy of the incoming metrics to modify
    processed_metrics = metrics.copy()

    # 2. Apply Label Encoding for 'occupation'
    occupation_str = processed_metrics['occupation']
    # Use the map to get the integer value. Default to -1 or another value if not found.
    processed_metrics['occupation'] = OCCUPATION_MAP.get(occupation_str, -1) 
    
    # 3. Apply Label Encoding for 'time_of_the_day'
    hour = processed_metrics['time_of_the_day']
    processed_metrics['time_of_the_day'] = map_hour_to_time_of_day(hour)

    # 4. Create the DataFrame, ensuring the column order is correct
    input_df = pd.DataFrame([processed_metrics], columns=MODEL_FEATURES)

    # 5. Handle any unknown occupations that were mapped to -1
    if -1 in input_df['occupation'].values:
        # You can either raise an error or handle it gracefully.
        # For now, let's default to a neutral prediction.
        print(f"Warning: Unknown occupation '{occupation_str}' found. Returning default score.")
        return 0.5 

    # 6. Make the prediction
    prediction = MODEL.predict(input_df)
    
    return float(prediction[0])

def generate_prompt(score: float) -> str:
    """Generates a cooldown prompt based on the performance score."""
    if score > 0.8:
        return "You're on fire! Take a moment to stretch and drink some water to maintain this amazing momentum."
    elif score > 0.6:
        return "Great work. You're making solid progress. A short walk could be the perfect way to recharge for the next task."
    elif score > 0.4:
        return "Good effort. You're getting things done. Consider a 5-minute mindfulness exercise to clear your head."
    elif score > 0.2:
        return "It looks like that was a tough one. It's okay. Step away from the screen for a few minutes. Listen to a favorite song."
    else:
        return "That session seemed challenging. Be kind to yourself. A longer break to disconnect completely might be helpful before you continue."