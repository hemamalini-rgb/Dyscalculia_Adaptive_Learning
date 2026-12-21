import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Volume2, RotateCcw, Home } from 'lucide-react'
import BalanceGame from './BalanceGame'
import CoachBuddy from './CoachBuddy'
import GameHub from './components/games/GameHub'
<<<<<<< HEAD
import { predictNextLevel } from './api'
=======
import Login from './components/games/Login'
import TeacherDashboard from './components/games/TeacherDashboard'
>>>>>>> 17da5fb43ea5a77a5e15bed3975fc347496fcc8b
import './App.css'

const playTone = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'pop') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(520, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12)
      gain.gain.setValueAtTime(0.22, ctx.currentTime)
      osc.start()
      osc.stop(ctx.currentTime + 0.15)
    } else if (type === 'wrong') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(240, ctx.currentTime)
      osc.frequency.linearRampToValueAtTime(170, ctx.currentTime + 0.18)
      gain.gain.setValueAtTime(0.18, ctx.currentTime)
      osc.start()
      osc.stop(ctx.currentTime + 0.2)
    } else if (type === 'win') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523.25, ctx.currentTime)
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1)
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2)
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.3)
      gain.gain.setValueAtTime(0.25, ctx.currentTime)
      osc.start()
      osc.stop(ctx.currentTime + 0.45)
    }
  } catch {
    // Ignore if blocked
  }
}

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const msg = new SpeechSynthesisUtterance(text)
    msg.rate = 0.9
    msg.pitch = 1.1
    window.speechSynthesis.speak(msg)
  }
}

const GoldStarIcon = ({ value, showDots }) => (
  <>
    <svg width="96" height="96" viewBox="0 0 100 100">
      <defs>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>
      <polygon
        points="50,5 63,34 95,38 71,60 77,92 50,76 23,92 29,60 5,38 37,34"
        fill="url(#goldGrad)"
        stroke="#f59e0b"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
    <div className="star-content">
      <span className="star-number" style={{ position: 'static', fontSize: showDots ? '1.5rem' : '2rem' }}>
        {value}
      </span>
      {showDots && (
        <div className="star-dots">
          {Array.from({ length: value }).map((_, i) => (
            <span key={i} className="mini-dot" />
          ))}
        </div>
      )}
    </div>
  </>
)

const STAR_POSITIONS = [
  { top: '12%', left: '14%' },
  { top: '34%', left: '26%' },
  { top: '58%', left: '12%' },
  { top: '65%', left: '34%' },
  { top: '20%', left: '52%' },
  { top: '48%', left: '49%' },
  { top: '68%', left: '66%' },
  { top: '34%', left: '72%' },
  { top: '15%', left: '84%' },
  { top: '52%', left: '85%' },
]

function createRoundStars(targetNum) {
  const pool = [targetNum, targetNum, targetNum]
  while (pool.length < 8) {
    const fake = Math.floor(Math.random() * 10) + 1
    if (fake !== targetNum) pool.push(fake)
  }
  const shuffledValues = pool.sort(() => Math.random() - 0.5)
  const shuffledPos = [...STAR_POSITIONS].sort(() => Math.random() - 0.5)
  return shuffledValues.map((value, idx) => ({
    id: `${targetNum}-${idx}-${Math.random()}`,
    value,
    top: shuffledPos[idx].top,
    left: shuffledPos[idx].left,
    popped: false,
    delay: idx * 0.25,
  }))
}

/* ==================== GAME 1: SPACE STARS (RANDOM NUMBER DISCOVERY) ==================== */
function SpaceGame({ onHome, onNextWorld, score, setScore, streak, setStreak }) {
  const [order, setOrder] = useState(() =>
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - 0.5)
  )
  const [stepIdx, setStepIdx] = useState(0)
  const target = order[stepIdx]

  const [stars, setStars] = useState(() => createRoundStars(order[0]))
  const [showDots, setShowDots] = useState(false)
  const [toast, setToast] = useState(null)
  const [coach, setCoach] = useState({ open: false, wrongCount: null, msg: '' })

  const [astroMood, setAstroMood] = useState('idle')
  const [astroMsg, setAstroMsg] = useState('Tap all glowing stars matching the target!')
  const [attempts, setAttempts] = useState(0)
  const [hits, setHits] = useState(0)
  const [roundStart, setRoundStart] = useState(Date.now())
  const [avgTime, setAvgTime] = useState(0)

  const bgStars = useMemo(
    () =>
      Array.from({ length: 48 }).map((_, i) => ({
        id: i,
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        size: Math.random() * 3 + 2,
        delay: `${Math.random() * 3}s`,
      })),
    []
  )

  const remaining = stars.filter((s) => s.value === target && !s.popped).length
  const accuracy = attempts === 0 ? 100 : Math.round((hits / attempts) * 100)

  useEffect(() => {
    speak(`Pop all stars with the number ${target}`)
  }, [target])

  const handleStarClick = (star) => {
    if (star.popped || coach.open) return
    const elapsed = (Date.now() - roundStart) / 1000
    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)

    if (star.value === target) {
      playTone('pop')
      const nextHits = hits + 1
      const nextStreak = streak + 1
      const earnedXP = nextStreak >= 3 ? 20 : 10

      setHits(nextHits)
      setScore((s) => s + earnedXP)
      setStreak(nextStreak)
      const nextAvg = Number(((avgTime * (nextHits - 1) + elapsed) / nextHits).toFixed(1))
      setAvgTime(nextAvg)
      setRoundStart(Date.now())

      setAstroMood('happy')
      setAstroMsg(nextStreak >= 3 ? 'WHOA! 2X COMBO! 🚀🔥' : `Awesome! Found ${target}!`)

      const updated = stars.map((s) => (s.id === star.id ? { ...s, popped: true } : s))
      setStars(updated)
      setToast({ text: `✨ Pop! +${earnedXP} XP`, type: 'good' })

      if (updated.filter((s) => s.value === target && !s.popped).length === 0) {
        playTone('win')
        confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 } })
        setAstroMsg('Galaxy Cleared! Next random number coming!')

        predictNextLevel({
          accuracy_rate: Number((nextHits / nextAttempts).toFixed(2)),
          avg_response_time: nextAvg,
          streak: nextStreak,
          current_level: 1,
        })
          .then((res) => {
            console.log('🤖 ML Prediction:', res)
            if (res.show_visual_hints) {
              setShowDots(true)
            }
            if (res.feedback) {
              setAstroMsg(res.feedback)
            }
          })
          .catch((err) => console.error('API Error:', err))

        setTimeout(() => {
          if (stepIdx + 1 < order.length) {
            const nextIdx = stepIdx + 1
            const nextNum = order[nextIdx]
            setStepIdx(nextIdx)
            setStars(createRoundStars(nextNum))
            setRoundStart(Date.now())
            setAstroMood('idle')
            setToast(null)
          } else {
            onNextWorld()
          }
        }, 1350)
      } else {
        setTimeout(() => setAstroMood('idle'), 700)
      }
    } else {
      playTone('wrong')
      setStreak(0)
      setAstroMood('oops')
      const msg = `Good try! That star is ${star.value}. We are looking for ${target}. Let's count to ${target} together!`
      setAstroMsg(`Oops! Let's learn with Coach Buddy!`)
      speak(msg)
      setCoach({ open: true, wrongCount: star.value, msg })
    }
  }

  return (
    <div className="space-world">
      {bgStars.map((st) => (
        <div
          key={st.id}
          className="bg-star"
          style={{ top: st.top, left: st.left, width: st.size, height: st.size, animationDelay: st.delay }}
        />
      ))}
      <div className="planet-left" />
      <div className="planet-right"><div className="planet-ring" /></div>

      <header className="top-bar-space">
        <div className="progress-numbers">
          <button className="icon-btn" onClick={onHome} title="Worlds"><Home size={18} /></button>
          {order.map((num, idx) => (
            <div
              key={num}
              className={`num-dot ${idx === stepIdx ? 'active' : idx < stepIdx ? 'done' : ''}`}
            >
              {idx <= stepIdx ? num : '?'}
            </div>
          ))}
        </div>
        <div className="top-actions">
          <button
            className={`hint-toggle-btn ${showDots ? 'active' : ''}`}
            onClick={() => setShowDots((d) => !d)}
            title="Show visual dots for dyscalculia support"
          >
            {showDots ? '● Dots ON' : '○ Dots Hint'}
          </button>
          <div className="hud-pill">⭐ {score} XP</div>
          <div className="hud-pill" style={{ background: '#ffedd5', borderColor: '#fb923c', color: '#9a3412' }}>
            🔥 {streak}
          </div>
          <button
            className="icon-btn"
            onClick={() => {
              const newOrder = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].sort(() => Math.random() - 0.5)
              setOrder(newOrder)
              setStepIdx(0)
              setStars(createRoundStars(newOrder[0]))
              setAttempts(0)
              setHits(0)
              setAvgTime(0)
              setRoundStart(Date.now())
            }}
            title="Restart"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      <div style={{ position: 'absolute', top: 82, right: 24, display: 'flex', gap: 10, zIndex: 20 }}>
        <div className="live-stat-badge">🎯 Accuracy: {accuracy}%</div>
        <div className="live-stat-badge">⏱ Avg: {avgTime}s</div>
      </div>

      {streak >= 3 && (
        <motion.div
          className="combo-banner"
          style={{ top: 132 }}
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
        >
          🔥 2X COMBO!
        </motion.div>
      )}

      <div className="instruction-pill">
        <span>Pop all stars with the number <strong>{target}</strong> ({remaining} left)</span>
        <button className="speak-mini" onClick={() => speak(`Pop all stars with the number ${target}`)}>
          <Volume2 size={20} />
        </button>
      </div>

      <main className="play-field">
        <AnimatePresence>
          {stars.map((star) => !star.popped && (
            <motion.button
              key={star.id}
              className="floating-star-btn"
              style={{ top: star.top, left: star.left }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, y: [0, -12, 0] }}
              exit={{ scale: 1.8, opacity: 0, rotate: 25 }}
              transition={{ y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: star.delay } }}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.85 }}
              onClick={() => handleStarClick(star)}
            >
              <GoldStarIcon value={star.value} showDots={showDots} />
            </motion.button>
          ))}
        </AnimatePresence>
      </main>

      <div className="buddy-box">
        <motion.div
          className="buddy-avatar"
          animate={
            astroMood === 'happy'
              ? { y: [0, -20, 0], rotate: [0, -10, 10, 0] }
              : astroMood === 'oops'
              ? { x: [0, -6, 6, 0] }
              : { y: [0, -5, 0] }
          }
          transition={{ duration: 0.6, repeat: astroMood === 'idle' ? Infinity : 1 }}
        >
          👨‍🚀
        </motion.div>
        <div className="buddy-speech" style={{ borderColor: '#a855f7' }}>
          {astroMsg}
        </div>
      </div>

      {toast && <div className={`bottom-toast ${toast.type === 'good' ? 'toast-good' : 'toast-warn'}`}>{toast.text}</div>}

      <CoachBuddy
        open={coach.open}
        onClose={() => {
          setCoach({ open: false, wrongCount: null, msg: '' })
          setAstroMood('idle')
          setAstroMsg('You got this! Find the matching star!')
        }}
        title="No worries! Let's learn together 🤖"
        message={coach.msg}
        targetCount={target}
        wrongCount={coach.wrongCount}
      />
    </div>
  )
}

/* ==================== GAME 2: BUNNY'S CARROT FARM ==================== */
function FarmGame({ onHome, onNextWorld, score, setScore, streak, setStreak }) {
  const [round, setRound] = useState(1)
  const [a, setA] = useState(2)
  const [b, setB] = useState(3)
  const [toast, setToast] = useState(null)
  const [coach, setCoach] = useState({ open: false, wrongCount: null, msg: '' })

  const targetSum = a + b

  const newRound = (nextR = round + 1) => {
    if (nextR > 10) {
      onNextWorld()
      return
    }
    const n1 = Math.floor(Math.random() * 4) + 1
    const n2 = Math.floor(Math.random() * 4) + 1
    setA(n1)
    setB(n2)
    setRound(nextR)
  }

  useEffect(() => {
    speak(`Help the bunny! What is ${a} plus ${b} carrots?`)
  }, [a, b])

  const pickAnswer = (num) => {
    if (coach.open) return
    if (num === targetSum) {
      playTone('win')
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } })
      setScore((s) => s + 15)
      setStreak((st) => st + 1)
      setToast({ text: `🥕 Yummy! ${a} + ${b} = ${targetSum} carrots!`, type: 'good' })
      setTimeout(() => {
        setToast(null)
        newRound()
      }, 1300)
    } else {
      playTone('wrong')
      setStreak(0)
      const msg = `Let's count the carrots together! ${a} plus ${b} makes ${targetSum}.`
      speak(msg)
      setCoach({ open: true, wrongCount: num, msg })
    }
  }

  return (
    <div className="farm-world">
      <div className="farm-sun" />
      <header className="top-bar-space">
        <div className="progress-numbers">
          <button className="icon-btn" onClick={onHome} title="Worlds"><Home size={18} /></button>
          <span style={{ fontWeight: 700, color: '#166534', marginLeft: 8 }}>🥕 Bunny's Carrot Farm • Q{round}/10</span>
        </div>
        <div className="top-actions">
          <div className="hud-pill">⭐ {score} XP</div>
          <div className="hud-pill" style={{ background: '#ffedd5', borderColor: '#fb923c', color: '#9a3412' }}>
            🔥 {streak}
          </div>
        </div>
      </header>

      <div className="instruction-pill" style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', borderColor: '#86efac' }}>
        <span>{a} 🥕 + {b} 🥕 = ?</span>
        <button className="speak-mini" onClick={() => speak(`What is ${a} plus ${b} carrots?`)}>
          <Volume2 size={20} />
        </button>
      </div>

      <div className="farm-stage">
        <div className="carrot-shelf">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
            <motion.button
              key={num}
              className="carrot-tile"
              whileHover={{ scale: 1.12 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => pickAnswer(num)}
            >
              <span style={{ fontSize: '1.1rem' }}>🥕</span>
              {num}
            </motion.button>
          ))}
        </div>

        <div className="bunny-scene">
          <motion.div
            className="bunny-char"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🐰
          </motion.div>
          <div className="wagon-box">
            <div className="wagon-items">{'🥕'.repeat(a)} + {'🥕'.repeat(b)}</div>
            <div className="wagon-wheels">
              <div className="wheel" />
              <div className="wheel" />
            </div>
          </div>
        </div>
      </div>

      {toast && <div className={`bottom-toast ${toast.type === 'good' ? 'toast-good' : 'toast-warn'}`}>{toast.text}</div>}

      <CoachBuddy
        open={coach.open}
        onClose={() => setCoach({ open: false, wrongCount: null, msg: '' })}
        title="Let's count the carrots! 🥕"
        message={coach.msg}
        targetCount={targetSum}
        wrongCount={coach.wrongCount}
      />
    </div>
  )
}

/* ==================== GAME 3: NUMBER TRAIN EXPRESS ==================== */
function TrainGame({ onHome, onNextWorld, score, setScore, streak, setStreak }) {
  const [round, setRound] = useState(1)
  const [step, setStep] = useState(2)
  const [start, setStart] = useState(2)
  const [missingIdx, setMissingIdx] = useState(2)
  const [filledValue, setFilledValue] = useState(null)
  const [isDriving, setIsDriving] = useState(false)
  const [buddyMood, setBuddyMood] = useState('idle')
  const [buddyMsg, setBuddyMsg] = useState('All aboard! Find the missing number!')
  const [toast, setToast] = useState(null)
  const [coach, setCoach] = useState({ open: false, wrongCount: null, msg: '' })

  const seq = [start, start + step, start + step * 2, start + step * 3]
  const answer = seq[missingIdx]

  const options = useMemo(() => {
    const set = new Set([answer])
    while (set.size < 4) {
      const candidate = answer + (Math.floor(Math.random() * 7) - 3)
      if (candidate > 0) set.add(candidate)
    }
    return Array.from(set).sort((x, y) => x - y)
  }, [answer])

  const nextTrain = () => {
    if (round >= 10) {
      onNextWorld()
      return
    }
    const newStep = Math.random() > 0.5 ? 2 : 1
    const newStart = Math.floor(Math.random() * 5) + 1
    setStep(newStep)
    setStart(newStart)
    setMissingIdx(Math.floor(Math.random() * 3) + 1)
    setFilledValue(null)
    setIsDriving(false)
    setBuddyMood('idle')
    setBuddyMsg(`New train! Look at the +${newStep} jump!`)
    setRound((r) => r + 1)
  }

  useEffect(() => {
    speak('Fill in the missing number on the train!')
  }, [round])

  const handleTile = (val) => {
    if (isDriving || filledValue !== null || coach.open) return

    if (val === answer) {
      playTone('win')
      confetti({ particleCount: 95, spread: 75, origin: { y: 0.6 } })
      const nextStreak = streak + 1
      const bonus = nextStreak >= 3 ? 30 : 15
      setScore((s) => s + bonus)
      setStreak(nextStreak)
      setFilledValue(val)
      setBuddyMood('happy')
      setBuddyMsg(nextStreak >= 3 ? 'WHOA! 2X COMBO! CHOO CHOO! 🔥' : 'Yay! Train is ready to go!')
      setToast({ text: `🚂 Choo Choo! +${bonus} XP!`, type: 'good' })

      setTimeout(() => setIsDriving(true), 350)
      setTimeout(() => {
        setToast(null)
        nextTrain()
      }, 1750)
    } else {
      playTone('wrong')
      setStreak(0)
      setBuddyMood('oops')
      const msg = `The train jumps by +${step} each time! So the missing bogie is ${answer}.`
      speak(msg)
      setCoach({ open: true, wrongCount: val, msg })
    }
  }

  return (
    <div className="train-world">
      <motion.div
        className="cloud"
        style={{ top: '12%', left: '-10%' }}
        animate={{ x: ['0vw', '120vw'] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
      >
        ☁️
      </motion.div>
      <motion.div
        className="cloud"
        style={{ top: '22%', left: '-15%', fontSize: '2.4rem' }}
        animate={{ x: ['0vw', '125vw'] }}
        transition={{ duration: 34, repeat: Infinity, ease: 'linear', delay: 5 }}
      >
        ☁️
      </motion.div>

      <div className="mountain-row">
        <div className="mountain" />
        <div className="mountain mountain-tall" />
        <div className="mountain" />
      </div>

      <header className="top-bar-space">
        <div className="progress-numbers">
          <button className="icon-btn" onClick={onHome} title="Worlds"><Home size={18} /></button>
          <span style={{ fontWeight: 700, color: '#1e3a8a', marginLeft: 8 }}>
            🚂 Number Train Express • Q{round}/10
          </span>
        </div>
        <div className="top-actions">
          <div className="hud-pill">⭐ {score} XP</div>
          <div className="hud-pill" style={{ background: '#ffedd5', borderColor: '#fb923c', color: '#9a3412' }}>
            🔥 {streak}
          </div>
        </div>
      </header>

      {streak >= 3 && (
        <motion.div
          className="combo-banner"
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
        >
          🔥 2X COMBO!
        </motion.div>
      )}

      <div className="instruction-pill" style={{ background: 'linear-gradient(135deg, #0284c7, #0369a1)', borderColor: '#7dd3fc' }}>
        <span>Pick the missing number!</span>
        <button className="speak-mini" onClick={() => speak('Fill in the missing number on the train!')}>
          <Volume2 size={20} />
        </button>
      </div>

      <div className="train-stage">
        <motion.div
          key={round}
          className="train-track"
          initial={{ x: '-90vw' }}
          animate={isDriving ? { x: '115vw' } : { x: 0 }}
          transition={
            isDriving
              ? { duration: 1.25, ease: 'easeIn' }
              : { type: 'spring', stiffness: 75, damping: 14 }
          }
        >
          {seq.map((num, i) => {
            const isMissing = i === missingIdx
            const showFilled = isMissing && filledValue !== null
            return (
              <div className="train-car" key={i}>
                <div className="train-roof" />
                <motion.div
                  className={`train-window ${isMissing && !showFilled ? 'empty' : ''} ${showFilled ? 'filled' : ''}`}
                  animate={showFilled ? { scale: [1, 1.25, 1] } : {}}
                >
                  {isMissing ? (showFilled ? filledValue : '?') : num}
                </motion.div>
              </div>
            )
          })}
          <div className="train-engine">
            <div className="train-roof" style={{ width: 90, left: 0 }} />
            <motion.span
              className="train-smoke"
              animate={{ y: [0, -28, -46], opacity: [0.9, 0.5, 0], scale: [0.8, 1.4, 1.8] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              💨
            </motion.span>
            🚂
          </div>
        </motion.div>

        <div className="tile-shelf">
          {options.map((num) => (
            <motion.button
              key={num}
              className="number-tile"
              whileHover={{ scale: 1.12, y: -6 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => handleTile(num)}
              disabled={isDriving || filledValue !== null}
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="buddy-box">
        <motion.div
          className="buddy-avatar"
          animate={
            buddyMood === 'happy'
              ? { y: [0, -18, 0], rotate: [0, -8, 8, 0] }
              : buddyMood === 'oops'
              ? { x: [0, -6, 6, 0] }
              : { y: [0, -4, 0] }
          }
          transition={{ duration: 0.6, repeat: buddyMood === 'idle' ? Infinity : 1 }}
        >
          🧑‍✈️
        </motion.div>
        <div className="buddy-speech">{buddyMsg}</div>
      </div>

      {toast && (
        <div className={`bottom-toast ${toast.type === 'good' ? 'toast-good' : 'toast-warn'}`}>
          {toast.text}
        </div>
      )}

      <CoachBuddy
        open={coach.open}
        onClose={() => {
          setCoach({ open: false, wrongCount: null, msg: '' })
          setBuddyMood('idle')
        }}
        title="Let's check the pattern! 🚂"
        message={coach.msg}
        targetCount={answer}
        wrongCount={coach.wrongCount}
      />
    </div>
  )
}

/* ==================== MAIN APP HUB (ADAPTIVE PROGRESSION) ==================== */
export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user')
    return saved ? JSON.parse(saved) : null
  })
  const [world, setWorld] = useState('hub')
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [demoUnlockAll, setDemoUnlockAll] = useState(false)

  const handleLogout = () => {
    localStorage.removeItem('user')
    setUser(null)
    setWorld('hub')
  }

  // 1. Not logged in? Show Login page
  if (!user) {
    return <Login onLoginSuccess={(data) => setUser(data)} />
  }

  // Check role safely (handles uppercase, spaces, or nested response)
  const role = (user?.role || user?.user?.role || '').toLowerCase().trim()

  // 2. Teacher logged in? Show Teacher Dashboard
  if (role === 'teacher') {
    return <TeacherDashboard user={user} onLogout={handleLogout} />
  }

  // 3. Student logged in? Show MathMagic Worlds
  const spaceDone = score >= 30
  const farmUnlocked = demoUnlockAll || spaceDone
  const farmDone = score >= 75
  const trainUnlocked = demoUnlockAll || farmDone
  const trainDone = score >= 120
  const balanceUnlocked = demoUnlockAll || trainDone

  if (world === 'space') {
    return (
      <SpaceGame
        onHome={() => setWorld('hub')}
        onNextWorld={() => setWorld('farm')}
        score={score}
        setScore={setScore}
        streak={streak}
        setStreak={setStreak}
      />
    )
  }
  if (world === 'farm') {
    return (
      <FarmGame
        onHome={() => setWorld('hub')}
        onNextWorld={() => setWorld('train')}
        score={score}
        setScore={setScore}
        streak={streak}
        setStreak={setStreak}
      />
    )
  }
  if (world === 'train') {
    return (
      <TrainGame
        onHome={() => setWorld('hub')}
        onNextWorld={() => setWorld('balance')}
        score={score}
        setScore={setScore}
        streak={streak}
        setStreak={setStreak}
      />
    )
  }
  if (world === 'balance') {
    return (
      <BalanceGame
        onHome={() => setWorld('hub')}
        onNextWorld={() => setWorld('coach-hub')}
        score={score}
        setScore={setScore}
        streak={streak}
        setStreak={setStreak}
      />
    )
  }
  if (world === 'coach-hub') {
    return <GameHub targetCount={4} onBackToApp={() => setWorld('hub')} />
  }

  return (
    <div className="hub-world">
      <span className="hub-sticker" style={{ top: '14%', left: '7%' }}>✨</span>
      <span className="hub-sticker" style={{ top: '20%', right: '8%', animationDelay: '1s' }}>🎈</span>
      <span className="hub-sticker" style={{ bottom: '18%', left: '6%', animationDelay: '2s' }}>🌈</span>
      <span className="hub-sticker" style={{ bottom: '24%', right: '10%', animationDelay: '0.5s' }}>⭐</span>

      <div style={{ position: 'absolute', top: 24, right: 28, display: 'flex', gap: 10, alignItems: 'center', zIndex: 20 }}>
        <div className="hud-pill" style={{ fontSize: '1.1rem' }}>
          👋 {user?.name || user?.user?.name || 'Student'} &nbsp;|&nbsp; ⭐ {score} XP &nbsp;|&nbsp; 🔥 {streak}
        </div>
        <button
          onClick={handleLogout}
          style={{
            padding: '8px 14px',
            borderRadius: 12,
            border: 'none',
            background: '#ef4444',
            color: '#fff',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          Logout
        </button>
      </div>

      <h1 className="hub-title">🚀 MathMagic Worlds</h1>
      <p className="hub-subtitle">Complete each level to unlock the next adventure!</p>

      <div className="path-bar">
        <span className={`path-step unlocked ${spaceDone ? 'done' : ''}`}>1. Discovery {spaceDone ? '✅' : '▶'}</span>
        <span>→</span>
        <span className={`path-step ${farmUnlocked ? 'unlocked' : ''} ${farmDone ? 'done' : ''}`}>2. Addition {farmDone ? '✅' : farmUnlocked ? '▶' : '🔒'}</span>
        <span>→</span>
        <span className={`path-step ${trainUnlocked ? 'unlocked' : ''} ${trainDone ? 'done' : ''}`}>3. Patterns {trainDone ? '✅' : trainUnlocked ? '▶' : '🔒'}</span>
        <span>→</span>
        <span className={`path-step ${balanceUnlocked ? 'unlocked' : ''}`}>4. Physics {balanceUnlocked ? '▶' : '🔒'}</span>
      </div>

      <div className="hub-grid">
        <div className="world-card wc-space" onClick={() => setWorld('space')}>
          {spaceDone && <span className="completed-badge">✅ Cleared</span>}
          <div className="wc-emoji">🌟</div>
          <h2>1. Space Stars</h2>
          <p>Number Discovery & Subitizing! (Earn 30 XP to unlock next)</p>
          <span className="wc-btn">Play ▶</span>
        </div>

        <div
          className={`world-card wc-farm ${!farmUnlocked ? 'locked' : ''}`}
          onClick={() => farmUnlocked && setWorld('farm')}
        >
          {!farmUnlocked && <span className="lock-badge">🔒 Need 30 XP</span>}
          {farmDone && <span className="completed-badge">✅ Cleared</span>}
          <div className="wc-emoji">🐰</div>
          <h2>2. Carrot Farm</h2>
          <p>Count & add yummy carrots in the wagon! (Earn 75 XP)</p>
          <span className="wc-btn">{farmUnlocked ? 'Play ▶' : 'Locked 🔒'}</span>
        </div>

        <div
          className={`world-card wc-train ${!trainUnlocked ? 'locked' : ''}`}
          onClick={() => trainUnlocked && setWorld('train')}
        >
          {!trainUnlocked && <span className="lock-badge">🔒 Need 75 XP</span>}
          {trainDone && <span className="completed-badge">✅ Cleared</span>}
          <div className="wc-emoji">🚂</div>
          <h2>3. Number Train</h2>
          <p>Fix the missing number pattern on the express! (Earn 120 XP)</p>
          <span className="wc-btn">{trainUnlocked ? 'Play ▶' : 'Locked 🔒'}</span>
        </div>

        <div
          className={`world-card wc-balance ${!balanceUnlocked ? 'locked' : ''}`}
          onClick={() => balanceUnlocked && setWorld('balance')}
        >
          {!balanceUnlocked && <span className="lock-badge">🔒 Need 120 XP</span>}
          <div className="wc-emoji">⚖️</div>
          <h2>4. Balance Scale Lab</h2>
          <p>Drop real physics weights to balance the seesaw!</p>
          <span className="wc-btn">{balanceUnlocked ? 'Play ▶' : 'Locked 🔒'}</span>
        </div>

        <div
          className="world-card wc-space"
          onClick={() => setWorld('coach-hub')}
        >
          <div className="wc-emoji">🎮</div>
          <h2>5. Coach Buddy Hub</h2>
          <p>Play 5 mini-games: Beats, Torch, Trace, Scale & Island!</p>
          <span className="wc-btn">Play ▶</span>
        </div>
      </div>

      <button className="demo-toggle-btn" onClick={() => setDemoUnlockAll((d) => !d)}>
        {demoUnlockAll ? '🔓 Demo Mode: All Unlocked' : '🔒 Panel Demo: Unlock All'}
      </button>
    </div>
  )
}