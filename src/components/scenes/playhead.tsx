'use client'

import { useEffect, useRef } from 'react'
import track from '@/data/sequence.json'
import { lerp, seg, useScene } from '@/lib/scene'

const COUNT = 124
const FW = 720
const FH = 1280
const CREAM = '#E0D0B0'
const CARBON = '#171613'

// Circles as [centre y, radius], measured where they cross the left and right edge of the video
const disc = track.disc as unknown as Record<string, [number, number]>
const rings = track.rings as unknown as Record<string, [number, number][]>
const STEP = 77.5
const line = track.line as unknown as Record<string, [number, number]>

/**
 * A real ad, scrubbed by the scrollbar. Its circle was measured frame by frame, so the page can carry on
 * drawing it past the edge of the video. The ad is what turns the page from cream to carbon.
 */
export default function Playhead() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement[]>([])
  const heads = useRef<HTMLHeadingElement[]>([])
  const s = useRef({ p: 0, paint: () => {} })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const frames: (HTMLImageElement | undefined)[] = []
    const ready: boolean[] = []
    let W = 0, H = 0, dpr = 1
    let shown = -1

    const measure = () => {
      W = cv.clientWidth
      H = cv.clientHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
    }

    const nearest = (i: number) => {
      for (let d = 0; d < COUNT; d++) {
        if (ready[i - d]) return i - d
        if (ready[i + d]) return i + d
      }
      return -1
    }

    const paint = () => {
      const i = nearest(Math.round(seg(s.current.p, 0.03, 0.94) * (COUNT - 1)))
      shown = i
      const wide = W >= 1024
      const k = wide ? H / FH : Math.max(H / FH, W / FW)
      const cx = wide ? W * 0.64 : W / 2
      const x = cx - (FW * k) / 2
      const y = (H - FH * k) / 2

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = CREAM
      ctx.fillRect(0, 0, W, H)
      if (i < 0) return

      // Rings carry on outwards at the spacing they have in the ad
      const known = rings[Math.min(i, 47)]
      if (known && i < 70) {
        const late = Math.max(0, i - 47) * 8
        const all = known.map(([y0, r]) => [y0, r + late])
        // New rings start past the corners of the video (736), where the ad cannot contradict them
        const far = Math.min(1900, 720 + (i - 28) * 130)
        for (let r = all[all.length - 1][1] + STEP; r < far; r += STEP) if (r > 700) all.push([642, r])
        ctx.strokeStyle = CARBON
        ctx.lineWidth = Math.max(1, 1.6 * k)
        all.forEach(([y0, r]) => {
          ctx.globalAlpha = 0.9 * (1 - (far > 760 ? seg(r, 736, far) : 0))
          ctx.beginPath()
          ctx.arc(cx, y + y0 * k, r * k, 0, Math.PI * 2)
          ctx.stroke()
        })
        ctx.globalAlpha = 1
      }

      // The dark circle that flips the page. Inside the video it stops at 719, out here it keeps going
      const reach = Math.hypot(Math.max(cx, W - cx), H) / k
      const inner = disc[Math.min(i, 55)]
      const dx = cx
      const dy = y + (inner ? inner[0] : 642) * k
      const grow = i > 48 ? lerp(658, reach, Math.pow((i - 48) / 17, 1.7)) : 0
      const R = inner ? Math.max(inner[1], Math.min(reach, grow)) : 0
      if (R) {
        ctx.fillStyle = CARBON
        ctx.beginPath()
        ctx.arc(dx, dy, R * k, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.drawImage(frames[i]!, x, y, FW * k, FH * k)

      // Cover the cream corners the video still has once the page circle has passed them
      if (R > (inner ? inner[1] : 0) + 1 && i < 75) {
        ctx.beginPath()
        ctx.arc(dx, dy, R * k, 0, Math.PI * 2)
        ctx.arc(dx, dy, inner[1] * k - 1, 0, Math.PI * 2, true)
        ctx.fill('evenodd')
      }

      // The thin orbits in the ad run off its sides, so let them fade out instead of stopping at an edge
      const edge = 90 * k
      const fade = seg(i, 47, 52)
      if (fade && wide) {
        ctx.save()
        ctx.beginPath()
        ctx.arc(dx, dy, R * k, 0, Math.PI * 2)
        ctx.clip()
        ctx.globalAlpha = fade
        for (const [from, to] of [[x - 1, x + edge], [x + FW * k + 1, x + FW * k - edge]]) {
          const g = ctx.createLinearGradient(from, 0, to, 0)
          g.addColorStop(0, CARBON)
          g.addColorStop(1, 'rgba(23, 22, 19, 0)')
          ctx.fillStyle = g
          ctx.fillRect(Math.min(from, to), y, Math.abs(to - from), FH * k)
        }
        ctx.restore()
      }

      const l = line[i]
      if (l && R) {
        const ly = y + l[0] * k
        const half = Math.min(W, Math.sqrt(Math.max(0, (R * k) ** 2 - (ly - dy) ** 2)))
        ctx.fillStyle = CREAM
        ctx.globalAlpha = Math.min(0.8, l[1] * 0.8)
        const x0 = Math.max(0, dx - half)
        const x1 = Math.min(W, dx + half)
        const over = fade && wide ? edge : 2
        if (x0 < x) ctx.fillRect(x0, ly, x - x0 + over, Math.max(1, 1.6 * k))
        if (x1 > x + FW * k) ctx.fillRect(x + FW * k - over, ly, x1 - x - FW * k + over, Math.max(1, 1.6 * k))
        ctx.globalAlpha = 1
      }

      // The same text exists twice, dark and light. The light copy is cut to the circle
      if (light.current)
        light.current.style.clipPath = R >= reach ? 'none' : `circle(${(R * k).toFixed(1)}px at ${dx.toFixed(1)}px ${dy.toFixed(1)}px)`
      // On a phone the ad's own headline needs that space
      heads.current.forEach((el) => el && (el.style.opacity = wide ? '1' : String(1 - seg(i, 26, 36))))
      count.current.forEach((el) => el && (el.textContent = String(i + 1).padStart(3, '0')))
      if (section.current) section.current.dataset.nav = R * k > Math.hypot(dx, dy) * 0.9 ? 'dark' : 'light'
    }
    s.current.paint = paint

    measure()
    paint()

    const load = () => {
      // Coarse first, so scrubbing works while the rest arrives
      const order = [8, 4, 2, 1].flatMap((step) => Array.from({ length: Math.ceil(COUNT / step) }, (_, n) => n * step))
      order.forEach((n) => {
        if (frames[n]) return
        const im = new Image()
        im.src = `/media/seq/${String(n).padStart(3, '0')}.webp`
        frames[n] = im
        // Decoded ahead of time, so the first scrub does not stutter
        im.decode().then(() => {
          ready[n] = true
          const want = Math.round(seg(s.current.p, 0.03, 0.94) * (COUNT - 1))
          if (Math.abs(n - want) < Math.abs(shown - want) || shown < 0) paint()
        }, () => {})
      })
    }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { load(); io.disconnect() } }, { rootMargin: '250% 0px' })
    io.observe(section.current!)
    const resize = () => { measure(); paint() }
    window.addEventListener('resize', resize)
    return () => { io.disconnect(); window.removeEventListener('resize', resize) }
  }, [])

  useScene(section, (p) => { s.current.p = p; s.current.paint() }, 0.9)

  const Copy = ({ dark, n }: { dark?: boolean; n: number }) => (
    <div className={`wrap flex h-full flex-col justify-between pb-8 pt-24 lg:justify-center lg:gap-8 lg:pb-0 lg:pt-0 ${dark ? 'text-carbon' : 'text-cream'}`}>
      <h2 ref={(el) => { if (el) heads.current[n] = el }} className="title max-w-[8ch] max-lg:text-[32px] lg:text-[clamp(56px,6.4vw,112px)] lg:leading-[0.96]">You are the playhead</h2>
      <div className="flex items-end justify-between gap-6 lg:block lg:max-w-[22rem]">
        <p className={`text-[15px] leading-6 lg:text-[17px] lg:leading-[26px] ${dark ? 'text-ink-2' : 'text-bone-2'}`}>
          <span className="motion-reduce:hidden lg:hidden">Scroll to play this ad</span>
          <span className="max-lg:hidden">This is a product motion ad for Lunira.<span className="motion-reduce:hidden"> Scroll down to play it and up to rewind.</span></span>
        </p>
        <p className="shrink-0 text-[15px] font-medium leading-6 tabular-nums lg:mt-6">
          Frame <span ref={(el) => { if (el) count.current[n] = el }}>001</span> of {COUNT}
        </p>
      </div>
    </div>
  )

  return (
    <section ref={section} data-nav="light" className="scene h-[460vh] bg-cream">
      <div className="stage">
        <canvas ref={canvas} role="img" aria-label="Product motion ad for Men’s CORE, played by scrolling" className="absolute inset-0 h-full w-full" />
        <div className="absolute inset-0">{Copy({ dark: true, n: 0 })}</div>
        <div ref={light} aria-hidden className="absolute inset-0" style={{ clipPath: 'circle(0px)' }}>{Copy({ n: 1 })}</div>
      </div>
    </section>
  )
}
