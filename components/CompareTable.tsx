'use client'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment, useState } from 'react'
import { nf, specSections, type PublicSpec } from './specRows'

export type CompareItem = { slug: string; href: string; model: string; brand: string; name: string; image: string; phase: string; spec: PublicSpec }

export function CompareTable({ items, lang, t }: { items: CompareItem[]; lang: 'th' | 'en'; t: { onlyDiff: string; viewProduct: string } }) {
  const [onlyDiff, setOnlyDiff] = useState(false)
  const specs = items.map((i) => i.spec)
  // A row "differs" only when at least two models have a value and those values
  // disagree — a blank on one side (another brand's catalog doesn't list it) isn't a difference.
  const differs = (value: (s: PublicSpec) => string | number | null) =>
    new Set(specs.map((s) => value(s)).filter((v) => v != null && v !== '' && v !== '//').map(String)).size > 1
  const sections = specSections(lang === 'en')
    .map((sec) => ({ ...sec, rows: sec.rows.filter((r) => specs.some(r.has) && (!onlyDiff || differs(r.value))) }))
    .filter((sec) => sec.rows.length)
  let zebra = 0

  return (
    <div>
      <label className="mb-3 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
        <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="size-4 accent-[var(--brand)]" />
        {t.onlyDiff}
      </label>
      <div className="overflow-x-auto rounded-2xl border border-rule bg-card">
        <table className="w-full text-sm" style={{ fontVariantNumeric: 'tabular-nums' }}>
          <thead>
            <tr className="border-b border-rule align-top">
              <th className="sticky left-0 z-20 min-w-[120px] bg-card md:min-w-[200px]" />
              {items.map((i) => (
                <th key={i.slug + i.spec.id} className="min-w-[170px] p-3 text-center font-normal">
                  <div className="relative mx-auto aspect-[4/3] w-full max-w-[200px] rounded-xl stage">
                    {i.image && <Image unoptimized src={i.image} alt={`${i.brand} ${i.model}`} fill sizes="200px" className="object-contain p-2" />}
                  </div>
                  <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-tasaki">{i.brand}</p>
                  <p className="font-bold text-heading">{i.model}</p>
                  <p className="text-xs text-muted">{i.name}</p>
                  <p className="mt-1 font-semibold text-brand">{nf(i.spec.btu)} BTU{i.phase && <span className="block text-xs font-medium text-muted">{i.phase}</span>}</p>
                  <Link href={i.href} className="mt-2 inline-block text-xs font-semibold text-brand underline-offset-2 hover:underline">{t.viewProduct} →</Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sections.map((sec) => (
              <Fragment key={sec.title}>
                <tr className="bg-brand-soft">
                  <th scope="rowgroup" className="sticky left-0 z-10 bg-brand-soft px-4 py-2 text-left text-xs font-bold uppercase tracking-wide text-brand">{sec.title}</th>
                  <td colSpan={items.length} className="bg-brand-soft" />
                </tr>
                {sec.rows.map((row) => {
                  const bg = zebra++ % 2 ? 'bg-surface' : 'bg-card'
                  const diff = differs(row.value)
                  return (
                    <tr key={sec.title + row.label} className={bg}>
                      <th scope="row" className={`sticky left-0 z-10 border-r border-rule px-3 py-2.5 text-left text-xs font-medium md:px-4 md:text-sm ${diff ? 'text-heading' : 'text-muted'} ${bg}`}>
                        {diff && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-brand-fill align-middle" aria-hidden />}{row.label}
                      </th>
                      {specs.map((s, n) => (
                        <td key={n} className={`px-3 py-2.5 text-center text-[13px] ${diff ? 'font-semibold text-heading' : 'text-ink'}`}>{row.render(s)}</td>
                      ))}
                    </tr>
                  )
                })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
