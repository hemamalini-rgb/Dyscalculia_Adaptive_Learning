import confetti from 'canvas-confetti'

/* ---------- Voice Helper ---------- */
export const speak = (text) => {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    const msg = new SpeechSynthesisUtterance(text)
    msg.rate = 0.85
    msg.pitch = 1.12
    window.speechSynthesis.speak(msg)
  }
}

/* ---------- Web Audio Musical Chime & Vibration ---------- */
export const playChime = (stepIndex = 0) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25]
    osc.type = 'sine'
    osc.frequency.setValueAtTime(notes[stepIndex % notes.length], ctx.currentTime)
    gain.gain.setValueAtTime(0.22, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.35)
    if (navigator.vibrate) navigator.vibrate(35)
  } catch {
    // Ignore audio errors if blocked
  }
}

/* ---------- Confetti Celebration Burst ---------- */
export const fireConfetti = () => {
  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
  })
}