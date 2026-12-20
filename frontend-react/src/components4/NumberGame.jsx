import { useState, useRef } from "react";
import { submitQuizAttempt } from "../api";

const MIRROR_PAIRS = [
  { base: 6, flipped: 9, label: "6 ↔ 9", hint: "Round belly at the BOTTOM is 6. Round head at the TOP is 9!" },
  { base: 9, flipped: 6, label: "9 ↔ 6", hint: "Look at the top! Closed circle on TOP is 9." },
  { base: 2, flipped: 5, label: "2 ↔ 5", hint: "2 curves gently like a swan. 5 wears a flat hat on top!" }
];

const TREATS = ["🍫", "🥕", "🍓", "🍪", "🧁"];

const WARDROBE = [
  { min: 5, icon: "🎉", name: "Party Cap" },
  { min: 10, icon: "🕶️", name: "Cool Shades" },
  { min: 15, icon: "👑", name: "Magic Crown" }
];

function NumberGame({ onBack }) {
  const [mode, setMode] = useState("mirror");
  const [soundOn, setSoundOn] = useState(true);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [treats, setTreats] = useState([]);
  const [bunnyMood, setBunnyMood] = useState("idle");
  const [bunnyLine, setBunnyLine] = useState("Help me find numbers to win treats & unlock outfits! 🍫");
  const [flyingTreat, setFlyingTreat] = useState(null);
  const [msg, setMsg] = useState("Let's play! Try flipping the number!");
  const [confetti, setConfetti] = useState([]);

  // Feature 2: Progress Report Tracking
  const [showReport, setShowReport] = useState(false);
  const [errorLog, setErrorLog] = useState({});
  const [strongLog, setStrongLog] = useState({});

  // Mirror Flip states
  const [pairIdx, setPairIdx] = useState(0);
  const [flipAngle, setFlipAngle] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // Mystery Box states
  const [mysteryNum, setMysteryNum] = useState(3);
  const [mysteryRevealed, setMysteryRevealed] = useState(false);
  const [beats, setBeats] = useState(0);
  const [boxPulse, setBoxPulse] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  const audioCtxRef = useRef(null);
  const startTimeRef = useRef(Date.now());

  const getCtx = () => {
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current?.state === "suspended") audioCtxRef.current.resume();
    return audioCtxRef.current;
  };

  const playTone = (freq = 520, dur = 0.14) => {
    if (!soundOn) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.01, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  };

  const speak = (text) => {
    if (!soundOn || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = window.speechSynthesis.getVoices().find(
      (x) => /en/i.test(x.lang) && /(female|zira|heera|samantha|aria|jenny)/i.test(x.name)
    );
    if (v) u.voice = v;
    u.rate = 0.94;
    u.pitch = 1.28;
    u.lang = "en-IN";
    window.speechSynthesis.speak(u);
  };

  // Current unlocked wardrobe item
  const unlockedItems = WARDROBE.filter((item) => treats.length >= item.min);
  const nextUnlock = WARDROBE.find((item) => treats.length < item.min);
  const activeAccessory = unlockedItems.length > 0 ? unlockedItems[unlockedItems.length - 1] : null;

  const rewardBunny = (label, correctKey) => {
    const newTreat = TREATS[treats.length % TREATS.length];
    const nextCount = treats.length + 1;
    setFlyingTreat(newTreat);
    setBunnyMood("happy");
    setTreats((prev) => [...prev, newTreat]);
    setStrongLog((prev) => ({ ...prev, [correctKey]: (prev[correctKey] || 0) + 1 }));

    const justUnlocked = WARDROBE.find((w) => w.min === nextCount);
    if (justUnlocked) {
      setBunnyLine(`YAY! You unlocked my ${justUnlocked.name} ${justUnlocked.icon}!`);
      speak(`Woohoo! You unlocked my ${justUnlocked.name}!`);
    } else {
      setBunnyLine(`Yummy! Thanks for the treat! 😋`);
      speak(`Yummy! ${label} Thank you for the treat!`);
    }

    playTone(523, 0.1);
    setTimeout(() => playTone(659, 0.1), 100);
    setTimeout(() => playTone(784, 0.2), 200);

    const p = Array.from({ length: 22 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      color: ["#ffd54f", "#ff8a80", "#80d8ff", "#a5d6a7"][i % 4]
    }));
    setConfetti(p);

    setTimeout(() => {
      setFlyingTreat(null);
      setConfetti([]);
      setBunnyMood("idle");
    }, 1500);
  };

  const encourageWrong = (hintText, errorKey) => {
    playTone(210, 0.25);
    setStreak(0);
    setBunnyMood("hungry");
    setBunnyLine("Oopsie! I'm still hungry! Let's try again! 🥺");
    setErrorLog((prev) => ({ ...prev, [errorKey]: (prev[errorKey] || 0) + 1 }));
    speak(`Close one! ${hintText}`);
    setTimeout(() => setBunnyMood("idle"), 1500);
  };
// Send attempt to Backend API (POST /quiz/submit)
  const recordAttemptToBackend = async (questionType, isCorrect) => {
    const elapsedSec = Math.max(
      0.5,
      Number(((Date.now() - startTimeRef.current) / 1000).toFixed(2))
    );
    startTimeRef.current = Date.now(); // Reset timer for next question

    try {
      const result = await submitQuizAttempt({
        student_id: 1, // Later we'll pass logged-in student's real ID
        question_type: questionType,
        difficulty_level: 1,
        is_correct: isCorrect,
        response_time_sec: elapsedSec,
      });
      console.log("Saved to backend:", result);
    } catch (err) {
      console.error("Failed to save attempt:", err);
    }
  };

  // --- Mirror Flip ---
  const pair = MIRROR_PAIRS[pairIdx];
  const activeNum = flipAngle === 0 ? pair.base : pair.flipped;

  const doFlip = () => {
    playTone(580, 0.16);
    setFlipAngle(flipAngle === 0 ? 180 : 0);
    setShowHint(false);
    setMsg("Look closely! Which number is this right now?");
    speak("Magic flip! Which number is this right now?");
  };

  const checkMirror = (guess) => {
    setAttempts((a) => a + 1);
    if (guess === activeNum) {
      recordAttemptToBackend("number_sense", true);
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      setShowHint(false);
      setMsg(`✨ Correct! That's ${activeNum}! Pip got a treat!`);
      rewardBunny(`Correct! That is Number ${activeNum}!`, `${activeNum}`);
      setTimeout(() => {
        setPairIdx((i) => (i + 1) % MIRROR_PAIRS.length);
        setFlipAngle(Math.random() < 0.5 ? 0 : 180);
      }, 1700);
    } else {
      recordAttemptToBackend("number_sense", false);
      setShowHint(true);
      setMsg(`Oopsie! ${pair.hint}`);
      encourageWrong(pair.hint, pair.label);
    }
  };

  // --- Mystery Box ---
  const playBeats = () => {
    setMysteryRevealed(false);
    setBeats(0);
    const gap = slowMode ? 950 : 620;
    setMsg(slowMode ? "Listen slowly and count..." : "Listen and count the magic beats...");
    for (let i = 1; i <= mysteryNum; i++) {
      setTimeout(() => {
        playTone(460 + i * 75, 0.18);
        setBeats(i);
        setBoxPulse(true);
        setTimeout(() => setBoxPulse(false), 260);
      }, i * gap);
    }
  };

  const guessMystery = (num) => {
    setAttempts((a) => a + 1);
    if (num === mysteryNum) {
      recordAttemptToBackend("number_sense", true);
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      setMysteryRevealed(true);
      setMsg(`🎁 Yay! It was ${mysteryNum}! Pip got a treat!`);
      rewardBunny(`Yay! It was Number ${mysteryNum}!`, `${mysteryNum}`);
    } else {
      recordAttemptToBackend("number_sense", false);
      setMsg("Good try! Tap 'Play Magic Beats' (or Slow Mode) to count again!");
      encourageWrong("Tap Play Magic Beats and count again.", `Count ${mysteryNum}`);
    }
  };

  const nextMystery = () => {
    const pool = [1, 2, 3, 4, 5, 6].filter((n) => n !== mysteryNum);
    setMysteryNum(pool[Math.floor(Math.random() * pool.length)]);
    setMysteryRevealed(false);
    setBeats(0);
    setMsg("New box ready! Tap 'Play Magic Beats' to listen!");
  };

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 0;

  return (
    <div style={s.page}>
      <style>{`
        @keyframes fall {
          0% { transform: translateY(-20px); opacity: 1; }
          100% { transform: translateY(380px) rotate(320deg); opacity: 0; }
        }
        @keyframes jump {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-14px) scale(1.15); }
        }
        @keyframes popTreat {
          0% { transform: scale(0.3) translateY(30px); opacity: 0; }
          60% { transform: scale(1.3) translateY(-10px); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
      `}</style>

      <div style={s.topBar}>
        <button onClick={onBack} style={s.btn}>← Back to Home</button>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={() => setShowReport(true)} style={s.reportBtn}>📊 Progress</button>
          <button onClick={() => setSoundOn((v) => !v)} style={s.pill}>
            {soundOn ? "🔊 Sound ON" : "🔇 Sound OFF"}
          </button>
          <div style={s.hud}>⭐ {score} | 🔥 {streak} | 🍫 {treats.length}</div>
        </div>
      </div>

      {/* Pip the Bunny Reward + Wardrobe Bar */}
      <div style={s.bunnyBar}>
        <div style={{ fontSize: 54, animation: bunnyMood === "happy" ? "jump 0.45s ease infinite" : "none", position: "relative" }}>
          {activeAccessory && <span style={s.crown}>{activeAccessory.icon}</span>}
          🐰
          {flyingTreat && <span style={s.flyingTreat}>{flyingTreat}</span>}
        </div>
        <div style={{ textAlign: "left", flex: 1 }}>
          <div style={s.speechBubble}>{bunnyLine}</div>
          <div style={s.basket}>
            <strong>Wardrobe:</strong>{" "}
            {unlockedItems.length === 0 ? "Win 5 treats to unlock Party Cap 🎉" : unlockedItems.map((w) => w.icon).join(" ")}
            {nextUnlock && (
              <span style={{ marginLeft: 10, color: "#8f6b47", fontWeight: "bold" }}>
                ({treats.length}/{nextUnlock.min} to {nextUnlock.name} {nextUnlock.icon})
              </span>
            )}
          </div>
        </div>
      </div>

      <div style={s.modeBar}>
        <button
          onClick={() => { setMode("mirror"); setMsg("Flip the number and spot the difference!"); }}
          style={{ ...s.modeBtn, background: mode === "mirror" ? "#ffd54f" : "#fdf0cf" }}
        >
          🔄 Mirror Flip
        </button>
        <button
          onClick={() => { setMode("mystery"); setMsg("Tap 'Play Magic Beats' to hear the mystery number!"); }}
          style={{ ...s.modeBtn, background: mode === "mystery" ? "#ffd54f" : "#fdf0cf" }}
        >
          🎁 Mystery Box
        </button>
      </div>

      <div style={s.board}>
        {confetti.map((p) => (
          <div key={p.id} style={{
            position: "absolute", top: 0, left: `${p.left}%`, width: 11, height: 11,
            borderRadius: 3, background: p.color, animation: "fall 1.2s ease-in forwards", pointerEvents: "none"
          }} />
        ))}

        <div style={s.msgBox}>{msg}</div>

        {mode === "mirror" ? (
          <div>
            <div style={s.chipRow}>
              {MIRROR_PAIRS.map((p, i) => (
                <button
                  key={p.label}
                  onClick={() => { setPairIdx(i); setFlipAngle(0); setShowHint(false); }}
                  style={{ ...s.chip, background: pairIdx === i ? "#43a047" : "#fff", color: pairIdx === i ? "#fff" : "#4a3320" }}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div style={s.mirrorCard}>
              <div style={{
                fontSize: 118, fontWeight: "bold", fontFamily: "Georgia, serif",
                color: "#4a3320", transform: `rotate(${flipAngle}deg)`, transition: "transform 0.55s ease"
              }}>
                {pair.base}
              </div>
            </div>

            {showHint && <div style={s.hintCard}>💡 {pair.hint}</div>}
            <button onClick={doFlip} style={s.actionBtn}>🔄 Magic Flip!</button>

            <p style={s.prompt}>Which number is showing RIGHT NOW?</p>
            <div style={s.choiceRow}>
              <button onClick={() => checkMirror(pair.base)} style={s.stone}>{pair.base}</button>
              <button onClick={() => checkMirror(pair.flipped)} style={s.stone}>{pair.flipped}</button>
            </div>
          </div>
        ) : (
          <div>
            <div style={{
              ...s.mysteryCard,
              transform: boxPulse ? "scale(1.1)" : "scale(1)",
              boxShadow: boxPulse ? "0 0 28px rgba(255,213,79,0.95)" : "0 12px 24px rgba(0,0,0,0.12)"
            }}>
              <div style={{ fontSize: 82 }}>{mysteryRevealed ? mysteryNum : "🎁"}</div>
              <div style={{ fontWeight: "bold", color: "#4a3320", marginTop: 6 }}>
                {mysteryRevealed ? `It was Number ${mysteryNum}!` : beats > 0 ? "✨ ".repeat(beats) : "Listen closely..."}
              </div>
            </div>

            <div style={s.chipRow}>
              <button onClick={playBeats} style={s.actionBtn}>🎵 Play Magic Beats</button>
              <button
                onClick={() => setSlowMode((v) => !v)}
                style={{ ...s.pill, background: slowMode ? "#a5d6a7" : "#ffe082" }}
              >
                {slowMode ? "🐢 Slow: ON" : "🐢 Slow: OFF"}
              </button>
              <button onClick={nextMystery} style={s.btn}>Next Box →</button>
            </div>

            <div style={s.choiceRow}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button key={n} onClick={() => guessMystery(n)} style={s.stone}>{n}</button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Feature 2: Teacher / Parent Progress Report Popup */}
      {showReport && (
        <div style={s.overlay}>
          <div style={s.reportCard}>
            <h2 style={{ margin: "0 0 6px", color: "#4a3320" }}>📊 Student Progress Report</h2>
            <p style={{ margin: "0 0 18px", color: "#6d4c41", fontSize: 14 }}>
              Live Error-Pattern Tracking for Teachers & Parents
            </p>

            <div style={s.statsGrid}>
              <div style={s.statBox}><div style={s.statVal}>{accuracy}%</div><div style={s.statLbl}>Accuracy</div></div>
              <div style={s.statBox}><div style={s.statVal}>{score}</div><div style={s.statLbl}>Correct</div></div>
              <div style={s.statBox}><div style={s.statVal}>{attempts}</div><div style={s.statLbl}>Attempts</div></div>
              <div style={s.statBox}><div style={s.statVal}>{treats.length}</div><div style={s.statLbl}>Treats</div></div>
            </div>

            <div style={{ textAlign: "left", marginTop: 16 }}>
              <h4 style={{ margin: "0 0 6px", color: "#2e7d32" }}>✅ Strong Areas:</h4>
              <p style={{ margin: "0 0 12px", color: "#4a3320" }}>
                {Object.keys(strongLog).length === 0
                  ? "Play a round to see strong numbers!"
                  : Object.entries(strongLog).map(([k, v]) => `${k} (${v}x)`).join(", ")}
              </p>

              <h4 style={{ margin: "0 0 6px", color: "#e65100" }}>⚠️ Needs Practice (Error Patterns):</h4>
              <p style={{ margin: "0 0 16px", color: "#4a3320" }}>
                {Object.keys(errorLog).length === 0
                  ? "No mistakes yet — great job!"
                  : Object.entries(errorLog).map(([k, v]) => `${k} (${v}x)`).join(", ")}
              </p>
            </div>

            <button onClick={() => setShowReport(false)} style={s.actionBtn}>Close Report</button>
          </div>
        </div>
      )}
    </div>
  );
}

const s = {
  page: { minHeight: "100vh", background: "linear-gradient(180deg, #7ed6df, #c8ead8, #f7e9c6)", padding: 20, fontFamily: "'Segoe UI', sans-serif" },
  topBar: { maxWidth: 920, margin: "0 auto 12px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 },
  btn: { padding: "10px 18px", borderRadius: 14, border: "2.5px solid #8f6b47", background: "#fdf0cf", color: "#4a3320", fontWeight: "bold", cursor: "pointer" },
  reportBtn: { padding: "10px 16px", borderRadius: 14, border: "2.5px solid #2e7d32", background: "#c8e6c9", color: "#1b5e20", fontWeight: "bold", cursor: "pointer" },
  pill: { padding: "10px 16px", borderRadius: 14, border: "2.5px solid #8f6b47", background: "#ffe082", color: "#4a3320", fontWeight: "bold", cursor: "pointer" },
  hud: { background: "#fdf0cf", border: "2.5px solid #8f6b47", padding: "10px 16px", borderRadius: 14, color: "#4a3320", fontWeight: "bold" },
  bunnyBar: { maxWidth: 920, margin: "0 auto 14px", background: "#fff8e1", border: "3px solid #8f6b47", borderRadius: 22, padding: "12px 20px", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 8px 18px rgba(0,0,0,0.08)" },
  crown: { position: "absolute", top: -18, left: 10, fontSize: 24 },
  flyingTreat: { position: "absolute", top: 10, right: -22, fontSize: 30, animation: "popTreat 0.7s ease" },
  speechBubble: { fontWeight: "bold", color: "#4a3320", fontSize: 16, marginBottom: 4 },
  basket: { fontSize: 14, color: "#6d4c41" },
  modeBar: { display: "flex", justifyContent: "center", gap: 12, marginBottom: 14 },
  modeBtn: { padding: "12px 24px", borderRadius: 16, border: "2.5px solid #8f6b47", color: "#4a3320", fontWeight: "bold", fontSize: 16, cursor: "pointer" },
  board: { position: "relative", overflow: "hidden", maxWidth: 920, margin: "0 auto", background: "linear-gradient(180deg, #b8f2e6, #a5d6a7)", borderRadius: 30, padding: "26px 20px", border: "5px solid #8f6b47", boxShadow: "0 18px 40px rgba(74,51,32,0.2)", textAlign: "center" },
  msgBox: { display: "inline-block", background: "#fdf0cf", border: "2.5px solid #8f6b47", borderRadius: 16, padding: "10px 20px", fontWeight: "bold", color: "#4a3320", marginBottom: 18 },
  chipRow: { display: "flex", justifyContent: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" },
  chip: { padding: "8px 16px", borderRadius: 12, border: "2px solid #8f6b47", fontWeight: "bold", cursor: "pointer" },
  mirrorCard: { width: 190, height: 190, margin: "0 auto 14px", background: "#fdf6e3", border: "5px solid #8f6b47", borderRadius: 28, display: "flex", alignItems: "center", justifyContent: "center" },
  mysteryCard: { width: 250, minHeight: 175, margin: "0 auto 18px", background: "#fdf6e3", border: "5px solid #8f6b47", borderRadius: 28, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 14, transition: "all 0.2s ease" },
  hintCard: { maxWidth: 420, margin: "0 auto 14px", background: "#fff3e0", border: "2.5px solid #fb8c00", borderRadius: 14, padding: "10px 14px", fontWeight: "bold", color: "#e65100" },
  actionBtn: { padding: "12px 24px", borderRadius: 14, border: "none", background: "#43a047", color: "#fff", fontWeight: "bold", fontSize: 16, cursor: "pointer" },
  prompt: { fontWeight: "bold", color: "#4a3320", margin: "16px 0 10px" },
  choiceRow: { display: "flex", justifyContent: "center", gap: 14, flexWrap: "wrap", marginTop: 10 },
  stone: { width: 72, height: 72, borderRadius: "50%", border: "4px solid #fdf0cf", background: "linear-gradient(145deg, #8d6e63, #4e342e)", color: "#fff8dc", fontSize: 30, fontWeight: "bold", fontFamily: "Georgia, serif", cursor: "pointer" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 100 },
  reportCard: { background: "#fdf6e3", border: "5px solid #8f6b47", borderRadius: 26, padding: 26, maxWidth: 500, width: "100%", textAlign: "center", boxShadow: "0 20px 50px rgba(0,0,0,0.3)" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 },
  statBox: { background: "#fff", border: "2px solid #d4a359", borderRadius: 14, padding: 10 },
  statVal: { fontSize: 22, fontWeight: "bold", color: "#4a3320" },
  statLbl: { fontSize: 12, color: "#6d4c41", fontWeight: "600" }
};

export default NumberGame;