import { useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, X, Gamepad2 } from 'lucide-react'
import GameHub from './components/games/GameHub'

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const msg = new SpeechSynthesisUtterance(text)
    msg.rate = 0.9
    msg.pitch = 1.1
    window.speechSynthesis.speak(msg)
  }
}

export default function CoachBuddy({
  open,
  onClose,
  title = "No worries! Let's learn together 🤖",
  message = '',
  targetCount = 4,
  wrongCount = null,
}) {
  const [showFullGames, setShowFullGames] = useState(false)

  if (!open) return null

  // Thappu panna udane "Play Mini-Games" click pannina
  // Full screen-la separate GameHub open aagum (same targetCount-oda!)
  if (showFullGames) {
    return (
      <div style={fullScreenOverlay}>
        <GameHub
          targetCount={targetCount}
          onBackToApp={() => {
            setShowFullGames(false)
            onClose()
          }}
        />
      </div>
    )
  }

  return (
    <div style={fullScreenOverlay}>
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={cardStyle}
      >
        <button
          type="button"
          onClick={onClose}
          style={closeBtn}
          title="Close"
        >
          <X size={20} />
        </button>

        <div style={{ fontSize: 64, marginBottom: 8 }}>🐼</div>
        <h2 style={titleStyle}>{title}</h2>
        <p style={msgStyle}>{message}</p>

        <button
          type="button"
          onClick={() => speak(message)}
          style={speakBtn}
        >
          <Volume2 size={18} /> Listen Again
        </button>

        {/* Visual Dot Comparison */}
        <div style={dotsBox}>
          {wrongCount !== null && (
            <div style={dotGroup}>
              <div style={{ fontWeight: 800, color: '#dc2626', marginBottom: 6 }}>
                You tapped: {wrongCount}
              </div>
              <div style={dotRow}>
                {Array.from({ length: Math.min(wrongCount, 12) }).map((_, i) => (
                  <span key={i} style={{ ...dot, background: '#fca5a5' }} />
                ))}
              </div>
            </div>
          )}

          <div style={dotGroup}>
            <div style={{ fontWeight: 800, color: '#16a34a', marginBottom: 6 }}>
              Target number: {targetCount}
            </div>
            <div style={dotRow}>
              {Array.from({ length: Math.min(targetCount, 12) }).map((_, i) => (
                <span key={i} style={{ ...dot, background: '#4ade80' }} />
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={btnRow}>
          <button
            type="button"
            onClick={() => setShowFullGames(true)}
            style={gamesBtn}
          >
            <Gamepad2 size={20} /> Practice {targetCount} in Mini-Games
          </button>

          <button
            type="button"
            onClick={onClose}
            style={tryAgainBtn}
          >
            Try Again ↺
          </button>
        </div>
      </motion.div>
    </div>
  )
}

const fullScreenOverlay = {
  position: 'fixed',
  inset: 0,
  zIndex: 9999,
  background: 'linear-gradient(135deg, #0f172a, #1e1b4b, #312e81)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  overflowY: 'auto',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 32,
  padding: '36px 32px',
  maxWidth: 600,
  width: '92%',
  textAlign: 'center',
  boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
  border: '4px solid #a78bfa',
}
const closeBtn = {
  position: 'absolute',
  top: 18,
  right: 18,
  width: 38,
  height: 38,
  borderRadius: '50%',
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}
const titleStyle = { fontSize: 26, fontWeight: 900, color: '#1e1b4b', margin: '0 0 10px' }
const msgStyle = { fontSize: 16, color: '#475569', margin: '0 0 16px', lineHeight: 1.5 }
const speakBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '8px 16px',
  borderRadius: 999,
  border: '2px solid #8b5cf6',
  background: '#f5f3ff',
  color: '#6d28d9',
  fontWeight: 800,
  fontSize: 14,
  cursor: 'pointer',
  marginBottom: 20,
}
const dotsBox = {
  display: 'flex',
  justifyContent: 'center',
  gap: 18,
  flexWrap: 'wrap',
  background: '#f8fafc',
  borderRadius: 20,
  padding: '18px 16px',
  marginBottom: 24,
  border: '2px dashed #cbd5e1',
}
const dotGroup = { minWidth: 160 }
const dotRow = { display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }
const dot = { width: 18, height: 18, borderRadius: '50%', display: 'inline-block' }
const btnRow = { display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }
const gamesBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '14px 24px',
  borderRadius: 16,
  border: 'none',
  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  color: '#ffffff',
  fontWeight: 900,
  fontSize: 16,
  cursor: 'pointer',
  boxShadow: '0 10px 24px rgba(99,102,241,0.35)',
}
const tryAgainBtn = {
  padding: '14px 22px',
  borderRadius: 16,
  border: '2px solid #cbd5e1',
  background: '#ffffff',
  color: '#334155',
  fontWeight: 800,
  fontSize: 15,
  cursor: 'pointer',
}