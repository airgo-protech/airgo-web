'use client'
import { useId, useState } from 'react'

/**
 * Work steps for phones and tablets: every number is visible in one row, and
 * tapping one shows its details underneath. Desktop shows all steps in columns
 * instead, so pages render this with `lg:hidden` beside their own list.
 */
export function StepTabs({ steps, short, label, onRed = false, className = '' }: { steps: string[][]; short: string[]; label: string; onRed?: boolean; className?: string }) {
  const [at, setAt] = useState(0)
  const id = useId()
  const line = onRed ? 'bg-white/40' : 'bg-rule'
  const dot = (on: boolean) => onRed
    ? on ? 'border-white bg-white text-brand-deep' : 'border-white/70 bg-brand-deep text-white'
    : on ? 'border-brand bg-brand-fill text-white' : 'border-rule bg-card text-heading'
  return (
    <div className={className}>
      <div role="group" aria-label={label} className="relative grid grid-cols-5">
        <span aria-hidden className={`absolute left-[10%] right-[10%] top-5 h-px ${line}`} />
        {steps.map(([title], i) => (
          <button key={title} type="button" aria-pressed={at === i} aria-controls={id} aria-label={`${i + 1}. ${title}`} onClick={() => setAt(i)} className="relative flex flex-col items-center gap-2 px-0.5">
            <span className={`grid h-10 w-10 place-items-center rounded-full border-2 text-lg font-semibold transition ${dot(at === i)}`}>{i + 1}</span>
            <span className={`text-center text-[13px] leading-tight sm:text-sm ${at === i ? 'font-semibold' : ''} ${onRed ? 'text-white' : 'text-heading'}`}>{short[i]}</span>
          </button>
        ))}
      </div>
      <div id={id} aria-live="polite" className={`mt-5 min-h-24 border-l-2 pl-4 sm:min-h-16 ${onRed ? 'border-white text-white' : 'border-brand'}`}>
        <p className={`font-semibold ${onRed ? '' : 'text-heading'}`}>{steps[at][0]}</p>
        <p className={`mt-1 text-sm leading-relaxed ${onRed ? 'text-white/90' : 'text-muted'}`}>{steps[at][1]}</p>
      </div>
    </div>
  )
}
