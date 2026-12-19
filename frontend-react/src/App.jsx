import { useState } from "react";
import { useRef } from "react";
import "./App.css";
import NumberGame from "./components4/NumberGame";

const activities = [
  { icon: "✨", title: "Number Discovery", desc: "Explore and recognise numbers.", color: "pink", level: "NUMBER WORLD" },
  { icon: "🍎", title: "Count & Discover", desc: "Count objects and explore quantities.", color: "yellow", level: "COUNTING GARDEN" },
  { icon: "🐰", title: "Feed the Bunny", desc: "Help Bunny collect the right amount.", color: "green", level: "FUN CHALLENGE" },
  { icon: "🚂", title: "Number Train", desc: "Complete the missing numbers.", color: "blue", level: "NUMBER JOURNEY" },
  { icon: "⚖️", title: "Compare Groups", desc: "Discover more, less and equal.", color: "purple", level: "THINKING TIME" },
  { icon: "🧩", title: "Build the Number", desc: "Build numbers using visual blocks.", color: "orange", level: "NUMBER PUZZLE" },
];

function Home({ onStart }) {
  return (
    <>
      <div className="topbar">
        <div>
          <span className="welcome-label">YOUR LEARNING SPACE</span>
          <h2>Hello, Little Explorer! 👋</h2>
        </div>

        <div className="profile">
          <span className="profile-avatar">🌻</span>
          <div>
            <strong>Student</strong>
            <small>Let's learn today</small>
          </div>
        </div>
      </div>

      <section className="hero-card">
        <div className="hero-text">
          <span className="hero-tag">🌈 YOUR OWN LEARNING ADVENTURE</span>
          <h1>Every number has a story to tell!</h1>
          <p>
            Explore numbers, play little games and discover something new every day.
          </p>

          <button className="start-button" onClick={onStart}>
            Explore Activities <span>→</span>
          </button>
        </div>

        <div className="hero-art">
          <span className="sun">☀️</span>
          <span className="star star-one">✦</span>
          <span className="star star-two">✧</span>
          <span className="star star-three">✦</span>
          <div className="hero-number">3</div>
          <div className="hero-bunny">🐰</div>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="section-kicker">LET'S HAVE SOME FUN</span>
          <h2>Choose Your Adventure 🎯</h2>
          <p>Pick an activity and learn at your own pace.</p>
        </div>

        <span className="activity-count">06 ACTIVITIES</span>
      </div>

      <div className="activity-grid">
        {activities.map((activity, index) => (
          <div
            className={`activity-card ${activity.color}`}
            key={activity.title}
          >
            <div className="card-top">
              <div className="activity-icon">{activity.icon}</div>
              <span className="activity-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <span className="activity-level">{activity.level}</span>
            <h3>{activity.title}</h3>
            <p>{activity.desc}</p>

            <button
              className="play-button"
              onClick={index === 0 ? onStart : undefined}
              disabled={index !== 0}
            >
              {index === 0 ? "Explore" : "Coming soon"} <span>→</span>
            </button>
          </div>
        ))}
      </div>

      <div className="encouragement">
        <span>🐰</span>
        <div>
          <h3>Every little step is a big achievement!</h3>
          <p>You can learn at your own pace. We are here to help!</p>
        </div>
        <span className="encouragement-bunny">🧚</span>
      </div>

      <footer>LEARN • PLAY • GROW</footer>
    </>
  );
}

function App() {
  const [page, setPage] = useState("home");

  if (page === "game") {
    return (
      <div className="fullscreen-game">
        <NumberGame onBack={() => setPage("home")} />
      </div>
    );
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🧠</span>
          <div>
            <h2>Numora</h2>
            <small>LEARN • PLAY • GROW</small>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <button
            className="nav-item active"
            onClick={() => setPage("home")}
          >
            🏠 Home
          </button>

          <button
            className="nav-item"
            onClick={() => setPage("game")}
          >
            🎮 My Activities
          </button>

          <button
            className="nav-item"
            onClick={() =>
              alert("Progress tracking will be added later.")
            }
          >
            🌱 My Progress
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="bunny-small">🐰</div>
          <p>Every little step is a big achievement!</p>
          <span>YOU CAN DO IT!</span>
        </div>
      </aside>

      <main className="main-content">
        <Home onStart={() => setPage("game")} />
      </main>
    </div>
  );
}

export default App;
