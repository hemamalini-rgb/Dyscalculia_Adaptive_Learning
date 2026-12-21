import { useState, useMemo } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { speak, playChime, fireConfetti } from '../../utils/sound'

export default function FlashlightWoodsGame({ targetCount = 4, onBack, onEarnCoin }) {
  const [light, setLight] = useState({ x: 200, y: 120 })
  const [found, setFound] = useState([])
  const [seed, setSeed] = useState(0)

  const items = useMemo(() => {
    const arr = []
    for (let i = 0; i < targetCount; i++) {
      arr.push({
        id: i,
        x: 15 + (((i * 29 + 12) + seed * 17) % 70),
        y: 20 + (((i * 37 + 15) + seed * 23) % 60),
      })
    }
    return arr
  }, [targetCount, seed])

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    setLight({ x: clientX - rect.left, y: clientY - rect.top })
  }

  const handleFind = (id) => {
    if (found.includes(id)) return
    const next = [...found, id]
    setFound(next)
    playChime(next.length - 1)
    speak(`${next.length}`)
    if (next.length === targetCount) {
      fireConfetti()
      speak(`You found all ${targetCount} hidden squirrels!`)
      if (onEarnCoin) onEarnCoin()
    }
  }

  const reset = () => {
    setFound([])
    setSeed((s) => s + 1)
  }

  const won = found.length === targetCount

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button type="button" onClick={onBack} style={backBtn}>
          <ArrowLeft size={16} /> Back to Games
        </button>

        <h2 style={titleStyle}>Flashlight Woods 🔦</h2>
        <p style={subStyle}>
          {won
            ? `Amazing! You found all ${targetCount} squirrels! ✨`
            : `Move the torch to find ${targetCount} hidden squirrels! (${found.length}/${targetCount})`}
        </p>

        <div
          onMouseMove={handleMove}
          onTouchMove={handleMove}
          style={{
            position: 'relative',
            height: 260,
            borderRadius: 22,
            overflow: 'hidden',
            background: 'linear-gradient(135deg, #14532d, #166534, #064e3b)',
            border: '3px solid #22c55e',
            marginBottom: 16,
            cursor: 'crosshair',
            touchAction: 'none',
          }}
        >
          {items.map((item) => {
            const isFound = found.includes(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFind(item.id)}
                style={{
                  position: 'absolute',
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: 'translate(-50%, -50%)',
                  fontSize: 32,
                  background: isFound ? 'rgba(250,204,21,0.35)' : 'transparent',
                  border: isFound ? '2px solid #facc15' : 'none',
                  borderRadius: '50%',
                  width: 50,
                  height: 50,
                  cursor: 'pointer',
                  zIndex: isFound ? 5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {isFound ? '✨' : '🐿️'}
              </button>
            )
          })}

          {!won && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `radial-gradient(circle 75px at ${light.x}px ${light.y}px, transparent 0%, rgba(5, 15, 10, 0.94) 100%)`,
                pointerEvents: 'none',
                zIndex: 3,
              }}
            />
          )}
        </div>

        <button type="button" onClick={reset} style={secondaryBtn}>
          <RotateCcw size={16} /> Play Again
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
  background: 'linear-gradient(135deg, #064e3b, #14532d, #0f172a)',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 28,
  padding: '28px 28px 32px',
  maxWidth: 560,
  width: '100%',
  textAlign: 'center',
  boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
  border: '4px solid #22c55e',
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
const titleStyle = { fontSize: 24, fontWeight: 900, margin: '4px 0 6px', color: '#14532d' }
const subStyle = { fontSize: 15, color: '#64748b', margin: '0 0 18px' }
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