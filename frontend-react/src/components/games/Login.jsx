import { useState } from "react";
import { loginUser, signupUser } from "../../api";

function Login({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [role, setRole] = useState("student"); // "student" or "teacher"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [registerNo, setRegisterNo] = useState("");
  const [grade, setGrade] = useState("");
  const [age, setAge] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      let data;
      if (isSignup) {
        const payload =
          role === "student"
            ? {
                name,
                role: "student",
                grade,
                age: age ? Number(age) : null,
                register_no: registerNo,
                password,
              }
            : {
                name,
                role: "teacher",
                email,
                password,
              };
        data = await signupUser(payload);
      } else {
        const payload = {
          role,
          identifier: role === "student" ? registerNo : email,
          password,
        };
        data = await loginUser(payload);
      }

      // Save logged-in user info locally so games & dashboard can use it
      localStorage.setItem("user", JSON.stringify(data));
      setMessage(isSignup ? "✅ Account created!" : "✅ Login successful!");
      if (onLoginSuccess) {
        onLoginSuccess(data);
      }
    } catch (err) {
      setMessage(`⚠️ ${err.message || "Server connect aagala. Backend run aagudha nu check pannu."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.card}>
        <h2 style={s.title}>
          {isSignup ? "🌟 Create Account" : "🐰 Welcome Back!"}
        </h2>
        <p style={s.subtitle}>Dyscalculia Adaptive Learning</p>

        {/* Student / Teacher Toggle */}
        <div style={s.roleRow}>
          <button
            type="button"
            onClick={() => {
              setRole("student");
              setMessage("");
            }}
            style={role === "student" ? s.roleBtnActive : s.roleBtn}
          >
            👧 Student
          </button>
          <button
            type="button"
            onClick={() => {
              setRole("teacher");
              setMessage("");
            }}
            style={role === "teacher" ? s.roleBtnActive : s.roleBtn}
          >
            👩‍🏫 Teacher
          </button>
        </div>

        <form onSubmit={handleSubmit} style={s.form}>
          {isSignup && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              style={s.input}
            />
          )}

          {role === "student" ? (
            <>
              {isSignup && (
                <div style={s.rowTwo}>
                  <input
                    type="text"
                    placeholder="Class (e.g. Grade 5)"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    required
                    style={{ ...s.input, flex: 1 }}
                  />
                  <input
                    type="number"
                    placeholder="Age"
                    min="4"
                    max="18"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                    style={{ ...s.input, width: 90 }}
                  />
                </div>
              )}
              <input
                type="text"
                placeholder="Register No (e.g. STU101)"
                value={registerNo}
                onChange={(e) => setRegisterNo(e.target.value)}
                required
                style={s.input}
              />
            </>
          ) : (
            <input
              type="email"
              placeholder="Teacher Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={s.input}
            />
          )}

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={s.input}
          />

          <button type="submit" disabled={loading} style={s.btn}>
            {loading ? "Please wait..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>

        {message && <p style={s.msg}>{message}</p>}

        <p style={s.toggleText}>
          {isSignup ? "Already have an account?" : "New here?"}{" "}
          <span
            onClick={() => {
              setIsSignup(!isSignup);
              setMessage("");
            }}
            style={s.link}
          >
            {isSignup ? "Login" : "Sign Up"}
          </span>
        </p>
      </div>
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(180deg, #7ed6df, #c8ead8, #f7e9c6)",
    fontFamily: "'Segoe UI', sans-serif",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    background: "#fdf6e3",
    border: "4px solid #8f6b47",
    borderRadius: 24,
    padding: 28,
    textAlign: "center",
    boxShadow: "0 14px 32px rgba(74,51,32,0.18)",
  },
  title: { margin: "0 0 6px", color: "#4a3320" },
  subtitle: { margin: "0 0 18px", color: "#8f6b47", fontSize: 14 },
  roleRow: {
    display: "flex",
    gap: 10,
    marginBottom: 16,
  },
  roleBtn: {
    flex: 1,
    padding: "10px",
    borderRadius: 12,
    border: "2px solid #d4a359",
    background: "#fff",
    color: "#6d4c41",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: 15,
  },
  roleBtnActive: {
    flex: 1,
    padding: "10px",
    borderRadius: 12,
    border: "2px solid #43a047",
    background: "#e8f5e9",
    color: "#2e7d32",
    fontWeight: "bold",
    cursor: "pointer",
    fontSize: 15,
  },
  form: { display: "flex", flexDirection: "column", gap: 12 },
  rowTwo: { display: "flex", gap: 10 },
  input: {
    padding: "12px 14px",
    borderRadius: 12,
    border: "2px solid #d4a359",
    fontSize: 15,
    outline: "none",
    background: "#fff",
    boxSizing: "border-box",
  },
  btn: {
    padding: "12px",
    borderRadius: 14,
    border: "none",
    background: "#43a047",
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: 6,
  },
  msg: { marginTop: 14, fontWeight: "bold", color: "#4a3320", fontSize: 14 },
  toggleText: { marginTop: 16, fontSize: 14, color: "#6d4c41" },
  link: {
    color: "#2e7d32",
    fontWeight: "bold",
    cursor: "pointer",
    textDecoration: "underline",
  },
};

export default Login;

