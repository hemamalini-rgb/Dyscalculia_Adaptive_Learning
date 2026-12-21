import hashlib
import secrets
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from database.db import SessionLocal
from database.models import User

router = APIRouter(prefix="/auth", tags=["Authentication"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()
    return f"{salt}${pwd_hash}"


def verify_password(password: str, stored_hash: str) -> bool:
    salt, pwd_hash = stored_hash.split("$", 1)
    check_hash = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000
    ).hex()
    return secrets.compare_digest(check_hash, pwd_hash)


class RegisterRequest(BaseModel):
    name: str
    password: str
    role: str = "student"  # "student" or "teacher"
    email: str | None = None
    grade: str | None = None
    age: int | None = None
    register_no: str | None = None


class LoginRequest(BaseModel):
    identifier: str  # Teacher email OR Student register_no
    password: str
    role: str = "student"


@router.post("/register")
def register_user(data: RegisterRequest, db: Session = Depends(get_db)):
    if data.role == "teacher":
        if not data.email:
            raise HTTPException(status_code=400, detail="Email is required for teachers")
        existing = db.query(User).filter(User.email == data.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
    else:
        if not data.register_no:
            raise HTTPException(status_code=400, detail="Register No is required for students")
        existing = db.query(User).filter(User.register_no == data.register_no).first()
        if existing:
            raise HTTPException(status_code=400, detail="Register No already registered")

    new_user = User(
        name=data.name,
        email=data.email if data.role == "teacher" else None,
        register_no=data.register_no if data.role == "student" else None,
        age=data.age if data.role == "student" else None,
        password_hash=hash_password(data.password),
        role=data.role,
        grade=data.grade,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "register_no": new_user.register_no,
            "age": new_user.age,
            "role": new_user.role,
            "grade": new_user.grade,
        },
    }


@router.post("/login")
def login_user(data: LoginRequest, db: Session = Depends(get_db)):
    if data.role == "teacher":
        user = db.query(User).filter(User.email == data.identifier, User.role == "teacher").first()
    else:
        user = db.query(User).filter(User.register_no == data.identifier, User.role == "student").first()

    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid login details")

    return {
        "message": "Login successful",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "register_no": user.register_no,
            "age": user.age,
            "role": user.role,
            "grade": user.grade,
        },
    }