'use client'

import { useState } from 'react'
import { CONTACT_EMAIL, services } from '@/lib/site'

/** Opens the visitor's own mail app with the message filled in, so nothing gets lost in a form that goes nowhere */
export default function Contact() {
  const [picked, setPicked] = useState<string[]>([])
  const toggle = (n: string) => setPicked((v) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n]))

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!CONTACT_EMAIL) return
    const d = new FormData(e.currentTarget)
    const name = String(d.get('name') ?? '')
    const body = [
      String(d.get('message') ?? ''),
      '',
      picked.length ? `Interested in: ${picked.join(', ')}` : '',
      d.get('link') ? `Product: ${d.get('link')}` : '',
      '',
      name,
    ].filter((l, i, a) => l || a[i - 1]).join('\n')
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`New project, ${name}`)}&body=${encodeURIComponent(body)}`
  }

  return (
    <section
      id="contact"
      data-nav="dark"
      className="relative overflow-hidden text-cream"
      style={{ background: 'linear-gradient(to bottom, #491d17 0%, #4b1c17 14%, #5d231b 32%, #501a14 46%, #36120d 58%, #4a1712 72%, #40130e 86%, #39110d 100%)' }}
    >
      <div
        className="relative h-[72svh] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[56%]"
        style={{ ['--fade' as string]: 'linear-gradient(to right, transparent 0%, #000 14%)', WebkitMaskImage: 'var(--fade)', maskImage: 'var(--fade)' }}
      >
        <img src="/media/img/phone.webp" alt="A red rotary telephone waiting on a red table" width={1800} height={2251} loading="lazy" className="h-full w-full object-cover object-[50%_46%]" />
      </div>
      <div className="wrap relative flex min-h-[100svh] flex-col justify-center pb-16 max-lg:-mt-10 max-lg:min-h-0 lg:py-28">
        <div className="lg:w-[44%]">
          <h2 className="statement">Tell us what you sell</h2>
          {!CONTACT_EMAIL && (
            <p className="mt-6 max-w-[27rem] text-[17px] leading-7 text-cream/85 md:text-[19px] md:leading-[30px]">
              We are setting up our inbox. The project form opens here as soon as it works.
            </p>
          )}
          {CONTACT_EMAIL && (
          <form onSubmit={send} className="mt-8 grid gap-3">
            <fieldset className="mb-2">
              <legend className="mb-3 text-[15px] text-cream/85">What do you need?</legend>
              <div className="flex flex-wrap gap-2">
                {services.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={picked.includes(s.name)}
                    onClick={() => toggle(s.name)}
                    className={`btn h-11 px-4 ${picked.includes(s.name) ? 'btn-cream' : 'btn-line-cream'}`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="field" name="name" required autoComplete="name" placeholder="Name" aria-label="Name" />
              <input className="field" name="link" inputMode="url" placeholder="Link to the product" aria-label="Link to the product" />
            </div>
            <textarea rows={4} className="field !h-28 resize-none py-3" name="message" required placeholder="What should people understand after they see the ad?" aria-label="Message" />
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="submit" className="btn btn-cream">Write the email</button>
              <a className="text-[15px] underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </div>
          </form>
          )}
        </div>
      </div>
    </section>
  )
}
