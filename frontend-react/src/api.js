const BASE_URL = "http://127.0.0.1:8000";

// 1. Auth APIs
export async function signupUser(userData) {
  const res = await fetch(`${BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return res.json();
}

export async function loginUser(credentials) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return res.json();
}

// 2. Adaptive Questions API
export async function generateQuestion(topic = "addition", difficultyLevel = 1) {
  const res = await fetch(
    `${BASE_URL}/questions/generate?topic=${topic}&difficulty_level=${difficultyLevel}`
  );
  return res.json();
}

// 3. Quiz APIs
export async function submitQuizAttempt(attemptData) {
  const res = await fetch(`${BASE_URL}/quiz/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(attemptData),
  });
  return res.json();
}

export async function getQuizHistory(studentId) {
  const res = await fetch(`${BASE_URL}/quiz/history/${studentId}`);
  return res.json();
}

// 4. Teacher Dashboard APIs
export async function getAllStudents() {
  const res = await fetch(`${BASE_URL}/teacher/students`);
  return res.json();
}

export async function getSupportAlerts() {
  const res = await fetch(`${BASE_URL}/teacher/alerts`);
  return res.json();
}
// 5. ML Adaptive Level Prediction API (LIVE in backend)
export async function predictNextLevel(studentData) {
  const res = await fetch(`${BASE_URL}/predict-level`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(studentData),
  });
  return res.json();
}