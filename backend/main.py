from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database.db import Base, engine
from database import models
from ml_model.predict import predict_next_level
from backend.routes import auth, quiz, questions, teacher
# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Dyscalculia Adaptive Learning API")
app.include_router(auth.router)
app.include_router(quiz.router)
app.include_router(questions.router)
app.include_router(teacher.router)
# Allow React frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Input format for ML prediction
class StudentData(BaseModel):
    accuracy_rate: float
    avg_response_time: float
    streak: int
    current_level: int

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Backend is running successfully!"}

# Adaptive ML Prediction Endpoint
@app.post("/predict-level")
def get_next_level(data: StudentData):
    return predict_next_level(
        accuracy_rate=data.accuracy_rate,
        avg_response_time=data.avg_response_time,
        streak=data.streak,
        current_level=data.current_level
    )