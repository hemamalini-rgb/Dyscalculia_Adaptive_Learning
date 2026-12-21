import random
from fastapi import APIRouter, Query

router = APIRouter(prefix="/questions", tags=["Questions"])


@router.get("/generate")
def generate_question(
    topic: str = Query(default="addition", description="addition, subtraction, number_sense"),
    difficulty_level: int = Query(default=1, ge=1, le=5),
):
    if topic == "addition":
        max_num = difficulty_level * 10
        a = random.randint(1, max_num)
        b = random.randint(1, max_num)
        correct = a + b
        question = f"What is {a} + {b}?"
    elif topic == "subtraction":
        max_num = difficulty_level * 10
        a = random.randint(2, max_num)
        b = random.randint(1, a)
        correct = a - b
        question = f"What is {a} - {b}?"
    else:  # number_sense
        max_num = difficulty_level * 15
        a = random.randint(1, max_num)
        b = random.randint(1, max_num)
        while b == a:
            b = random.randint(1, max_num)
        correct = max(a, b)
        question = f"Which number is bigger: {a} or {b}?"

    # Generate 4 options including the correct answer
    options = {correct}
    if topic == "number_sense":
        options = {a, b}
    else:
        while len(options) < 4:
            offset = random.randint(-5, 5)
            candidate = correct + offset
            if candidate >= 0 and candidate != correct:
                options.add(candidate)

    options_list = list(options)
    random.shuffle(options_list)

    return {
        "topic": topic,
        "difficulty_level": difficulty_level,
        "question": question,
        "options": options_list,
        "correct_answer": correct,
    }