import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib

# Load dataset
df = pd.read_csv("ml_model/student_data.csv")

X = df[["accuracy_rate", "avg_response_time", "streak", "current_level"]]
y = df["next_level"]

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# Train Random Forest model
model = RandomForestClassifier(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Evaluate
preds = model.predict(X_test)
print(f"Model Accuracy: {accuracy_score(y_test, preds) * 100:.2f}%")

# Save model
joblib.dump(model, "ml_model/adaptive_model.pkl")
print("Model saved to ml_model/adaptive_model.pkl")