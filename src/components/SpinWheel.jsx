// src/components/SpinWheel.jsx
import { useState, useRef, useEffect } from 'react'

export function SpinWheel({ tasks }) {
  const canvasRef   = useRef(null)
  const [spinning, setSpinning]   = useState(false)
  const [result, setResult]       = useState(null)
  const [showPopup, setShowPopup] = useState(false)
  const angleRef = useRef(0)
  const rafRef   = useRef(null)

  const available = tasks.filter(t => !t.done)

  // Palette — warm but distinct
  const COLORS = [
    '#e8d5b7', '#c8dfc8', '#d4c5e2', '#f0d4c0',
    '#c5d8e8', '#e2c5c5', '#d8e8c5', '#e8e0c5',
  ]

  useEffect(() => {
    draw(angleRef.current)
  }, [tasks])

  function draw(angle) {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2
    const r  = Math.min(cx, cy) - 6

    ctx.clearRect(0, 0, W, H)

    if (available.length === 0) {
      ctx.fillStyle = '#e8e0c5'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#888'
      ctx.font = '13px DM Sans, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('Add tasks first', cx, cy)
      return
    }

    const slice = (Math.PI * 2) / available.length

    available.forEach((task, i) => {
      const start = angle + i * slice
      const end   = start + slice

      // Slice fill
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, r, start, end)
      ctx.closePath()
      ctx.fillStyle = COLORS[i % COLORS.length]
      ctx.fill()
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.stroke()

      // Label
      const mid   = start + slice / 2
      const maxLen = 14
      const label = task.text.length > maxLen
        ? task.text.slice(0, maxLen) + '…'
        : task.text
      const tr = r * 0.62
      const tx = cx + Math.cos(mid) * tr
      const ty = cy + Math.sin(mid) * tr

      ctx.save()
      ctx.translate(tx, ty)
      ctx.rotate(mid + Math.PI / 2)
      ctx.fillStyle = '#444'
      ctx.font = `500 11px DM Sans, sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, 0, 0)
      ctx.restore()
    })

    // Centre circle
    ctx.beginPath()
    ctx.arc(cx, cy, 18, 0, Math.PI * 2)
    ctx.fillStyle = '#fff'
    ctx.fill()
    ctx.strokeStyle = '#ddd'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Pointer (top)
    const pw = 12
    ctx.beginPath()
    ctx.moveTo(cx - pw / 2, 4)
    ctx.lineTo(cx + pw / 2, 4)
    ctx.lineTo(cx, 22)
    ctx.closePath()
    ctx.fillStyle = '#555'
    ctx.fill()
  }

  function spin() {
    if (spinning || available.length === 0) return
    setSpinning(true)
    setResult(null)
    setShowPopup(false)

    const extraSpins  = (5 + Math.floor(Math.random() * 5)) * Math.PI * 2
    const targetAngle = angleRef.current + extraSpins + Math.random() * Math.PI * 2
    const duration    = 3000 + Math.random() * 1000
    const start       = performance.now()
    const startAngle  = angleRef.current

    function easeOut(t) {
      return 1 - Math.pow(1 - t, 3)
    }

    function frame(now) {
      const elapsed = now - start
      const t = Math.min(elapsed / duration, 1)
      angleRef.current = startAngle + (targetAngle - startAngle) * easeOut(t)
      draw(angleRef.current)

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame)
      } else {
        setSpinning(false)
        // Figure out which slice the pointer (top = -π/2) is pointing at
        const slice       = (Math.PI * 2) / available.length
        const normalized  = (((-Math.PI / 2) - angleRef.current) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)
        const idx         = Math.floor(normalized / slice) % available.length
        setResult(available[idx])
        setShowPopup(true)
      }
    }

    rafRef.current = requestAnimationFrame(frame)
  }

  return (
    <div className="wheel-section">
      <div className="section-label" style={{ marginBottom: 8 }}>spin the wheel</div>
      <p className="anchors-note" style={{ marginBottom: 12 }}>
        Can't decide what to start? Let the wheel pick for you.
      </p>

      <div className="wheel-wrap">
        <canvas
          ref={canvasRef}
          width={220}
          height={220}
          style={{ display: 'block', margin: '0 auto' }}
        />
        <button
          className={`spin-btn ${spinning ? 'spinning' : ''}`}
          onClick={spin}
          disabled={spinning || available.length === 0}
        >
          {spinning ? 'spinning…' : available.length === 0 ? 'no tasks yet' : 'spin'}
        </button>
      </div>

      {showPopup && result && (
        <div className="wheel-popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="wheel-popup" onClick={e => e.stopPropagation()}>
            <div className="wheel-popup-label">start with this</div>
            <div className="wheel-popup-task">{result.text}</div>
            <button className="wheel-popup-close" onClick={() => setShowPopup(false)}>
              got it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
