import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { speak, playChime, fireConfetti } from '../../utils/sound'

export default function BalanceScaleGame({ targetCount = 4, onBack, onEarnCoin }) {
  const [apples, setApples] = useState(0)
  const [won, setWon] = useState(false)

  const diff = targetCount - apples
  const isBalanced = apples === targetCount
  const tilt = isBalanced ? 0 : Math.max(-14, Math.min(14, -diff * 4))

  const addApple = () => {
    const next = apples + 1
    setApples(next)
    playChime(next - 1)
    if (next === targetCount) {
      if (!won) {
        setWon(true)
        if (onEarnCoin) onEarnCoin()
      }
      fireConfetti()
      speak(`Balanced! ${targetCount} equals ${targetCount} apples!`)
    } else if (next < targetCount) {
      speak(`${next}. Need more apples!`)
    } else {
      speak(`Too heavy! Take one apple off.`)
    }
  }

  const removeApple = () => {
    if (apples === 0) return
    const next = apples - 1
    setApples(next)
    playChime(next)
    if (next === targetCount) {
      if (!won) {
        setWon(true)
        if (onEarnCoin) onEarnCoin()
      }
      fireConfetti()
      speak(`Perfect balance!`)
    }
  }

  const reset = () => {
    setApples(0)
    setWon(false)
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button type="button" onClick={onBack} style={backBtn}>
          <ArrowLeft size={16} /> Back to Games
        </button>

        <h2 style={titleStyle}>Magic Balance Scale ⚖️</h2>
        <p style={subStyle}>
          {isBalanced
            ? `Perfect balance! ${targetCount} = ${apples} apples ✨`
            : apples < targetCount
            ? 'Add more apples to balance the scale!'
            : 'Too heavy! Remove an apple!'}
        </p>

        <div
          style={{
            background: isBalanced ? '#f0fdf4' : '#fffbeb',
            border: `2px dashed ${isBalanced ? '#4ade80' : '#fcd34d'}`,
            borderRadius: 22,
            padding: '28px 18px',
            marginBottom: 18,
          }}
        >
          {/* Seesaw Bar */}
          <div style={{ position: 'relative', height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div
              animate={{ rotate: tilt }}
              transition={{ type: 'spring', stiffness: 180, damping: 14 }}
              style={{
                width: '88%',
                height: 12,
                borderRadius: 999,
                background: isBalanced ? '#16a34a' : '#78350f',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                position: 'relative',
              }}
            >
              {/* Left Pan: Target Number */}
              <div style={panStyle('#ede9fe', '#7c3aed')}>
                <span style={{ fontSize: 28, fontWeight: 900, color: '#4c1d95' }}>{targetCount}</span>
              </div>

              {/* Right Pan: Apples */}
              <div style={panStyle('#fee2e2', '#ef4444')}>
                <span style={{ fontSize: 16, lineHeight: 1.15, textAlign: 'center' }}>
                  {apples === 0 ? '0' : '🍎'.repeat(Math.min(apples, 6))}
                  {apples > 6 ? `+${apples - 6}` : ''}
                </span>
              </div>
            </motion.div>

            {/* Pivot Triangle */}
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                width: 0,
                height: 0,
                borderLeft: '16px solid transparent',
                borderRight: '16px solid transparent',
                borderBottom: `30px solid ${isBalanced ? '#16a34a' : '#92400e'}`,
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
            <button type="button" onClick={removeApple} style={secondaryBtn}>
              − Remove
            </button>
            <button
              type="button"
              onClick={addApple}
              style={{
                padding: '12px 22px',
                borderRadius: 16,
                border: 'none',
                background: '#ef4444',
                color: '#fff',
                fontWeight: 800,
                fontSize: 15,
                cursor: 'pointer',
              }}
            >
              + Add Apple 🍎
            </button>
          </div>
        </div>

        <button type="button" onClick={reset} style={secondaryBtn}>
          <RotateCcw size={16} /> Reset Scale
        </button>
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
  background: 'linear-gradient(135deg, #78350f, #b45309, #1e1b4b)',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 28,
  padding: '28px 28px 32px',
  maxWidth: 540,
  width: '100%',
  textAlign: 'center',
  boxShadow: '0 24px 60px rgba(0,0,0,0.42)',
  border: '4px solid #f59e0b',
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
const titleStyle = { fontSize: 24, fontWeight: 900, margin: '4px 0 6px', color: '#78350f' }
const subStyle = { fontSize: 15, color: '#64748b', margin: '0 0 18px' }
const panStyle = (bg, border) => ({
  width: 82,
  height: 62,
  borderRadius: 16,
  background: bg,
  border: `2px solid ${border}`,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: -50,
  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
  padding: 4,
})
const secondaryBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '11px 18px',
  borderRadius: 14,
  border: '2px solid #cbd5e1',
  background: '#ffffff',
  color: '#334155',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
}