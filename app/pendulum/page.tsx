'use client'

import { useEffect, useRef, useState, useCallback } from 'react'

const NUM_PENDULUMS = 15
const CYCLE_DURATION = 60        // seconds for full re-sync
const MIN_OSCILLATIONS = 20      // slowest pendulum completes 20 cycles in CYCLE_DURATION
const BOB_RADIUS = 10
const TRAIL_LENGTH = 60

interface Pendulum {
  n: number          // oscillations in CYCLE_DURATION
  angle: number
  trail: { x: number; y: number }[]
}

const COLORS = [
  '#60a5fa', '#818cf8', '#a78bfa', '#c084fc', '#e879f9',
  '#f472b6', '#fb7185', '#f97316', '#fbbf24', '#a3e635',
  '#34d399', '#22d3ee', '#38bdf8', '#7dd3fc', '#93c5fd',
]

export default function PendulumPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const startTimeRef = useRef<number | null>(null)
  const pausedAtRef = useRef<number | null>(null)
  const elapsedRef = useRef<number>(0)

  const [running, setRunning] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [showTrails, setShowTrails] = useState(true)
  const [showStrings, setShowStrings] = useState(true)

  const runningRef = useRef(true)
  const showTrailsRef = useRef(true)
  const showStringsRef = useRef(true)

  useEffect(() => { runningRef.current = running }, [running])
  useEffect(() => { showTrailsRef.current = showTrails }, [showTrails])
  useEffect(() => { showStringsRef.current = showStrings }, [showStrings])

  const pendulums = useRef<Pendulum[]>(
    Array.from({ length: NUM_PENDULUMS }, (_, i) => ({
      n: MIN_OSCILLATIONS + i,
      angle: 0,
      trail: [],
    }))
  )

  const draw = useCallback((ts: number) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (runningRef.current) {
      if (startTimeRef.current === null) startTimeRef.current = ts
      elapsedRef.current = (ts - startTimeRef.current) / 1000
    }

    const t = elapsedRef.current
    setElapsed(t)

    const W = canvas.width
    const H = canvas.height
    const pivotX = W / 2
    const pivotY = H * 0.08
    const maxLen = H * 0.76

    ctx.clearRect(0, 0, W, H)

    // background
    ctx.fillStyle = '#0a0a0a'
    ctx.fillRect(0, 0, W, H)

    // pivot dot
    ctx.beginPath()
    ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#333'
    ctx.fill()

    pendulums.current.forEach((p, i) => {
      const fraction = i / (NUM_PENDULUMS - 1)
      // length so period gives p.n oscillations in CYCLE_DURATION
      const period = CYCLE_DURATION / p.n
      const len = maxLen * (1 - 0.55 * fraction)   // shorter = faster (more oscillations)

      // simple harmonic motion: angle = A * cos(2π*t / period)
      const amplitude = Math.PI / 6   // 30°
      const angle = amplitude * Math.cos((2 * Math.PI * t) / period)

      const bobX = pivotX + len * Math.sin(angle)
      const bobY = pivotY + len * Math.cos(angle)

      // update trail
      p.trail.push({ x: bobX, y: bobY })
      if (p.trail.length > TRAIL_LENGTH) p.trail.shift()

      const color = COLORS[i % COLORS.length]

      // string
      if (showStringsRef.current) {
        ctx.beginPath()
        ctx.moveTo(pivotX, pivotY)
        ctx.lineTo(bobX, bobY)
        ctx.strokeStyle = color + '40'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // trail
      if (showTrailsRef.current && p.trail.length > 1) {
        for (let j = 1; j < p.trail.length; j++) {
          const alpha = j / p.trail.length
          ctx.beginPath()
          ctx.moveTo(p.trail[j - 1].x, p.trail[j - 1].y)
          ctx.lineTo(p.trail[j].x, p.trail[j].y)
          ctx.strokeStyle = color + Math.floor(alpha * 180).toString(16).padStart(2, '0')
          ctx.lineWidth = 1.5
          ctx.stroke()
        }
      }

      // bob
      const grad = ctx.createRadialGradient(bobX - 2, bobY - 2, 1, bobX, bobY, BOB_RADIUS)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.3, color)
      grad.addColorStop(1, color + '88')
      ctx.beginPath()
      ctx.arc(bobX, bobY, BOB_RADIUS, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.fill()

      // glow
      ctx.beginPath()
      ctx.arc(bobX, bobY, BOB_RADIUS + 4, 0, Math.PI * 2)
      ctx.fillStyle = color + '22'
      ctx.fill()
    })

    // HUD: progress bar
    const syncFraction = (t % CYCLE_DURATION) / CYCLE_DURATION
    const barW = W * 0.6
    const barX = (W - barW) / 2
    const barY = H - 32
    ctx.fillStyle = '#1a1a1a'
    ctx.beginPath()
    roundRect(ctx, barX, barY, barW, 8, 4)
    ctx.fill()
    const grad2 = ctx.createLinearGradient(barX, 0, barX + barW, 0)
    grad2.addColorStop(0, '#3b82f6')
    grad2.addColorStop(1, '#a78bfa')
    ctx.fillStyle = grad2
    ctx.beginPath()
    roundRect(ctx, barX, barY, barW * syncFraction, 8, 4)
    ctx.fill()

    animRef.current = requestAnimationFrame(draw)
  }, [])

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [draw])

  // resize canvas to parent
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect()
      canvas.width = rect.width
      canvas.height = rect.height
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas.parentElement!)
    return () => ro.disconnect()
  }, [])

  const togglePause = () => {
    if (runningRef.current) {
      pausedAtRef.current = elapsedRef.current
      setRunning(false)
    } else {
      // shift startTime so elapsed continues from where we paused
      startTimeRef.current = null
      const resume = (ts: number) => {
        startTimeRef.current = ts - (pausedAtRef.current ?? 0) * 1000
      }
      // one-shot to capture the next frame timestamp
      const handle = requestAnimationFrame((ts) => {
        resume(ts)
        setRunning(true)
      })
      return () => cancelAnimationFrame(handle)
    }
  }

  const reset = () => {
    startTimeRef.current = null
    elapsedRef.current = 0
    pausedAtRef.current = null
    pendulums.current.forEach(p => (p.trail = []))
    if (!runningRef.current) setRunning(true)
  }

  const syncIn = CYCLE_DURATION - (elapsed % CYCLE_DURATION)

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] text-[#f5f5f5] font-sans select-none">
      {/* header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-[#1a1a1a] shrink-0">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">
            Pendulum Wave
          </h1>
          <p className="text-xs text-[#888] mt-0.5">
            {NUM_PENDULUMS} pendulums · re-sync every {CYCLE_DURATION}s
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Chip active={showStrings} onClick={() => setShowStrings(v => !v)}>Strings</Chip>
          <Chip active={showTrails} onClick={() => setShowTrails(v => !v)}>Trails</Chip>
          <button
            onClick={reset}
            className="px-3 py-1.5 rounded-md text-xs font-medium bg-[#1a1a1a] hover:bg-[#252525] border border-[#2a2a2a] text-[#aaa] hover:text-white transition-colors"
          >
            Reset
          </button>
          <button
            onClick={togglePause}
            className="px-4 py-1.5 rounded-md text-xs font-semibold bg-[#1d4ed8] hover:bg-[#2563eb] text-white transition-colors"
          >
            {running ? 'Pause' : 'Resume'}
          </button>
        </div>
      </header>

      {/* canvas area */}
      <div className="flex-1 relative overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* overlay stats */}
        <div className="absolute top-4 left-4 bg-[#111]/80 backdrop-blur border border-[#2a2a2a] rounded-xl px-4 py-3 text-xs space-y-1.5">
          <Stat label="Elapsed" value={fmt(elapsed)} />
          <Stat label="Re-sync in" value={fmt(syncIn)} accent />
          <Stat label="Cycle" value={`${Math.floor(elapsed / CYCLE_DURATION) + 1}`} />
        </div>
      </div>
    </div>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
        active
          ? 'bg-[#1e293b] border-[#3b82f6] text-[#60a5fa]'
          : 'bg-[#1a1a1a] border-[#2a2a2a] text-[#666] hover:text-[#aaa]'
      }`}
    >
      {children}
    </button>
  )
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center gap-3 justify-between">
      <span className="text-[#555]">{label}</span>
      <span className={`font-mono font-semibold ${accent ? 'text-[#a78bfa]' : 'text-[#ccc]'}`}>{value}</span>
    </div>
  )
}

function fmt(s: number) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  const ms = Math.floor((s % 1) * 10)
  return `${m}:${String(sec).padStart(2, '0')}.${ms}`
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  if (w < 0) return
  ctx.roundRect(x, y, w, h, r)
}
