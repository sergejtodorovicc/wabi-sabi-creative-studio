import { faqs } from '@/lib/site'

export default function Questions() {
  return (
    <section id="questions" data-nav="light" className="bg-cream pb-24 text-carbon md:pb-40 md:pt-24">
      <div className="wrap grid gap-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <h2 className="title">Before you ask</h2>
        <div className="border-t border-carbon/15">
          {faqs.map((f) => (
            <details key={f.q} className="border-b border-carbon/15">
              <summary className="flex items-center justify-between gap-6 py-5 text-[19px] font-medium leading-7 md:text-[24px] md:leading-8">
                {f.q}
                <svg aria-hidden viewBox="0 0 20 20" width="20" height="20" className="mark shrink-0" stroke="currentColor" strokeWidth="1.5" fill="none">
                  <path d="M10 3v14M3 10h14" />
                </svg>
              </summary>
              <p className="max-w-[40rem] pb-6 text-[17px] leading-[26px] text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
