const BASE_URL = "http://127.0.0.1:8000";

// Helper to handle responses & errors cleanly
async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Something went wrong");
  }
  return data;
}

// 1. Auth APIs
export async function signupUser(userData) {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userData),
  });
  return handleResponse(res);
}

export async function loginUser(credentials) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return handleResponse(res);
}

// 2. Adaptive Questions API
export async function generateQuestion(topic = "addition", difficultyLevel = 1) {
  const res = await fetch(
    `${BASE_URL}/questions/generate?topic=${topic}&difficulty_level=${difficultyLevel}`
  );
  return handleResponse(res);
}

// 3. Quiz APIs
export async function submitQuizAttempt(attemptData) {
  const res = await fetch(`${BASE_URL}/quiz/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(attemptData),
  });
  return handleResponse(res);
}

export async function getQuizHistory(studentId) {
  const res = await fetch(`${BASE_URL}/quiz/history/${studentId}`);
  return handleResponse(res);
}

// 4. Teacher Dashboard APIs
export async function getAllStudents() {
  const res = await fetch(`${BASE_URL}/teacher/students`);
  return handleResponse(res);
}

export async function getSupportAlerts() {
  const res = await fetch(`${BASE_URL}/teacher/alerts`);
<<<<<<< HEAD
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
=======
  return handleResponse(res);
>>>>>>> 17da5fb43ea5a77a5e15bed3975fc347496fcc8b
}