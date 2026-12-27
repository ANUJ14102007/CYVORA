'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { formatAgeDays } from '@/lib/format'
import { Badge } from '@/components/ui/badge'
import { BoltIcon } from '@/components/icons'
import { usePerfMode } from '@/components/perf-mode'

export type FieldNode = {
  id: string
  title: string
  vendor: string
  product: string
  dateAdded: string
  ransomware: boolean
  ageDays: number
}

type ScreenPoint = { sx: number; sy: number; depth: number; size: number }

const TILT = -0.38

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export function DefenseField({
  nodes,
  releasedLabel,
  ransomwareCount,
}: {
  nodes: FieldNode[]
  releasedLabel: string
  ransomwareCount: number
}) {
  const { lite } = usePerfMode()
  const mode: 'full' | 'lite' = lite ? 'lite' : 'full'
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)
  const selectedRef = useRef<string | null>(null)
  const redrawRef = useRef<(() => void) | null>(null)
  const screenRef = useRef<ScreenPoint[]>([])

  const orderedNodes = useMemo(
    () => [...nodes].sort((a, b) => a.ageDays - b.ageDays || a.id.localeCompare(b.id)),
    [nodes],
  )

  const selected = useMemo(
    () => orderedNodes.find((node) => node.id === selectedId) ?? null,
    [orderedNodes, selectedId],
  )

  useEffect(() => {
    selectedRef.current = selectedId
    redrawRef.current?.()
  }, [selectedId])

  useEffect(() => {
    if (mode !== 'full') {
      redrawRef.current = null
      return
    }

    const canvasNode = canvasRef.current
    const wrapperNode = wrapperRef.current
    if (!canvasNode || !wrapperNode) return
    const drawingContext = canvasNode.getContext('2d')
    if (!drawingContext) return

    const canvas: HTMLCanvasElement = canvasNode
    const wrapper: HTMLDivElement = wrapperNode
    const ctx: CanvasRenderingContext2D = drawingContext

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reducedMotion = motionPreference.matches
    let inView = false
    const count = orderedNodes.length
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))

    const denominator = Math.max(1, count - 1)

    const points = orderedNodes.map((node, index) => {
      const y = 1 - (index / denominator) * 2
      const radial = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * index
      const recency = Math.max(0, 1 - node.ageDays / 90)
      const shell = 0.76 + 0.24 * recency

      return {
        x: Math.cos(theta) * radial * shell,
        y: y * shell,
        z: Math.sin(theta) * radial * shell,
        radius: 2.1 + recency * 1.7 + (node.ransomware ? 0.9 : 0),
      }
    })

    let width = 0
    let height = 0
    let hoverIndex = -1
    let rafId = 0

    function resize() {
      const rect = wrapper.getBoundingClientRect()
      width = Math.max(1, rect.width)
      height = Math.max(1, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    function draw(now: number) {
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height / 2
      const scale = Math.min(width, height) * 0.29
      const angleY = reducedMotion ? 0.65 : (now / 1000) * 0.13
      const cosY = Math.cos(angleY)
      const sinY = Math.sin(angleY)
      const cosX = Math.cos(TILT)
      const sinX = Math.sin(TILT)

      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosY + z * sinY
        const z1 = -x * sinY + z * cosY
        const y1 = y * cosX - z1 * sinX
        const z2 = y * sinX + z1 * cosX
        const persp = 2.6 / (2.6 - z2)
        return { sx: cx + x1 * scale * persp, sy: cy - y1 * scale * persp, depth: z2, persp }
      }

      const glow = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.5)
      glow.addColorStop(0, 'rgba(98, 230, 210, 0.12)')
      glow.addColorStop(0.55, 'rgba(56, 150, 170, 0.05)')
      glow.addColorStop(1, 'rgba(4, 16, 24, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(cx, cy, scale * 1.5, 0, Math.PI * 2)
      ctx.fill()

      const strokeRing = (points3d: [number, number, number][], alpha: number) => {
        ctx.beginPath()
        points3d.forEach(([x, y, z], index) => {
          const projected = project(x, y, z)
          if (index === 0) ctx.moveTo(projected.sx, projected.sy)
          else ctx.lineTo(projected.sx, projected.sy)
        })
        ctx.closePath()
        ctx.strokeStyle = `rgba(178, 232, 242, ${alpha})`
        ctx.lineWidth = 1
        ctx.stroke()
      }

      const ringSegments = 72
      const equator: [number, number, number][] = []
      const meridianA: [number, number, number][] = []
      const meridianB: [number, number, number][] = []
      for (let i = 0; i < ringSegments; i += 1) {
        const a = (i / ringSegments) * Math.PI * 2
        equator.push([Math.cos(a), 0, Math.sin(a)])
        meridianA.push([Math.cos(a), Math.sin(a), 0])
        meridianB.push([0, Math.sin(a), Math.cos(a)])
      }
      strokeRing(equator, 0.09)
      strokeRing(meridianA, 0.06)
      strokeRing(meridianB, 0.06)

      ctx.beginPath()
      ctx.arc(cx, cy, scale * 1.02, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(178, 232, 242, 0.2)'
      ctx.lineWidth = 1
      ctx.stroke()

      const projectedPoints: ScreenPoint[] = points.map((point) => {
        const projected = project(point.x, point.y, point.z)
        return {
          sx: projected.sx,
          sy: projected.sy,
          depth: projected.depth,
          size: point.radius * projected.persp,
        }
      })
      screenRef.current = projectedPoints

      const drawOrder = projectedPoints
        .map((point, index) => ({ point, index }))
        .sort((a, b) => a.point.depth - b.point.depth)

      for (const { point, index } of drawOrder) {
        const node = orderedNodes[index]
        const depthAlpha = 0.3 + 0.7 * ((point.depth + 1) / 2)
        const isSelected = selectedRef.current === node.id
        const isHovered = hoverIndex === index

        if (isSelected || isHovered) {
          ctx.beginPath()
          ctx.arc(point.sx, point.sy, point.size + 6, 0, Math.PI * 2)
          ctx.strokeStyle = node.ransomware ? 'rgba(244, 184, 96, 0.85)' : 'rgba(98, 230, 210, 0.85)'
          ctx.lineWidth = 1.4
          ctx.stroke()
        }

        ctx.beginPath()
        ctx.arc(point.sx, point.sy, point.size, 0, Math.PI * 2)
        ctx.fillStyle = node.ransomware
          ? `rgba(244, 184, 96, ${Math.min(1, depthAlpha + 0.1)})`
          : `rgba(98, 230, 210, ${depthAlpha})`
        ctx.fill()
      }

      const labelIndex = hoverIndex >= 0 ? hoverIndex : orderedNodes.findIndex((node) => node.id === selectedRef.current)
      if (labelIndex >= 0 && projectedPoints[labelIndex]) {
        const point = projectedPoints[labelIndex]
        const node = orderedNodes[labelIndex]
        const text = `${node.id} · ${node.vendor}`
        ctx.font = '600 11px Manrope, ui-sans-serif, system-ui, sans-serif'
        const textWidth = ctx.measureText(text).width
        const pillWidth = Math.min(textWidth + 16, width - 16)
        const pillHeight = 22
        const pillX = Math.min(Math.max(8, point.sx - pillWidth / 2), Math.max(8, width - pillWidth - 8))
        let pillY = point.sy - 30
        if (pillY < 8) pillY = point.sy + 18

        roundedRect(ctx, pillX, pillY, pillWidth, pillHeight, 11)
        ctx.fillStyle = 'rgba(4, 16, 24, 0.9)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(178, 232, 242, 0.32)'
        ctx.lineWidth = 1
        ctx.stroke()
        ctx.fillStyle = '#eaf6f7'
        ctx.textBaseline = 'middle'
        ctx.fillText(text, pillX + 8, pillY + pillHeight / 2, pillWidth - 16)
      }
    }

    function nearestIndex(offsetX: number, offsetY: number) {
      let bestIndex = -1
      let bestDistance = 18
      screenRef.current.forEach((point, index) => {
        const distance = Math.hypot(point.sx - offsetX, point.sy - offsetY)
        if (distance < bestDistance) {
          bestDistance = distance
          bestIndex = index
        }
      })
      return bestIndex
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvas.getBoundingClientRect()
      const index = nearestIndex(event.clientX - rect.left, event.clientY - rect.top)
      if (index !== hoverIndex) {
        hoverIndex = index
        canvas.style.cursor = index >= 0 ? 'pointer' : 'default'
        if (reducedMotion) draw(0)
      }
    }

    function onPointerLeave() {
      if (hoverIndex !== -1) {
        hoverIndex = -1
        canvas.style.cursor = 'default'
        if (reducedMotion) draw(0)
      }
    }

    function onClick(event: MouseEvent) {
      const rect = canvas.getBoundingClientRect()
      const index = nearestIndex(event.clientX - rect.left, event.clientY - rect.top)
      if (index >= 0) {
        const node = orderedNodes[index]
        setSelectedId((previous) => (previous === node.id ? null : node.id))
      } else {
        setSelectedId(null)
      }
    }

    const visible = () => inView && !document.hidden
    const redraw = () => { if (visible()) draw(reducedMotion ? 0 : performance.now()) }
    const loop = (time: number) => {
      rafId = 0
      if (!visible() || reducedMotion) return
      draw(time)
      rafId = requestAnimationFrame(loop)
    }
    const syncAnimation = () => {
      cancelAnimationFrame(rafId)
      rafId = 0
      if (!visible()) return
      redraw()
      if (!reducedMotion) rafId = requestAnimationFrame(loop)
    }
    const motionChanged = () => { reducedMotion = motionPreference.matches; syncAnimation() }
    const visibilityChanged = () => syncAnimation()
    const intersectionObserver = new IntersectionObserver(entries => {
      inView = entries.some(entry => entry.isIntersecting)
      syncAnimation()
    })
    intersectionObserver.observe(wrapper)
    document.addEventListener('visibilitychange', visibilityChanged)
    motionPreference.addEventListener('change', motionChanged)
    const resizeObserver = new ResizeObserver(() => {
      resize()
      redraw()
    })
    resizeObserver.observe(wrapper)

    resize()
    redrawRef.current = redraw

    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)
    canvas.addEventListener('click', onClick)

    return () => {
      cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      document.removeEventListener('visibilitychange', visibilityChanged)
      motionPreference.removeEventListener('change', motionChanged)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      canvas.removeEventListener('click', onClick)
      redrawRef.current = null
    }
  }, [mode, orderedNodes])

  const latest = orderedNodes[0]

  return (
    <section
      className="glass specular animate-rise flex h-full flex-col overflow-hidden rounded-glass p-5 sm:p-6"
      aria-labelledby="defense-field-title"
      style={{ animationDelay: '120ms' }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-eyebrow">Defense field</p>
          <h2 id="defense-field-title" className="mt-1 font-serif text-xl font-semibold tracking-tight">
            90 days of confirmed exploitation
          </h2>
        </div>
        {mode === 'lite' ? (
          <Badge tone="warning">
            <BoltIcon className="size-3.5" />
            Low-resource mode
          </Badge>
        ) : (
          <Badge tone="primary" dot>
            Public data
          </Badge>
        )}
      </div>

      <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
        Each dot is a vulnerability CISA confirmed as exploited in the wild in the 90 days up to the catalog
        release. Rotation and position are illustrative — colour and size carry the information.
      </p>

      {mode === 'full' ? (
        <div
          ref={wrapperRef}
          className="relative mt-4 h-[300px] w-full shrink-0 sm:h-[340px]"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label={`Illustrative 3D field of ${orderedNodes.length} recently exploited vulnerabilities. ${ransomwareCount} are linked to known ransomware campaigns. Use the inspector below for a text alternative.`}
          />
        </div>
      ) : (
        <div className="glass-inset mt-4 flex min-h-[220px] flex-1 flex-col justify-center rounded-panel px-4 py-6 sm:min-h-[260px]">
          <p className="text-sm font-semibold text-foreground">3D field paused to save resources</p>
          <p className="mt-1 max-w-md text-[13px] leading-relaxed text-muted-foreground">
            You are in low-resource mode, so the rotating visualization is turned off. The same data is in the
            advisory list below and in the inspector here.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span>
              <strong className="font-semibold text-foreground">{orderedNodes.length}</strong> recent entries
            </span>
            <span>
              <strong className="font-semibold text-warning">{ransomwareCount}</strong> ransomware-linked
            </span>
            <span>
              <strong className="font-semibold text-foreground">{releasedLabel}</strong> catalog release
            </span>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          Exploited in the wild
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-warning" aria-hidden="true" />
          Known ransomware use
        </span>
        <span>Size = recency · catalog release {releasedLabel}</span>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="defense-field-inspector" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Inspector
        </label>
        <select
          id="defense-field-inspector"
          value={selectedId ?? ''}
          onChange={(event) => setSelectedId(event.target.value || null)}
          className="focus-ring w-full rounded-full border border-border bg-background-elevated px-3.5 py-2 text-xs text-foreground sm:w-auto sm:min-w-[280px]"
        >
          <option value="">Choose a vulnerability to inspect</option>
          {orderedNodes.map((node) => (
            <option key={node.id} value={node.id}>
              {node.id} — {node.vendor} {node.ransomware ? '(ransomware)' : ''}
            </option>
          ))}
        </select>
      </div>

      <div
        className="glass-inset mt-3 flex min-h-[96px] flex-1 flex-col justify-center gap-1.5 rounded-panel px-4 py-3"
        aria-live="polite"
      >
        {selected ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-primary">{selected.id}</span>
              <Badge tone={selected.ransomware ? 'warning' : 'neutral'}>
                {selected.ransomware ? 'Ransomware-linked' : 'Exploited in the wild'}
              </Badge>
              <span className="text-[11px] text-muted-foreground">
                Added {formatAgeDays(selected.ageDays)}
              </span>
            </div>
            <p className="text-sm font-semibold leading-snug text-foreground">{selected.title}</p>
            <p className="text-xs text-muted-foreground">
              {selected.vendor} · {selected.product}
            </p>
          </>
        ) : (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Hover or tap a node to see its CVE and click to pin details. Prefer keyboard? Use the inspector
            list above — the advisory feed below has the full record and source links.
            {latest ? ` Most recent entry: ${latest.id} (${latest.vendor}).` : ''}
          </p>
        )}
      </div>
    </section>
  )
}
