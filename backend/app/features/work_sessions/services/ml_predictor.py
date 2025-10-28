import joblib
import pandas as pd
from pathlib import Path
from app.db import models

MODEL_PATH = Path("model/break_predictor.pkl")
MODEL = None

def load_model():
    """Load the model from the .pkl file into memory."""
    global MODEL
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    MODEL = joblib.load(MODEL_PATH)
    print("Prediction model loaded successfully.")

# These feature names MUST EXACTLY MATCH the columns your model was trained on.
MODEL_FEATURES = [
    'occupation', 'time_of_day', 'session_duration', 'number_of_tasks_completed',
    'average_task_length', 'previous_break_duration', 'time_since_last_break',
    'mood_rating', 'feedback_of_previous_task'
]

def predict_break_duration(session: models.WorkSession, user: models.User) -> float:
    if MODEL is None:
        raise RuntimeError("Model is not loaded.")

    # A simple way to convert text feedback to a number is to use mood_rating as a proxy.
    # In a real system, you would use a more sophisticated NLP sentiment analysis model.
    feedback_as_numeric = session.mood_rating

    feature_data = {
        'occupation': user.occupation,
        'time_of_day': session.end_time.hour,
        'session_duration': session.duration_minutes,
        'number_of_tasks_completed': session.number_of_tasks_completed,
        'average_task_length': session.average_task_length_minutes,
        'previous_break_duration': session.break_duration_minutes,
        'time_since_last_break': session.duration_minutes,
        'mood_rating': session.mood_rating,
        'feedback_of_previous_task': feedback_as_numeric
    }

    input_df = pd.DataFrame([feature_data], columns=MODEL_FEATURES)
    prediction = MODEL.predict(input_df)
    
    predicted_duration = float(prediction[0])
    return max(5.0, round(predicted_duration, 2))