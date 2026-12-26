'use client'

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { reduced } from '@/lib/scene'

type Props = { src: string; poster: string; alt: string; className?: string }

/** A silent loop that only downloads and plays while it is on screen */
const LoopVideo = forwardRef<HTMLVideoElement, Props>(function LoopVideo({ src, poster, alt, className }, outer) {
  const ref = useRef<HTMLVideoElement>(null)
  useImperativeHandle(outer, () => ref.current as HTMLVideoElement)

  useEffect(() => {
    const v = ref.current
    if (!v || reduced()) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '25% 0px' }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [src])

  return <video ref={ref} poster={poster} aria-label={alt} muted loop playsInline preload="none" className={className} />
})

export default LoopVideo
