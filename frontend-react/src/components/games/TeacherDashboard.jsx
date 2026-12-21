import { useEffect, useState } from "react";
import { getAllStudents, getSupportAlerts } from "../../api";

function TeacherDashboard({ user, onLogout }) {
  const [students, setStudents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [studentsData, alertsData] = await Promise.all([
        getAllStudents(),
        getSupportAlerts(),
      ]);
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
    } catch (err) {
      setError("Backend data load aagala. FastAPI server run aagudha nu check pannu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <h2 style={s.title}>👩‍🏫 Teacher Dashboard</h2>
          <p style={s.subtitle}>
            Welcome, {user?.name || "Teacher"} — Student Progress & Alerts
          </p>
        </div>
        <div style={s.headerBtns}>
          <button onClick={loadData} style={s.refreshBtn}>
            🔄 Refresh
          </button>
          {onLogout && (
            <button onClick={onLogout} style={s.logoutBtn}>
              Logout
            </button>
          )}
        </div>
      </div>

      {loading && <p style={s.info}>Loading student data...</p>}
      {error && <p style={s.error}>⚠️ {error}</p>}

      {!loading && !error && (
        <div style={s.grid}>
          {/* Support Alerts Section */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>🚨 Support Alerts ({alerts.length})</h3>
            {alerts.length === 0 ? (
              <p style={s.empty}>No urgent alerts! All students are doing great 🎉</p>
            ) : (
              alerts.map((alert, idx) => (
                <div key={idx} style={s.alertItem}>
                  <strong>{alert.student_name || `Student #${alert.student_id}`}</strong>
                  <p style={s.alertText}>
                    {alert.message || alert.reason || "Needs extra practice"}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* All Students Table Section */}
          <div style={s.card}>
            <h3 style={s.cardTitle}>👨‍🎓 All Students ({students.length})</h3>
            {students.length === 0 ? (
              <p style={s.empty}>No students found yet.</p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={s.table}>
                  <thead>
                    <tr>
                      <th style={s.th}>ID</th>
                      <th style={s.th}>Name</th>
                      <th style={s.th}>Email</th>
                      <th style={s.th}>Attempts</th>
                      <th style={s.th}>Accuracy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((st) => (
                      <tr key={st.id || st.student_id}>
                        <td style={s.td}>{st.id ?? st.student_id}</td>
                        <td style={s.td}>{st.name}</td>
                        <td style={s.td}>{st.email}</td>
                        <td style={s.td}>{st.total_attempts ?? "-"}</td>
                        <td style={s.td}>
                          {st.accuracy !== undefined ? `${st.accuracy}%` : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: {
    minHeight: "100vh",
    background: "linear-gradient(180deg, #e0f7fa, #f5f5dc)",
    fontFamily: "'Segoe UI', sans-serif",
    padding: "24px 32px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 24,
  },
  title: { margin: 0, color: "#4a3320" },
  subtitle: { margin: "4px 0 0", color: "#8f6b47", fontSize: 14 },
  headerBtns: { display: "flex", gap: 10 },
  refreshBtn: {
    padding: "8px 16px",
    borderRadius: 10,
    border: "2px solid #2e7d32",
    background: "#fff",
    color: "#2e7d32",
    fontWeight: "bold",
    cursor: "pointer",
  },
  logoutBtn: {
    padding: "8px 16px",
    borderRadius: 10,
    border: "none",
    background: "#d32f2f",
    color: "#fff",
    fontWeight: "bold",
    cursor: "pointer",
  },
  info: { color: "#4a3320", fontWeight: "bold" },
  error: { color: "#c62828", fontWeight: "bold" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 20,
  },
  card: {
    background: "#fffdf7",
    border: "3px solid #d4a359",
    borderRadius: 20,
    padding: 20,
    boxShadow: "0 8px 20px rgba(74,51,32,0.1)",
  },
  cardTitle: { margin: "0 0 14px", color: "#4a3320" },
  empty: { color: "#6d4c41", fontStyle: "italic" },
  alertItem: {
    background: "#ffebee",
    borderLeft: "5px solid #e53935",
    padding: "10px 14px",
    borderRadius: 10,
    marginBottom: 10,
    color: "#4a3320",
  },
  alertText: { margin: "4px 0 0", fontSize: 14, color: "#b71c1c" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 14 },
  th: {
    textAlign: "left",
    padding: "10px 8px",
    borderBottom: "2px solid #d4a359",
    color: "#4a3320",
  },
  td: { padding: "10px 8px", borderBottom: "1px solid #eee", color: "#5d4037" },
};

export default TeacherDashboard;