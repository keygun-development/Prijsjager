import StoreLogo from './StoreLogo.jsx'
import { useEffect, useRef, useState } from 'react'
import { eur } from '../format.js'
import { Plus, Minus } from '../icons.jsx'

// items: [{ key, name, store, price, amount, href }]
export default function ShoppingList({ items, setItems }) {
  const bump = (key, d) => setItems(items.map((i) => (i.key === key ? { ...i, amount: i.amount + d } : i)).filter((i) => i.amount > 0))
  const stores = [...new Set(items.map((i) => i.store))]
  const total = items.reduce((s, i) => s + i.price * i.amount, 0)
  const count = items.reduce((s, i) => s + i.amount, 0)
  // something was caught: bump the counter and float a "+1"
  const prev = useRef(count)
  const [caught, setCaught] = useState(0)
  useEffect(() => {
    if (count > prev.current) setCaught(Date.now())
    prev.current = count
  }, [count])
  return (
    <aside className="relative flex min-w-0 flex-[1_1_320px] flex-col gap-4 overflow-hidden rounded-[20px] border border-line bg-panel p-5 pt-6">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,var(--deal),var(--sky),var(--fav),var(--hot))]" />
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Mijn lijstje</h2>
        <span className="relative text-[13px] text-muted">
          <span key={caught} className={`inline-block ${caught ? 'bump' : ''}`}>{count}</span> items
          {caught > 0 && <span key={`+${caught}`} aria-hidden="true" className="absolute -top-1 left-0 font-semibold text-deal" style={{ animation: 'float-up .8s ease-out forwards' }}>+1</span>}
        </span>
      </div>
      {!items.length && <p className="py-6 text-center text-sm text-muted">Nog leeg. Tik op + bij een aanbieding.</p>}
      {stores.map((store) => {
        const rows = items.filter((i) => i.store === store)
        return (
          <div key={store} className="rounded-[14px] bg-raised px-3.5 py-1.5">
            <p className="flex justify-between border-b border-line py-2 text-[13px] font-semibold tracking-wide text-soft uppercase">
              <StoreLogo store={store} height={20} /><span className="tabular-nums">{eur(rows.reduce((s, i) => s + i.price * i.amount, 0))}</span>
            </p>
            {rows.map((i) => (
              <div key={i.key} className="rise-in flex min-h-11 items-center gap-2">
                <span className="flex h-6 min-w-7 flex-none items-center justify-center rounded-md bg-chip px-1.5 text-[13px] font-semibold tabular-nums">{i.amount}×</span>
                <a href={i.href} className="min-w-0 flex-1 text-sm underline-offset-2 hover:underline">{i.name}</a>
                <span className="text-sm tabular-nums">{eur(i.price * i.amount)}</span>
                <div className="flex gap-0.5">
                  <button type="button" onClick={() => bump(i.key, -1)} aria-label={`${i.amount === 1 ? 'Verwijder' : 'Eén minder'} ${i.name}`}
                    className="flex size-9 items-center justify-center rounded-[10px] text-muted hover:bg-chip hover:text-ink"><Minus size={16} width={2.2} /></button>
                  <button type="button" onClick={() => bump(i.key, 1)} aria-label={`Eén extra ${i.name}`}
                    className="flex size-9 items-center justify-center rounded-[10px] text-muted hover:bg-chip hover:text-ink"><Plus size={16} width={2.2} /></button>
                </div>
              </div>
            ))}
          </div>
        )
      })}
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <span className="text-sm text-soft">Totaal</span>
        <span className="font-display text-[26px] font-bold tabular-nums">{eur(total)}</span>
      </div>
    </aside>
  )
}
