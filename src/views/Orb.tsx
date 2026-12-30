import { useEffect, useRef } from 'react'
const cloud = Array.from({ length: 640 }, (_, i) => {
  const y = (i + 0.5) / 320 - 1,
    r = Math.sqrt(1 - y * y),
    a = i * 2.399963
  return [r * Math.cos(a), y, r * Math.sin(a)]
})
export function Orb({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const node = ref.current!,
      ctx = node.getContext('2d')
    if (!ctx) return
    const panel = node.closest('.voice-panel')!
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      frame = 0,
      last = -100
    function draw(t: number) {
      if (!ctx) return
      const level =
        (panel.querySelector<HTMLMeterElement>('#level')?.value ?? 0) / 255
      const motion =
        !media.matches &&
        !node.closest('[data-motion=off]') &&
        !node.closest('.motion-off,[data-paused=true]') &&
        (active || panel.querySelector('.listening') || level > 0)
      const time = motion ? t / 1800 : 0
      ctx.clearRect(0, 0, 440, 440)
      const c = Math.cos(time),
        s = Math.sin(time)
      for (const [x, y, z] of cloud) {
        const depth = z * c - x * s,
          scale =
            170 *
            (1 + 0.15 * depth) *
            (1 + 0.07 * Math.sin(y * 9 + time * 5) + 0.2 * level)
        ctx.fillStyle = depth > 0 ? '#b6fffa' : '#939bff'
        ctx.globalAlpha = 0.55 + 0.4 * depth
        ctx.beginPath()
        ctx.arc(
          220 + (x * c + z * s) * scale,
          220 + y * scale,
          1.9 + depth,
          0,
          2 * Math.PI,
        )
        ctx.fill()
      }
    }
    function loop(t: number) {
      if (!visible || document.hidden) return
      if (t - last > 42) {
        draw(t)
        last = t
      }
      if (
        !media.matches &&
        !node.closest('[data-motion=off]') &&
        !node.closest('.motion-off,[data-paused=true]') &&
        (active || panel.querySelector('.listening'))
      )
        frame = requestAnimationFrame(loop)
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = -100
      loop(performance.now())
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting
      sync()
    })
    observer.observe(node)
    const change = new MutationObserver(() => {
      if (visible && !document.hidden && performance.now() - last > 40) sync()
    })
    change.observe(panel, {
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'value'],
    })
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      change.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [active])
  return (
    <canvas
      ref={ref}
      width={440}
      height={440}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  )
}
