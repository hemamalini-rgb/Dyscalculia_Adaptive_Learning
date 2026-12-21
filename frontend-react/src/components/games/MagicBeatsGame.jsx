import { useState } from 'react'
import { motion } from 'framer-motion'
import { Music, ArrowLeft, RotateCcw } from 'lucide-react'
import { speak, playChime, fireConfetti } from '../../utils/sound'

export default function MagicBeatsGame({ targetCount = 4, onBack, onEarnCoin }) {
  const [beatCount, setBeatCount] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [burst, setBurst] = useState(false)
  const [won, setWon] = useState(false)

  const handlePlayAll = () => {
    if (playing) return
    setPlaying(true)
    setBeatCount(0)
    setWon(false)
    let i = 0
    const interval = setInterval(() => {
      playChime(i)
      setBurst(true)
      setTimeout(() => setBurst(false), 180)
      i += 1
      setBeatCount(i)
      if (i >= targetCount) {
        clearInterval(interval)
        setPlaying(false)
        setWon(true)
        fireConfetti()
        speak(`That was ${targetCount} magical beats!`)
        if (onEarnCoin) onEarnCoin()
      }
    }, 520)
  }

  const handleSingleTap = () => {
    if (beatCount >= targetCount) return
    playChime(beatCount)
    setBurst(true)
    setTimeout(() => setBurst(false), 180)
    const next = beatCount + 1
    setBeatCount(next)
    speak(`${next}`)
    if (next === targetCount) {
      setWon(true)
      fireConfetti()
      speak(`Awesome! You tapped ${targetCount} magical beats!`)
      if (onEarnCoin) onEarnCoin()
    }
  }

  const reset = () => {
    setBeatCount(0)
    setWon(false)
    setPlaying(false)
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button type="button" onClick={onBack} style={backBtn}>
          <ArrowLeft size={16} /> Back to Games
        </button>

        <h2 style={titleStyle}>Magic Sound & Beats ♪</h2>
        <p style={subStyle}>
          Listen or tap to feel <strong>{targetCount}</strong> musical beats!
        </p>

        <div style={boxStyle}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
            {Array.from({ length: targetCount }).map((_, i) => {
              const lit = i < beatCount
              return (
                <motion.div
                  key={i}
                  animate={lit ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: lit ? 'linear-gradient(135deg, #facc15, #f97316)' : '#e2e8f0',
                    color: lit ? '#1e1b4b' : '#94a3b8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 900,
                    fontSize: 20,
                    boxShadow: lit ? '0 0 18px rgba(249,115,22,0.55)' : 'none',
                  }}
                >
                  {lit ? '♪' : '•'}
                </motion.div>
              )
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleSingleTap}
              disabled={won}
              style={{
                padding: '12px 22px',
                borderRadius: 16,
                border: 'none',
                background: won ? '#16a34a' : burst ? '#f97316' : '#6366f1',
                color: '#fff',
                fontWeight: 800,
                fontSize: 15,
                cursor: won ? 'default' : 'pointer',
              }}
            >
              {won ? 'Completed! ✨' : `Tap Beat (${beatCount}/${targetCount})`}
            </motion.button>

            <button type="button" onClick={handlePlayAll} disabled={playing} style={secondaryBtn}>
              <Music size={16} /> Auto Play
            </button>

            <button type="button" onClick={reset} style={secondaryBtn}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const pageStyle = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
  background: 'linear-gradient(135deg, #1e1b4b, #312e81, #4c1d95)',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 28,
  padding: '28px 28px 32px',
  maxWidth: 520,
  width: '100%',
  textAlign: 'center',
  boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
  border: '4px solid #a78bfa',
}
const backBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 12,
  border: '1px solid #cbd5e1',
  background: '#f8fafc',
  color: '#334155',
  fontWeight: 700,
  fontSize: 13,
  cursor: 'pointer',
  marginBottom: 14,
}
const titleStyle = { fontSize: 24, fontWeight: 900, margin: '4px 0 6px', color: '#4c1d95' }
const subStyle = { fontSize: 15, color: '#64748b', margin: '0 0 18px' }
const boxStyle = {
  background: '#eef2ff',
  border: '2px dashed #a5b4fc',
  borderRadius: 20,
  padding: '24px 16px',
}
const secondaryBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '11px 16px',
  borderRadius: 14,
  border: '2px solid #cbd5e1',
  background: '#ffffff',
  color: '#334155',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
}