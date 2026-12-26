'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import Logo, { letters, LOGO_H, LOGO_W } from '@/components/logo'
import LoopVideo from '@/components/loop-video'
import { PlayFilm } from '@/components/film-dialog'
import { clamp, inOut, lerp, out, reduced, seg, useScene } from '@/lib/scene'

// The camera goes through the W. This is the middle of its thickest part, and how much room there is around it.
const DOOR = { x: 216, y: 731, r: 160 }

/** Cream paper with the wordmark cut out of it. The film plays behind, and scrolling moves the camera through a letter. */
export default function Hero() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const still = useRef<HTMLDivElement>(null)
  const intro = useRef<HTMLDivElement>(null)
  const credit = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
  const film = useRef<HTMLDivElement>(null)
  const state = useRef({ p: 0, grow: letters.map(() => 0), swell: letters.map(() => 0), paint: () => {} })

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const s = state.current
    const shapes = letters.map((l) => ({
      path: new Path2D(l.d),
      cx: (l.box[0] + l.box[2]) / 2,
      cy: (l.box[1] + l.box[3]) / 2,
      foot: l.box[3],
    }))
    let W = 0
    let H = 0
    let dpr = 1
    let rest = { x: 0, y: 0, s: 1 }

    const measure = () => {
      W = cv.clientWidth
      H = cv.clientHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      if (W >= 1024) {
        const w = Math.min(W * 0.52, (H - 176) * (LOGO_W / LOGO_H))
        const edge = Math.max(32, (W - 1536) / 2 + 32)
        rest = { x: W - edge - w, y: (H - (w * LOGO_H) / LOGO_W) / 2 + 20, s: w / LOGO_W }
      } else {
        const w = Math.min(W - 40, H * 0.36 * (LOGO_W / LOGO_H))
        rest = { x: 20, y: 88, s: w / LOGO_W }
      }
    }

    const paint = () => {
      const z = seg(s.p, 0.03, 0.6)
      cv.style.visibility = z >= 1 ? 'hidden' : 'visible'
      if (z >= 1) return
      const full = (Math.hypot(W, H) / 2 / DOOR.r) * 1.04
      const e = lerp(z, inOut(z), 0.55)
      const k = rest.s * Math.pow(full / rest.s, e)
      const m = inOut(clamp(z * 1.35))
      const fx = lerp(rest.x + DOOR.x * rest.s, W / 2, m)
      const fy = lerp(rest.y + DOOR.y * rest.s, H / 2, m)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#E0D0B0'
      ctx.fillRect(0, 0, W, H)
      ctx.globalCompositeOperation = 'destination-out'
      shapes.forEach((l, i) => {
        const g = s.grow[i]
        if (g <= 0.001) return
        const sw = 1 + s.swell[i] * 0.07 * (1 - m)
        ctx.save()
        ctx.translate(fx - DOOR.x * k, fy - DOOR.y * k)
        ctx.scale(k, k)
        ctx.translate(l.cx, l.foot)
        ctx.scale(lerp(0.7, 1, g), g)
        ctx.translate(0, l.cy - l.foot)
        ctx.scale(sw, sw)
        ctx.translate(-l.cx, -l.cy)
        ctx.fill(l.path, 'evenodd')
        ctx.restore()
      })
    }
    s.paint = paint

    measure()
    paint()
    if (still.current) still.current.style.display = 'none'
    if (film.current) film.current.style.opacity = '1'

    let tl: gsap.core.Tween | undefined
    if (reduced() || window.scrollY > 80) {
      s.grow.fill(1)
      paint()
    } else {
      const g = { t: 0 }
      tl = gsap.to(g, {
        t: 1,
        duration: 1.5,
        delay: 0.1,
        ease: 'none',
        onUpdate: () => {
          s.grow = s.grow.map((_, i) => 1 - Math.pow(1 - seg(g.t, i * 0.055, i * 0.055 + 0.6), 4))
          paint()
        },
      })
    }

    // Letters under the pointer swell a little
    const target = letters.map(() => 0)
    const move = (ev: PointerEvent) => {
      if (ev.pointerType !== 'mouse') return
      shapes.forEach((l, i) => {
        const d = Math.hypot(ev.clientX - (rest.x + l.cx * rest.s), ev.clientY - (rest.y + l.cy * rest.s))
        target[i] = clamp(1 - d / (460 * rest.s))
      })
    }
    const settle = () => {
      if (s.p > 0.3) return
      let moving = false
      target.forEach((t, i) => {
        const d = t - s.swell[i]
        if (Math.abs(d) > 0.002) {
          s.swell[i] += d * 0.12
          moving = true
        }
      })
      if (moving) paint()
    }
    const resize = () => { measure(); paint() }
    if (!reduced()) {
      window.addEventListener('pointermove', move, { passive: true })
      gsap.ticker.add(settle)
    }
    window.addEventListener('resize', resize)
    return () => {
      tl?.kill()
      gsap.ticker.remove(settle)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('resize', resize)
    }
  }, [])

  useScene(
    section,
    (p) => {
      state.current.p = p
      state.current.paint()
      const leave = seg(p, 0.02, 0.16)
      if (intro.current) {
        intro.current.style.opacity = String(1 - leave)
        intro.current.style.transform = `translateX(${-48 * leave}px)`
        intro.current.style.visibility = leave >= 1 ? 'hidden' : 'visible'
      }
      const enter = out(seg(p, 0.6, 0.74))
      if (credit.current) {
        credit.current.style.opacity = String(enter * (1 - seg(p, 0.93, 1)))
        credit.current.style.transform = `translateY(${(1 - enter) * 40}px)`
        credit.current.style.visibility = enter > 0 ? 'visible' : 'hidden'
      }
      if (shade.current) shade.current.style.opacity = String(seg(p, 0.9, 1))
      if (section.current) section.current.dataset.nav = p > 0.4 ? 'dark' : 'light'
    },
    0
  )

  return (
    <section ref={section} id="main" data-nav="light" className="scene h-[340vh] bg-cream text-carbon">
      <div className="stage">
        <div ref={film} className="absolute inset-0 opacity-0">
          <LoopVideo
            src="/media/reel.mp4"
            poster="/media/img/poster-reel.webp"
            alt="Shots from two ads, men around a table in a dark office and in a basement"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-carbon-deep/80 via-transparent to-transparent" />
        </div>
        <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />
        <div ref={still} aria-hidden className="pointer-events-none absolute inset-0 bg-cream" />

        <div
          ref={intro}
          className="wrap absolute inset-x-0 bottom-0 flex flex-col justify-end pb-8 lg:top-0 lg:justify-center lg:pb-0 lg:pt-10"
        >
          <div className="lg:w-[36%]">
            <h1 className="text-[clamp(38px,5vw,84px)] font-semibold leading-[0.98] tracking-[-0.035em]">
              Ads filmed in rooms that don’t exist
            </h1>
            <p className="mt-5 max-w-[34rem] text-[17px] lg:max-w-[27rem] leading-7 text-ink-2 md:text-[19px] md:leading-[30px]">
              Wabi Sabi is a creative studio in Belgrade. We make video ads, product motion, static ads and stills with AI.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#contact" className="btn btn-ink">Start a project</a>
              <a href="#services" className="btn btn-line-ink">See what we make</a>
            </div>
          </div>
        </div>

        <div ref={shade} aria-hidden className="pointer-events-none absolute inset-0 bg-carbon opacity-0" />

        <div ref={credit} className="wrap invisible absolute inset-x-0 bottom-0 pb-8 text-cream opacity-0 md:pb-12">
          <h2 className="statement max-w-[11ch]">Nobody was in the room</h2>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <p className="max-w-[30rem] text-[17px] leading-7 text-cream/85">
              These are seven shots from two ads. The men, the lamps and the walls are all generated.
            </p>
            <div className="flex flex-wrap gap-3">
              <PlayFilm id="lunira" />
              <PlayFilm id="amato" className="btn btn-line-cream" />
            </div>
          </div>
        </div>
        <noscript>
          <Logo className="absolute right-8 top-24 w-1/2" />
        </noscript>
      </div>
    </section>
  )
}
