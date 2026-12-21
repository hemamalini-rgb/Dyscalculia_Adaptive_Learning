from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, DateTime
from sqlalchemy.sql import func
from database.db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=True)       # Teacher-ku mandatory
    register_no = Column(String, unique=True, index=True, nullable=True) # Student-ku mandatory
    age = Column(Integer, nullable=True)                                 # Student-ku
    password_hash = Column(String, nullable=False)
    role = Column(String, default="student")  # "student" or "teacher"
    grade = Column(String, nullable=True)     # Example: "Grade 5"
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    question_type = Column(String, nullable=False)  # e.g., "addition", "number_sense"
    difficulty_level = Column(Integer, default=1)
    is_correct = Column(Boolean, nullable=False)
    response_time_sec = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())