import { useRef, useState } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { speak, playChime, fireConfetti } from '../../utils/sound'

export default function NumberTraceGame({ targetCount = 4, onBack, onEarnCoin }) {
  const canvasRef = useRef(null)
  const isDrawing = useRef(false)
  const [strokeCount, setStrokeCount] = useState(0)
  const [won, setWon] = useState(false)

  const getPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return { x: clientX - rect.left, y: clientY - rect.top }
  }

  const startDraw = (e) => {
    isDrawing.current = true
    const ctx = canvasRef.current.getContext('2d')
    const { x, y } = getPos(e)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.strokeStyle = '#7c3aed'
    ctx.lineWidth = 18
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }

  const draw = (e) => {
    if (!isDrawing.current) return
    const ctx = canvasRef.current.getContext('2d')
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()

    if (!won) {
      setStrokeCount((c) => {
        const next = c + 1
        if (next === 15) {
          setWon(true)
          playChime(5)
          fireConfetti()
          speak(`Great tracing! That is the shape of ${targetCount}!`)
          if (onEarnCoin) onEarnCoin()
        }
        return next
      })
    }
  }

  const clearCanvas = () => {
    const ctx = canvasRef.current.getContext('2d')
    ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height)
    setStrokeCount(0)
    setWon(false)
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button type="button" onClick={onBack} style={backBtn}>
          <ArrowLeft size={16} /> Back to Games
        </button>

        <h2 style={titleStyle}>Trace & Draw {targetCount} ✍️</h2>
        <p style={subStyle}>
          {won
            ? `Awesome tracing! You earned a sparkle! ✨`
            : `Trace inside the dotted outline with your finger or mouse!`}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              position: 'relative',
              width: 240,
              height: 240,
              background: '#f8fafc',
              borderRadius: 26,
              border: won ? '4px solid #22c55e' : '4px dashed #a78bfa',
              overflow: 'hidden',
              touchAction: 'none',
              boxShadow: won ? '0 0 24px rgba(34,197,94,0.35)' : 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 175,
                fontWeight: 900,
                color: 'transparent',
                WebkitTextStroke: '4px #cbd5e1',
                pointerEvents: 'none',
                userSelect: 'none',
                lineHeight: 1,
              }}
            >
              {targetCount}
            </div>
            <canvas
              ref={canvasRef}
              width={240}
              height={240}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={() => (isDrawing.current = false)}
              onMouseLeave={() => (isDrawing.current = false)}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={() => (isDrawing.current = false)}
              style={{ position: 'relative', zIndex: 2, cursor: 'crosshair' }}
            />
          </div>

          <button type="button" onClick={clearCanvas} style={secondaryBtn}>
            <RotateCcw size={16} /> Clear & Trace Again
          </button>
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
  background: 'linear-gradient(135deg, #4c1d95, #6d28d9, #312e81)',
}
const cardStyle = {
  position: 'relative',
  background: '#ffffff',
  borderRadius: 28,
  padding: '28px 28px 32px',
  maxWidth: 500,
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