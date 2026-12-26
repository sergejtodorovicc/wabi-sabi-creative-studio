import letters from '@/data/logo.json'

export const LOGO_W = 2000
export const LOGO_H = 1587
export { letters }

export default function Logo({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox={`0 0 ${LOGO_W} ${LOGO_H}`}
      className={className}
      fill="currentColor"
      fillRule="evenodd"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {letters.map((l, i) => (
        <path key={i} d={l.d} />
      ))}
    </svg>
  )
}
