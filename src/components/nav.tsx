'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Logo from './logo'

const links = [
  { href: '#services', label: 'Services' },
  { href: '#how', label: 'How it works' },
  { href: '#questions', label: 'Questions' },
]

/** The bar takes its color from the section under it (data-nav) and hides while you scroll down */
export default function Nav() {
  const bar = useRef<HTMLElement>(null)
  const [dark, setDark] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let hidden = false
    let shown = ''
    const tick = () => {
      const y = window.scrollY
      const dy = y - lastY
      if (Math.abs(dy) > 6) {
        const next = dy > 0 && y > 200
        if (next !== hidden) {
          hidden = next
          bar.current?.toggleAttribute('data-hidden', hidden)
        }
        lastY = y
      }
      let theme = 'light'
      document.querySelectorAll<HTMLElement>('[data-nav]').forEach((el) => {
        const r = el.getBoundingClientRect()
        if (r.top <= 40 && r.bottom > 40) theme = el.dataset.nav as string
      })
      if (theme !== shown) {
        shown = theme
        setDark(theme === 'dark')
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  const onDark = dark || open

  return (
    <>
      <a href="#main" className="skip btn btn-ink">Skip to content</a>
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,color] duration-300 ease-out ${
          open ? '' : 'data-[hidden]:-translate-y-full'
        } ${onDark ? 'text-cream' : 'text-carbon'}`}
      >
        <div className="wrap relative z-10 flex h-[72px] items-center justify-between">
          <a href="#main" aria-label="Wabi Sabi, back to top" onClick={() => setOpen(false)}>
            <Logo className="h-10 w-auto" />
          </a>
          <nav aria-label="Main" className="hidden items-center gap-8 text-[15px] md:flex">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="underline-offset-4 hover:underline">
                {l.label}
              </a>
            ))}
            <a href="#contact" className={`btn h-10 px-4 ${onDark ? 'btn-cream' : 'btn-ink'}`}>
              Start a project
            </a>
          </nav>
          <button
            type="button"
            className="btn -mr-2 h-11 px-3 md:hidden"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
        <div
          id="menu"
          className={`fixed inset-0 h-[100svh] bg-carbon px-5 pb-8 pt-28 transition-[opacity,visibility] duration-200 ease-out md:hidden ${
            open ? 'visible opacity-100' : 'invisible opacity-0'
          }`}
        >
          <nav aria-label="Mobile" className="flex h-full flex-col gap-2">
            {links.map((l) => (
              <a key={l.href} href={l.href} className="title py-2" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            <a href="#contact" className="btn btn-cream mt-auto" onClick={() => setOpen(false)}>
              Start a project
            </a>
          </nav>
        </div>
      </header>
    </>
  )
}
