import pandas as pd
import numpy as np

np.random.seed(42)
n_samples = 1000

# Features:
# accuracy_rate: 0.0 to 1.0 (recent 5 questions accuracy)
# avg_response_time: seconds taken to answer (2s to 30s)
# streak: consecutive correct answers (0 to 5)
# current_level: 1 (Easy), 2 (Medium), 3 (Hard)

accuracy_rate = np.round(np.random.uniform(0.0, 1.0, n_samples), 2)
avg_response_time = np.round(np.random.uniform(2.0, 30.0, n_samples), 2)
streak = np.random.randint(0, 6, n_samples)
current_level = np.random.randint(1, 4, n_samples)

next_level = []
for acc, time, strk, lvl in zip(accuracy_rate, avg_response_time, streak, current_level):
    if acc >= 0.8 and time <= 10.0 and strk >= 3:
        next_level.append(min(3, lvl + 1))   # Level Up
    elif acc <= 0.4 or time >= 20.0:
        next_level.append(max(1, lvl - 1))   # Level Down (give easier + visual hints)
    else:
        next_level.append(lvl)               # Stay at same level

df = pd.DataFrame({
    "accuracy_rate": accuracy_rate,
    "avg_response_time": avg_response_time,
    "streak": streak,
    "current_level": current_level,
    "next_level": next_level
})

df.to_csv("ml_model/student_data.csv", index=False)
print("Dataset created successfully: ml_model/student_data.csv")
print(df.head())