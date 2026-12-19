import joblib
import numpy as np
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "adaptive_model.pkl")
model = joblib.load(MODEL_PATH)

def predict_next_level(accuracy_rate: float, avg_response_time: float, streak: int, current_level: int) -> dict:
    """
    Predicts the next difficulty level for a student.
    Returns next level (1=Easy, 2=Medium, 3=Hard) and a helpful hint flag.
    """
    features = np.array([[accuracy_rate, avg_response_time, streak, current_level]])
    next_level = int(model.predict(features)[0])

    level_names = {1: "Easy", 2: "Medium", 3: "Hard"}

    if next_level > current_level:
        feedback = "Great job! Moving up to the next challenge."
        show_visual_hints = False
    elif next_level < current_level:
        feedback = "Let's practice with visual hints to build confidence."
        show_visual_hints = True
    else:
        feedback = "Keep going! You're doing well at this level."
        show_visual_hints = accuracy_rate < 0.6

    return {
        "current_level": current_level,
        "next_level": next_level,
        "next_level_name": level_names[next_level],
        "show_visual_hints": show_visual_hints,
        "feedback": feedback
    }

# Quick test
if __name__ == "__main__":
    print("Test 1 (Strong student):", predict_next_level(0.9, 6.5, 4, 1))
    print("Test 2 (Struggling student):", predict_next_level(0.3, 22.0, 0, 2))