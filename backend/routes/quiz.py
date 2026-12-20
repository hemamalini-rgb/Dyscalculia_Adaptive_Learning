from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.db import SessionLocal
from database.models import QuizAttempt, User
from ml_model.predict import predict_next_level

router = APIRouter(prefix="/quiz", tags=["Quiz"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class QuizSubmitRequest(BaseModel):
    student_id: int
    question_type: str       # e.g., "addition", "number_sense"
    difficulty_level: int    # current difficulty level (e.g., 1, 2, 3)
    is_correct: bool
    response_time_sec: float


@router.post("/submit")
def submit_quiz_attempt(data: QuizSubmitRequest, db: Session = Depends(get_db)):
    student = db.query(User).filter(User.id == data.student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    # 1. Save this quiz attempt to the database
    attempt = QuizAttempt(
        student_id=data.student_id,
        question_type=data.question_type,
        difficulty_level=data.difficulty_level,
        is_correct=data.is_correct,
        response_time_sec=data.response_time_sec,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    # 2. Calculate student's stats from recent attempts for ML prediction
    attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.student_id == data.student_id)
        .order_by(QuizAttempt.created_at.desc())
        .all()
    )
    total = len(attempts)
    correct_count = sum(1 for a in attempts if a.is_correct)
    accuracy_rate = round(correct_count / total, 2) if total > 0 else 0.0
    avg_response_time = (
        round(sum(a.response_time_sec for a in attempts) / total, 2)
        if total > 0
        else data.response_time_sec
    )

    # Calculate current correct streak
    streak = 0
    for a in attempts:
        if a.is_correct:
            streak += 1
        else:
            break

    # 3. Call ML model for next difficulty level
    prediction = predict_next_level(
        accuracy_rate=accuracy_rate,
        avg_response_time=avg_response_time,
        streak=streak,
        current_level=data.difficulty_level,
    )

    return {
        "message": "Quiz attempt saved successfully",
        "attempt_id": attempt.id,
        "stats": {
            "total_attempts": total,
            "accuracy_rate": accuracy_rate,
            "avg_response_time": avg_response_time,
            "streak": streak,
        },
        "ml_prediction": prediction,
    }


@router.get("/history/{student_id}")
def get_quiz_history(student_id: int, db: Session = Depends(get_db)):
    student = db.query(User).filter(User.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    attempts = (
        db.query(QuizAttempt)
        .filter(QuizAttempt.student_id == student_id)
        .order_by(QuizAttempt.created_at.desc())
        .all()
    )

    total = len(attempts)
    correct_count = sum(1 for a in attempts if a.is_correct)
    accuracy_rate = round(correct_count / total, 2) if total > 0 else 0.0

    return {
        "student_id": student_id,
        "student_name": student.name,
        "total_attempts": total,
        "correct_attempts": correct_count,
        "accuracy_rate": accuracy_rate,
        "history": [
            {
                "id": a.id,
                "question_type": a.question_type,
                "difficulty_level": a.difficulty_level,
                "is_correct": a.is_correct,
                "response_time_sec": a.response_time_sec,
                "created_at": a.created_at,
            }
            for a in attempts
        ],
    }