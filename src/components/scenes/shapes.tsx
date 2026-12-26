'use client'

import { useRef } from 'react'
import LoopVideo from '@/components/loop-video'
import { inOut, lerp, seg, useScene } from '@/lib/scene'

const shapes = [
  { ratio: 16 / 9, name: '16:9', use: 'YouTube and your site', src: '/media/cut-16x9.mp4', poster: '/media/img/poster-cut-16x9.webp' },
  { ratio: 4 / 5, name: '4:5', use: 'Instagram and Facebook feed', src: '/media/cut-4x5.mp4', poster: '/media/img/poster-cut-4x5.webp' },
  { ratio: 9 / 16, name: '9:16', use: 'Reels, Stories and TikTok', src: '/media/cut-9x16.mp4', poster: '/media/img/poster-cut-9x16.webp' },
]
const alt = 'The Lunira ad with Serbian captions'

/** One film closes down from wide to tall, then all three cuts line up next to each other */
export default function Shapes() {
  const section = useRef<HTMLElement>(null)
  const boxes = useRef<(HTMLDivElement | null)[]>([])
  const videos = useRef<(HTMLVideoElement | null)[]>([])
  const labels = useRef<(HTMLDivElement | null)[]>([])

  useScene(
    section,
    (p) => {
      const [a, b, c] = boxes.current
      if (!a || !b || !c) return
      const h = a.offsetHeight
      const room = a.parentElement!.offsetWidth
      const w = shapes.map((s) => s.ratio * h)

      const close1 = inOut(seg(p, 0.08, 0.3))
      const swap1 = seg(p, 0.28, 0.33)
      const close2 = inOut(seg(p, 0.4, 0.56))
      const swap2 = seg(p, 0.54, 0.59)
      const line = inOut(seg(p, 0.68, 0.92))

      const gap = 24
      const fit = Math.min(1, (room - gap * 2) / (w[0] + w[1] + w[2]))
      const total = (w[0] + w[1] + w[2]) * fit + gap * 2
      const home = [
        -total / 2 + (w[0] * fit) / 2,
        -total / 2 + w[0] * fit + gap + (w[1] * fit) / 2,
        total / 2 - (w[2] * fit) / 2,
      ]
      const side = (from: number, to: number, t: number) => ((1 - to / from) / 2) * 100 * t
      const cut = [side(w[0], w[1], close1) * (1 - line), side(w[1], w[2], close2) * (1 - line), 0]
      const show = [Math.max(1 - swap1, line), Math.max(swap1 * (1 - swap2), line), Math.max(swap2, line)]

      ;[a, b, c].forEach((el, i) => {
        el.style.transform = `translate(-50%, -50%) translateX(${home[i] * line}px) scale(${lerp(1, fit, line)})`
        el.style.clipPath = `inset(0 ${cut[i]}% round 8px)`
        el.style.opacity = String(show[i])
      })

      // Labels sit under the visible shape, then spread out with the line-up
      const now = swap2 > 0.5 ? 2 : swap1 > 0.5 ? 1 : 0
      labels.current.forEach((el, i) => {
        if (!el) return
        el.style.transform = `translate(-50%, ${(h * lerp(1, fit, line)) / 2 + 20}px) translateX(${home[i] * line}px)`
        el.style.opacity = String(line > 0 ? Math.max(i === now ? 1 : 0, seg(line, 0.6, 1)) : i === now ? 1 : 0)
      })

      // Keep the three cuts on the same frame
      const lead = videos.current[now]
      videos.current.forEach((v, i) => {
        if (v && lead && i !== now && v.readyState > 1 && Math.abs(v.currentTime - lead.currentTime) > 0.12) v.currentTime = lead.currentTime
      })
    },
    1
  )

  const Text = (
    <>
      <h2 className="title">One film, three shapes</h2>
      <p className="mt-4 max-w-[30rem] text-[17px] leading-[26px] text-ink-2 md:mt-0">
        Every video is recut for each placement. The framing and the captions move, so nothing important falls off the edge.
      </p>
    </>
  )

  return (
    <div data-nav="light" className="bg-cream text-carbon">
      <section ref={section} aria-label="Formats" className="scene hidden h-[380vh] lg:block">
        <div className="stage">
          <div className="wrap flex h-full flex-col pb-8 pt-24">
            <div className="flex items-end justify-between gap-8">{Text}</div>
            <div className="relative flex-1">
              {shapes.map((s, i) => (
                <div
                  key={s.name}
                  ref={(el) => { boxes.current[i] = el }}
                  className="absolute left-1/2 top-[47%] h-[56svh] bg-carbon will-change-transform"
                  style={{ aspectRatio: s.ratio, transform: 'translate(-50%, -50%)', opacity: i ? 0 : 1 }}
                >
                  <LoopVideo ref={(el) => { videos.current[i] = el }} src={s.src} poster={s.poster} alt={i ? '' : alt} className="h-full w-full object-cover" />
                </div>
              ))}
              {shapes.map((s, i) => (
                <div
                  key={s.use}
                  ref={(el) => { labels.current[i] = el }}
                  className="absolute left-1/2 top-[47%] w-max max-w-[260px] text-center text-[15px] leading-5"
                  style={{ opacity: i ? 0 : 1 }}
                >
                  <span className="font-semibold tabular-nums">{s.name}</span> <span className="text-ink-2">{s.use}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Formats" className="wrap py-20 lg:hidden">
        {Text}
        <div className="mt-8 grid grid-cols-[1fr_0.703fr] gap-x-3 gap-y-6">
          {shapes.map((s, i) => (
            <figure key={s.name} className={i ? '' : 'col-span-2'}>
              <div className="overflow-hidden rounded-frame bg-carbon" style={{ aspectRatio: s.ratio }}>
                <LoopVideo src={s.src} poster={s.poster} alt={i ? '' : alt} className="h-full w-full object-cover" />
              </div>
              <figcaption className="mt-2 text-[14px] leading-5">
                <span className="font-semibold tabular-nums">{s.name}</span> <span className="text-ink-2">{s.use}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  )
}
