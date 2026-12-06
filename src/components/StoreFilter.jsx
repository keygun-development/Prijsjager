import { useState } from 'react'
import { Store, Chevron, Check, X } from '../icons.jsx'

// stores: names to show; hidden: { [store]: true }
export default function StoreFilter({ stores, hidden, setHidden }) {
  const [open, setOpen] = useState(false)
  const shown = stores.filter((s) => !hidden[s]).length
  const setAll = (off) => setHidden(off ? { ...hidden, ...Object.fromEntries(stores.map((s) => [s, true])) } : {})
  if (!stores.length) return null
  return (
    <div className="rounded-2xl border border-line bg-panel">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-13 w-full items-center gap-2.5 px-4 text-left">
        <Store />
        <span className="text-[15px] font-semibold">Winkels</span>
        <span className="flex-1 text-sm text-muted">{shown === stores.length ? `Alle ${stores.length} winkels` : `${shown} van ${stores.length} zichtbaar`}</span>
        <Chevron className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="flex flex-col gap-3 px-4 pt-1 pb-4">
          <div className="flex flex-wrap gap-2">
            {stores.map((s) => {
              const on = !hidden[s]
              return (
                <button key={s} type="button" onClick={() => setHidden({ ...hidden, [s]: on })} aria-pressed={on}
                  className={`flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-sm font-medium ${on ? 'border-deal bg-deal-bg' : 'border-line text-muted line-through'}`}>
                  {on ? <Check size={16} width={2.6} className="draw" /> : <X size={16} />}{s}
                </button>
              )
            })}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <button type="button" onClick={() => setAll(false)} className="py-2 font-semibold text-deal">Alles aan</button>
            <button type="button" onClick={() => setAll(true)} className="py-2 font-semibold text-soft">Alles uit</button>
            <span className="ml-auto text-muted">Uitgezette winkels verdwijnen uit de resultaten en de grafiek</span>
          </div>
        </div>
      )}
    </div>
  )
}
