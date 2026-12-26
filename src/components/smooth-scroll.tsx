'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { reduced, scroller } from '@/lib/scene'

export default function SmoothScroll() {
  useEffect(() => {
    if (reduced()) return
    const lenis = new Lenis({ lerp: 0.11, anchors: true })
    scroller.lenis = lenis
    const raf = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      scroller.lenis = null
    }
  }, [])
  return null
}
