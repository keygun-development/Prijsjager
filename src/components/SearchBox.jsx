import { useEffect, useId, useState } from 'react'
import { CATEGORIES } from '../../lib/categories.js'
import { productHref, size } from '../format.js'
import { Search as SearchIcon } from '../icons.jsx'

const go = (path) => { location.hash = path }
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// search field with suggestions: brands (search), products (product page), categories
export default function SearchBox({ initial = '' }) {
  const [text, setText] = useState(initial)
  const [found, setFound] = useState({ brands: [], products: [] })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const id = useId()
  const q = text.trim()

  useEffect(() => {
    if (q.length < 2) { setFound({ brands: [], products: [] }); return }
    const ctl = new AbortController()
    const t = setTimeout(() => fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: ctl.signal })
      .then((r) => r.json()).then(setFound).catch(() => {}), 150)
    return () => { clearTimeout(t); ctl.abort() }
  }, [q])

  const cats = q.length < 2 ? [] : CATEGORIES.filter((c) => norm(c.label).startsWith(norm(q)) || norm(c.query).startsWith(norm(q)))
  const options = [
    ...found.brands.map((b) => ({ key: `b${b}`, label: b, note: 'alle producten', href: `#/zoek/${encodeURIComponent(b)}` })),
    ...found.products.map((p) => ({ key: `p${p.productId}-${p.volume}`, label: `${p.name} ${size(p)}`.trim(), note: 'product', href: productHref(p) })),
    ...cats.map((c) => ({ key: `c${c.id}`, label: c.label, note: 'categorie', href: `#/categorie/${c.id}` })),
  ]
  const shown = open && options.length > 0

  const pick = (o) => { setOpen(false); setActive(-1); if (o.note === 'alle producten') setText(o.label); go(o.href) }
  const submit = (e) => {
    e.preventDefault()
    if (shown && active >= 0) return pick(options[active])
    if (q) { setOpen(false); go(`#/zoek/${encodeURIComponent(q)}`) }
  }
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!options.length) return
      e.preventDefault(); setOpen(true)
      setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % options.length : (a <= 0 ? options.length : a) - 1))
    } else if (e.key === 'Escape') { setOpen(false); setActive(-1) }
  }

  return (
    <form className="flex flex-wrap gap-2.5" onSubmit={submit} role="search">
      <div className="relative flex-[1_1_320px]">
        <label className="flex h-13 items-center gap-2.5 rounded-[14px] border border-line bg-panel px-4 text-muted focus-within:border-muted">
          <SearchIcon size={20} />
          <span className="sr-only">Zoek product</span>
          <input value={text} placeholder="Zoek elk product, bijv. Nutella of Persil…" autoComplete="off"
            role="combobox" aria-expanded={shown} aria-controls={`${id}-list`} aria-autocomplete="list"
            aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined}
            onChange={(e) => { setText(e.target.value); setOpen(true); setActive(-1) }}
            onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={onKey}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted" />
        </label>
        {shown && (
          <ul id={`${id}-list`} role="listbox" aria-label="Suggesties"
            className="rise-in absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-[14px] border border-line bg-panel py-1.5 shadow-xl">
            {options.map((o, i) => (
              <li key={o.key} id={`${id}-${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); pick(o) }} onMouseEnter={() => setActive(i)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 text-[15px] ${i === active ? 'bg-chip' : ''}`}>
                <span className="truncate"><Highlight text={o.label} q={q} /></span>
                <span className="flex-none text-xs text-muted">{o.note}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button className="h-13 rounded-[14px] bg-deal px-6 text-[15px] font-semibold text-on-deal shadow-sm transition-transform hover:-translate-y-0.5 active:scale-95">Zoeken</button>
    </form>
  )
}

function Highlight({ text, q }) {
  const i = norm(text).indexOf(norm(q))
  if (i < 0) return text
  return <>{text.slice(0, i)}<strong className="font-semibold text-ink">{text.slice(i, i + q.length)}</strong>{text.slice(i + q.length)}</>
}
