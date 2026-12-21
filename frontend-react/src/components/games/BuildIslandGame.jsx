import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { speak, playChime, fireConfetti } from '../../utils/sound'

const ISLAND_ITEMS = [
  { id: 'tree', icon: '🌳', label: 'Tree', cost: 1 },
  { id: 'flower', icon: '🌸', label: 'Flowers', cost: 2 },
  { id: 'rabbit', icon: '🐇', label: 'Bunny', cost: 3 },
  { id: 'house', icon: '🏡', label: 'Magic House', cost: 5 },
]

export default function BuildIslandGame({ coins = 0, onSpendCoins, onBack }) {
  const [unlockedIsland, setUnlockedIsland] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('panda_island_items') || '[]')
    } catch {
      return []
    }
  })

  const buyIslandItem = (item) => {
    if (unlockedIsland.includes(item.id)) return
    if (coins >= item.cost) {
      const nextList = [...unlockedIsland, item.id]
      setUnlockedIsland(nextList)
      localStorage.setItem('panda_island_items', JSON.stringify(nextList))
      if (onSpendCoins) onSpendCoins(item.cost)
      playChime(7)
      fireConfetti()
      speak(`${item.label} added to your island!`)
    } else {
      speak(`Earn more bamboo coins to unlock ${item.label}!`)
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button type="button" onClick={onBack} style={backBtn}>
          <ArrowLeft size={16} /> Back to Games
        </button>

        <div style={coinBadge}>🎋 {coins}</div>

        <h2 style={titleStyle}>Build Your Island 🏝️</h2>
        <p style={subStyle}>
          Use Golden Bamboo (<strong>🎋 {coins}</strong>) to grow your magic island!
        </p>

        <div
          style={{
            background: 'linear-gradient(180deg, #bae6fd 0%, #7dd3fc 52%, #4ade80 52%, #22c55e 100%)',
            borderRadius: 24,
            padding: '28px 16px',
            minHeight: 190,
            marginBottom: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            flexWrap: 'wrap',
            fontSize: 48,
            border: '4px solid #38bdf8',
          }}
        >
          <span>🐼</span>
          {unlockedIsland.length === 0 && (
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: '#0f172a',
                background: 'rgba(255,255,255,0.8)',
                padding: '6px 12px',
                borderRadius: 12,
              }}
            >
              Empty island — unlock items below!
            </span>
          )}
          {ISLAND_ITEMS.filter((it) => unlockedIsland.includes(it.id)).map((it) => (
            <motion.span
              key={it.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            >
              {it.icon}
            </motion.span>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          {ISLAND_ITEMS.map((item) => {
            const owned = unlockedIsland.includes(item.id)
            const canAfford = coins >= item.cost
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => buyIslandItem(item)}
                style={{
                  padding: '10px 16px',
                  borderRadius: 14,
                  border: owned ? '2px solid #16a34a' : canAfford ? '2px solid #f59e0b' : '1px solid #cbd5e1',
                  background: owned ? '#dcfce7' : canAfford ? '#fef3c7' : '#f1f5f9',
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: owned ? 'default' : 'pointer',
                  color: '#1e293b',
                }}
              >
                {item.icon} {item.label} {owned ? '✓' : `(🎋${item.cost})`}
              </button>
            )
          })}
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
  background: 'linear-gradient(135deg, #0284c7, #0369a1, #15803d)',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 28,
  padding: '28px 28px 32px',
  maxWidth: 560,
  width: '100%',
  textAlign: 'center',
  boxShadow: '0 24px 60px rgba(0,0,0,0.4)',
  border: '4px solid #38bdf8',
}
const coinBadge = {
  position: 'absolute',
  top: 24,
  right: 24,
  padding: '6px 14px',
  borderRadius: 999,
  border: '2px solid #f59e0b',
  background: '#fef3c7',
  color: '#92400e',
  fontWeight: 800,
  fontSize: 14,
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
const titleStyle = { fontSize: 24, fontWeight: 900, margin: '4px 0 6px', color: '#0369a1' }
const subStyle = { fontSize: 15, color: '#64748b', margin: '0 0 18px' }