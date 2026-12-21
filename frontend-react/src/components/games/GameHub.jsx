import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import MagicBeatsGame from './MagicBeatsGame'
import FlashlightWoodsGame from './FlashlightWoodsGame'
import NumberTraceGame from './NumberTraceGame'
import BalanceScaleGame from './BalanceScaleGame'
import BuildIslandGame from './BuildIslandGame'

const GAMES = [
  { id: 'beats', title: 'Magic Beats', desc: 'Tap & listen to musical beats', icon: '♪', color: '#6366f1', bg: '#eef2ff' },
  { id: 'torch', title: 'Flashlight Woods', desc: 'Find hidden squirrels with a torch', icon: '🔦', color: '#16a34a', bg: '#f0fdf4' },
  { id: 'trace', title: 'Number Trace', desc: 'Draw & feel the shape of numbers', icon: '✍️', color: '#7c3aed', bg: '#f5f3ff' },
  { id: 'scale', title: 'Balance Scale', desc: 'Add apples to balance the number', icon: '⚖️', color: '#d97706', bg: '#fffbeb' },
  { id: 'island', title: 'Build Your Island', desc: 'Spend bamboo coins on rewards', icon: '🏝️', color: '#0284c7', bg: '#f0f9ff' },
]

export default function GameHub({ targetCount = 4, onBackToApp }) {
  const [activeGame, setActiveGame] = useState(null)
  const [coins, setCoins] = useState(() => {
    try {
      return Number(localStorage.getItem('panda_bamboo_coins') || 0)
    } catch {
      return 0
    }
  })

  useEffect(() => {
    localStorage.setItem('panda_bamboo_coins', String(coins))
  }, [coins])

  const handleEarnCoin = () => setCoins((c) => c + 1)
  const handleSpendCoins = (cost) => setCoins((c) => Math.max(0, c - cost))

  if (activeGame === 'beats') {
    return <MagicBeatsGame targetCount={targetCount} onBack={() => setActiveGame(null)} onEarnCoin={handleEarnCoin} />
  }
  if (activeGame === 'torch') {
    return <FlashlightWoodsGame targetCount={targetCount} onBack={() => setActiveGame(null)} onEarnCoin={handleEarnCoin} />
  }
  if (activeGame === 'trace') {
    return <NumberTraceGame targetCount={targetCount} onBack={() => setActiveGame(null)} onEarnCoin={handleEarnCoin} />
  }
  if (activeGame === 'scale') {
    return <BalanceScaleGame targetCount={targetCount} onBack={() => setActiveGame(null)} onEarnCoin={handleEarnCoin} />
  }
  if (activeGame === 'island') {
    return <BuildIslandGame coins={coins} onSpendCoins={handleSpendCoins} onBack={() => setActiveGame(null)} />
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={headerStyle}>
          {onBackToApp && (
            <button type="button" onClick={onBackToApp} style={backBtn}>
              <ArrowLeft size={16} /> Back
            </button>
          )}
          <div style={coinBadge}>🎋 {coins} Bamboo</div>
        </div>

        <h1 style={titleStyle}>Coach Buddy Game Hub 🎮</h1>
        <p style={subStyle}>Pick any mini-game to practice the number <strong>{targetCount}</strong> and earn Golden Bamboo!</p>

        <div style={gridStyle}>
          {GAMES.map((game) => (
            <motion.button
              key={game.id}
              type="button"
              whileHover={{ scale: 1.04, y: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setActiveGame(game.id)}
              style={{
                ...cardStyle,
                background: game.bg,
                border: `3px solid ${game.color}`,
              }}
            >
              <div style={{ fontSize: 42, marginBottom: 10 }}>{game.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: game.color, marginBottom: 4 }}>
                {game.title}
              </div>
              <div style={{ fontSize: 13, color: '#475569', fontWeight: 600 }}>
                {game.desc}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  )
}

const pageStyle = {
  minHeight: '100vh',
  padding: '28px 20px',
  background: 'linear-gradient(135deg, #0f172a, #1e1b4b, #312e81)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}
const containerStyle = {
  maxWidth: 820,
  width: '100%',
  textAlign: 'center',
}
const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 16,
}
const backBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  padding: '8px 14px',
  borderRadius: 12,
  border: '1px solid rgba(255,255,255,0.25)',
  background: 'rgba(255,255,255,0.12)',
  color: '#ffffff',
  fontWeight: 700,
  fontSize: 14,
  cursor: 'pointer',
}
const coinBadge = {
  marginLeft: 'auto',
  padding: '8px 16px',
  borderRadius: 999,
  border: '2px solid #f59e0b',
  background: '#fef3c7',
  color: '#92400e',
  fontWeight: 900,
  fontSize: 15,
}
const titleStyle = { fontSize: 32, fontWeight: 900, color: '#ffffff', margin: '0 0 8px' }
const subStyle = { fontSize: 16, color: '#cbd5e1', margin: '0 0 28px' }
const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  gap: 18,
}
const cardStyle = {
  borderRadius: 24,
  padding: '24px 18px',
  cursor: 'pointer',
  textAlign: 'center',
  boxShadow: '0 14px 30px rgba(0,0,0,0.28)',
}