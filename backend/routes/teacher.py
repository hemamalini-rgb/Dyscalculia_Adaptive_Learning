from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.db import SessionLocal
from database.models import QuizAttempt, User

router = APIRouter(prefix="/teacher", tags=["Teacher Dashboard"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/students")
def get_all_students_progress(db: Session = Depends(get_db)):
    students = db.query(User).filter(User.role == "student").all()
    report = []

    for student in students:
        attempts = (
            db.query(QuizAttempt)
            .filter(QuizAttempt.student_id == student.id)
            .all()
        )
        total = len(attempts)
        correct_count = sum(1 for a in attempts if a.is_correct)
        accuracy_rate = round(correct_count / total, 2) if total > 0 else 0.0
        avg_response_time = (
            round(sum(a.response_time_sec for a in attempts) / total, 2)
            if total > 0
            else 0.0
        )

        report.append({
            "student_id": student.id,
            "name": student.name,
            "email": student.email,
            "total_attempts": total,
            "correct_attempts": correct_count,
            "accuracy_rate": accuracy_rate,
            "avg_response_time_sec": avg_response_time,
            "needs_support": total >= 3 and accuracy_rate < 0.5,
        })

    return {
        "total_students": len(report),
        "students": report,
    }


@router.get("/alerts")
def get_support_alerts(db: Session = Depends(get_db)):
    students = db.query(User).filter(User.role == "student").all()
    alerts = []

    for student in students:
        attempts = (
            db.query(QuizAttempt)
            .filter(QuizAttempt.student_id == student.id)
            .all()
        )
        total = len(attempts)
        if total == 0:
            continue

        correct_count = sum(1 for a in attempts if a.is_correct)
        accuracy_rate = round(correct_count / total, 2)

        if accuracy_rate < 0.5:
            alerts.append({
                "student_id": student.id,
                "name": student.name,
                "total_attempts": total,
                "accuracy_rate": accuracy_rate,
                "message": f"{student.name} has low accuracy ({int(accuracy_rate * 100)}%) and may need extra support.",
            })

    return {
        "alert_count": len(alerts),
        "alerts": alerts,
    }