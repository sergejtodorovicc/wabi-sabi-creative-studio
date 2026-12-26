'use client'

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { films, type FilmId } from '@/lib/site'
import { scroller } from '@/lib/scene'

const Ctx = createContext<(id: FilmId) => void>(() => {})

export function FilmProvider({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [id, setId] = useState<FilmId | null>(null)

  const open = useCallback((next: FilmId) => setId(next), [])

  useEffect(() => {
    if (!id) return
    dialog.current?.showModal()
    scroller.lenis?.stop()
    return () => scroller.lenis?.start()
  }, [id])

  const film = id ? films[id] : null

  return (
    <Ctx.Provider value={open}>
      {children}
      <dialog
        ref={dialog}
        aria-label={film ? `${film.name}, ${film.what}` : undefined}
        className="film m-auto w-[min(1200px,calc(100vw-32px))] bg-transparent text-cream"
        onClose={() => setId(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        {film && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="text-[15px]">
                {film.name} <span className="text-bone-2">{film.what}</span>
              </p>
              <button type="button" className="btn btn-line-cream h-10 px-4" onClick={() => dialog.current?.close()}>
                Close
              </button>
            </div>
            <video
              key={film.src}
              src={film.src}
              poster={film.poster}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full rounded-frame bg-carbon-deep"
            />
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  )
}

export function PlayFilm({ id, className = 'btn btn-cream' }: { id: FilmId; className?: string }) {
  const open = useContext(Ctx)
  const film = films[id]
  return (
    <button type="button" className={className} onClick={() => open(id)}>
      <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden fill="currentColor">
        <path d="M4 2.6v10.8c0 .5.5.8 1 .5l8.4-5.4a.6.6 0 0 0 0-1L5 2.1c-.5-.3-1 0-1 .5Z" />
      </svg>
      Play {film.name}
      <span className="tabular-nums opacity-70">{film.length}</span>
    </button>
  )
}
