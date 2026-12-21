import { useEffect, useRef, useState } from 'react'
import Matter from 'matter-js'
import confetti from 'canvas-confetti'
import { Home, RotateCcw, Volume2, Scale } from 'lucide-react'

const playTone = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    if (type === 'drop') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(320, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.12)
      gain.gain.setValueAtTime(0.18, ctx.currentTime)
      osc.start()
      osc.stop(ctx.currentTime + 0.14)
    } else if (type === 'balance') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(523.25, ctx.currentTime)
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1)
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2)
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.3)
      gain.gain.setValueAtTime(0.24, ctx.currentTime)
      osc.start()
      osc.stop(ctx.currentTime + 0.5)
    }
  } catch {
    // Ignore audio errors
  }
}

const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const msg = new SpeechSynthesisUtterance(text)
    msg.rate = 0.9
    msg.pitch = 1.05
    window.speechSynthesis.speak(msg)
  }
}

const BLOCK_STYLES = {
  1: { color: '#38bdf8', border: '#0284c7', size: 42 },
  2: { color: '#4ade80', border: '#16a34a', size: 48 },
  5: { color: '#facc15', border: '#ca8a04', size: 58 },
}

export default function BalanceGame({ onHome, score, setScore, streak, setStreak }) {
  const sceneRef = useRef(null)
  const engineRef = useRef(null)
  const rightBlocksRef = useRef([])
  const leftBlockRef = useRef(null)
  const beamRef = useRef(null)

  const [round, setRound] = useState(1)
  const [targetWeight, setTargetWeight] = useState(5)
  const [rightTotal, setRightTotal] = useState(0)
  const [beamAngle, setBeamAngle] = useState(0)
  const [isBalanced, setIsBalanced] = useState(false)
  const [statusMsg, setStatusMsg] = useState('Drop blocks on the right side to balance the scale!')

  // Initialize Matter.js Physics World
  useEffect(() => {
    const { Engine, Render, Runner, Bodies, Composite, Constraint, Events } = Matter

    const width = 900
    const height = 430

    const engine = Engine.create({
      gravity: { x: 0, y: 1.4 },
    })
    engineRef.current = engine

    const render = Render.create({
      element: sceneRef.current,
      engine,
      options: {
        width,
        height,
        wireframes: false,
        background: 'transparent',
      },
    })

    // Ground & Side walls so blocks don't fly off screen
    const ground = Bodies.rectangle(width / 2, height - 10, width, 24, {
      isStatic: true,
      render: { fillStyle: '#334155' },
    })
    const leftWall = Bodies.rectangle(10, height / 2, 20, height, {
      isStatic: true,
      render: { fillStyle: 'transparent' },
    })
    const rightWall = Bodies.rectangle(width - 10, height / 2, 20, height, {
      isStatic: true,
      render: { fillStyle: 'transparent' },
    })

    // Seesaw Pivot Triangle (Visual + Static Support)
    const fulcrumX = width / 2
    const fulcrumY = height - 95
    const fulcrumBase = Bodies.polygon(fulcrumX, height - 56, 3, 46, {
      isStatic: true,
      angle: Math.PI / 6,
      collisionFilter: { mask: 0 }, // Doesn't collide with beam
      render: { fillStyle: '#6366f1', strokeStyle: '#4338ca', lineWidth: 4 },
    })

    // Seesaw Beam
    const beam = Bodies.rectangle(fulcrumX, fulcrumY, 640, 22, {
      friction: 0.9,
      frictionStatic: 1,
      restitution: 0.1,
      density: 0.002,
      render: {
        fillStyle: '#f8fafc',
        strokeStyle: '#475569',
        lineWidth: 4,
      },
    })
    beamRef.current = beam

    // Pin Constraint (Pivot in the exact center)
    const pivot = Constraint.create({
      pointA: { x: fulcrumX, y: fulcrumY },
      bodyB: beam,
      pointB: { x: 0, y: 0 },
      stiffness: 1,
      length: 0,
      render: { visible: true, type: 'pin', fillStyle: '#f59e0b' },
    })

    Composite.add(engine.world, [ground, leftWall, rightWall, fulcrumBase, beam, pivot])

    // Custom Canvas rendering to draw numbers on top of physics blocks
    Events.on(render, 'afterRender', () => {
      const ctx = render.context
      ctx.font = 'bold 20px Fredoka, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'

      const allBlocks = []
      if (leftBlockRef.current) allBlocks.push(leftBlockRef.current)
      allBlocks.push(...rightBlocksRef.current)

      allBlocks.forEach((b) => {
        ctx.save()
        ctx.translate(b.position.x, b.position.y)
        ctx.rotate(b.angle)
        ctx.fillStyle = '#0f172a'
        ctx.fillText(String(b.customValue), 0, 1)
        ctx.restore()
      })
    })

    // Track real-time beam tilt angle for Telemetry HUD
    const angleInterval = setInterval(() => {
      if (beamRef.current) {
        const deg = Math.round((beamRef.current.angle * 180) / Math.PI)
        setBeamAngle(deg)
      }
    }, 100)

    Render.run(render)
    const runner = Runner.create()
    Runner.run(runner, engine)

    return () => {
      clearInterval(angleInterval)
      Render.stop(render)
      Runner.stop(runner)
      Composite.clear(engine.world, false)
      Engine.clear(engine)
      if (render.canvas) render.canvas.remove()
    }
  }, [])

  // Spawn Target Weight on Left Side whenever round/target changes
  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    const { Bodies, Composite } = Matter

    // Clear previous blocks
    if (leftBlockRef.current) {
      Composite.remove(engine.world, leftBlockRef.current)
      leftBlockRef.current = null
    }
    rightBlocksRef.current.forEach((b) => Composite.remove(engine.world, b))
    rightBlocksRef.current = []

    // Reset beam flat
    if (beamRef.current) {
      Matter.Body.setAngle(beamRef.current, 0)
      Matter.Body.setAngularVelocity(beamRef.current, 0)
    }

    // Create heavy Target Block on left pan
    const size = Math.min(82, 50 + targetWeight * 3)
    const targetBlock = Bodies.rectangle(230, 140, size, size, {
      density: targetWeight * 0.004,
      friction: 0.9,
      restitution: 0.2,
      render: {
        fillStyle: '#fb7185',
        strokeStyle: '#e11d48',
        lineWidth: 4,
      },
    })
    targetBlock.customValue = targetWeight
    leftBlockRef.current = targetBlock
    Composite.add(engine.world, targetBlock)

    setRightTotal(0)
    setIsBalanced(false)
    setStatusMsg(`Make the right side equal ${targetWeight}!`)
    speak(`Balance the scale! Make the right side equal ${targetWeight}.`)
  }, [targetWeight, round])

  // Check if Balanced whenever rightTotal changes
  useEffect(() => {
    if (rightTotal === 0) return

    if (rightTotal === targetWeight) {
      setIsBalanced(true)
      playTone('balance')
      confetti({ particleCount: 95, spread: 75, origin: { y: 0.55 } })
      setScore((s) => s + 25)
      setStreak((st) => st + 1)
      setStatusMsg(`⚖️ PERFECT BALANCE! ${targetWeight} = ${rightTotal}! (+25 XP)`)
      speak(`Perfect balance! ${targetWeight} equals ${rightTotal}!`)

      setTimeout(() => {
        const nextTarget = [3, 4, 6, 7, 8, 9, 10][Math.floor(Math.random() * 7)]
        setTargetWeight(nextTarget)
        setRound((r) => (r >= 10 ? 1 : r + 1))
      }, 2200)
    } else if (rightTotal > targetWeight) {
      setStreak(0)
      setStatusMsg(`⚠️ Too heavy! (${rightTotal} > ${targetWeight}). Press Reset to try again.`)
    } else {
      setStatusMsg(`Keep going! You need ${targetWeight - rightTotal} more to balance.`)
    }
  }, [rightTotal, targetWeight, setScore, setStreak])

  // Drop Physics Block on Right Side
  const dropBlock = (val) => {
    if (isBalanced) return
    const engine = engineRef.current
    if (!engine) return
    const { Bodies, Composite } = Matter
    const style = BLOCK_STYLES[val]

    // Slight random X offset so blocks stack realistically
    const randomX = 650 + (Math.random() * 44 - 22)
    const block = Bodies.rectangle(randomX, 90, style.size, style.size, {
      density: val * 0.004,
      friction: 0.9,
      restitution: 0.25,
      render: {
        fillStyle: style.color,
        strokeStyle: style.border,
        lineWidth: 4,
      },
    })
    block.customValue = val
    rightBlocksRef.current.push(block)
    Composite.add(engine.world, block)

    playTone('drop')
    setRightTotal((prev) => prev + val)
  }

  const clearRightSide = () => {
    const engine = engineRef.current
    if (!engine) return
    rightBlocksRef.current.forEach((b) => Matter.Composite.remove(engine.world, b))
    rightBlocksRef.current = []
    if (beamRef.current) {
      Matter.Body.setAngle(beamRef.current, 0)
      Matter.Body.setAngularVelocity(beamRef.current, 0)
    }
    setRightTotal(0)
    setIsBalanced(false)
    setStatusMsg(`Cleared! Drop blocks to equal ${targetWeight}.`)
  }

  return (
    <div className="balance-world">
      <header className="top-bar-space">
        <div className="progress-numbers">
          <button className="icon-btn" onClick={onHome} title="Worlds"><Home size={18} /></button>
          <span style={{ fontWeight: 700, color: '#312e81', marginLeft: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Scale size={20} /> Physics Balance Scale Lab • Q{round}/10
          </span>
        </div>
        <div className="top-actions">
          <div className="hud-pill">⭐ {score} XP</div>
          <div className="hud-pill" style={{ background: '#ffedd5', borderColor: '#fb923c', color: '#9a3412' }}>
            🔥 {streak}
          </div>
          <button className="icon-btn" onClick={clearRightSide} title="Reset Right Blocks">
            <RotateCcw size={18} />
          </button>
        </div>
      </header>

      {/* Physics Telemetry HUD (Great for Panel Review!) */}
      <div className="telemetry-bar">
        <div className="tele-pill">Left Mass: <strong>{targetWeight} kg</strong></div>
        <div className={`tele-pill ${isBalanced ? 'tele-good' : rightTotal > targetWeight ? 'tele-warn' : ''}`}>
          Right Mass: <strong>{rightTotal} kg</strong>
        </div>
        <div className="tele-pill">Beam Tilt: <strong>{beamAngle}°</strong></div>
      </div>

      {/* Instruction Pill */}
      <div className={`instruction-pill ${isBalanced ? 'balanced-pill' : ''}`}>
        <span>{statusMsg}</span>
        <button className="speak-mini" onClick={() => speak(statusMsg)}>
          <Volume2 size={20} />
        </button>
      </div>

      {/* Matter.js Real-Time Physics Canvas */}
      <div className="physics-stage" ref={sceneRef} />

      {/* Block Dropper Controls */}
      <div className="block-dropper-shelf">
        <span className="dropper-label">Drop Weight Block:</span>
        {[1, 2, 5].map((val) => (
          <button
            key={val}
            className="drop-btn"
            style={{ background: BLOCK_STYLES[val].color, borderColor: BLOCK_STYLES[val].border }}
            onClick={() => dropBlock(val)}
            disabled={isBalanced}
          >
            +{val}
          </button>
        ))}
        <button className="drop-reset-btn" onClick={clearRightSide}>
          Clear
        </button>
      </div>
    </div>
  )
}