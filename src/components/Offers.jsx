import StoreLogo from './StoreLogo.jsx'
import { useState } from 'react'
import { eur, day, size, productHref } from '../format.js'
import { useCountUp } from '../useCountUp.js'
import { Plus, Check } from '../icons.jsx'
import ProductArt from './ProductArt.jsx'
import FavButton from './FavButton.jsx'
import LockOn from './LockOn.jsx'

// "+" that briefly turns into a check after adding
export function AddButton({ onAdd, label, big = false }) {
  const [done, setDone] = useState(0)
  const click = () => { onAdd(); setDone(Date.now()); setTimeout(() => setDone(0), 900) }
  if (big) {
    return (
      <button type="button" onClick={click} className="flex h-12 items-center gap-2 rounded-xl bg-deal px-4.5 text-[15px] font-semibold text-on-deal transition-transform active:scale-95">
        {done ? <Check key={done} width={2.6} className="draw" /> : <Plus width={2.4} />}{done ? 'Op lijstje!' : 'Op lijstje'}
      </button>
    )
  }
  return (
    <button type="button" onClick={click} aria-label={label}
      className={`flex size-11 flex-none items-center justify-center rounded-xl border transition-all active:scale-90 ${done ? 'border-deal bg-deal text-on-deal' : 'border-deal/25 bg-deal-bg text-deal hover:border-deal'}`}>
      {done ? <Check key={done} width={2.6} className="draw" /> : <Plus width={2.2} />}
    </button>
  )
}

export function BestOffer({ offer, title, onAdd }) {
  const price = useCountUp(offer.price)
  return (
    <LockOn key={offer.id}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-deal bg-deal-bg p-6">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="text-[13px] font-semibold tracking-wider text-deal uppercase">Beste keuze · {title}</p>
          <p className="flex items-center gap-3 font-display text-3xl font-bold">
            Ga naar {offer.store}
            <span className="rounded-md border-2 border-deal px-1.5 py-0.5 font-display text-sm tracking-widest text-deal" style={{ animation: 'stamp .5s cubic-bezier(.2, .8, .2, 1) .45s both' }}>RAAK!</span>
          </p>
          <p className="text-sm text-soft">
            <a href={productHref(offer)} className="font-medium text-ink underline-offset-2 hover:underline">{offer.name} {size(offer)}</a>
            {offer.validTo && ` · geldig t/m ${day(offer.validTo)}`}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-display text-[40px] leading-none font-bold tabular-nums">{eur(price)}</p>
            <p className="mt-1 text-[13px] text-soft">{eur(offer.unitPrice)} per stuk</p>
          </div>
          <AddButton big onAdd={() => onAdd(offer)} />
        </div>
      </div>
    </LockOn>
  )
}

export function OfferRows({ offers, onAdd }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
      {offers.map((o, i) => (
        <li key={o.id} className="rise-in flex items-center gap-4 px-4.5 py-4" style={{ '--i': i }}>
          <span className="flex w-24 flex-none justify-center"><StoreLogo store={o.store} height={24} /></span>
          <div className="min-w-0 flex-1">
            <a href={productHref(o)} className="text-[15px] font-medium underline-offset-2 hover:underline">{o.name} {size(o)}</a>
            <p className="mt-0.5 truncate text-[13px] text-muted">{o.description}{o.validTo && ` · t/m ${day(o.validTo)}`}</p>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold tabular-nums">{eur(o.price)}</p>
            {o.quantity > 1 && <p className="mt-0.5 text-xs text-muted">{eur(o.unitPrice)} p/st</p>}
          </div>
          <AddButton onAdd={() => onAdd(o)} label={`Zet ${o.name} van ${o.store} op lijstje`} />
        </li>
      ))}
    </ul>
  )
}

// many products (category / free search): one row per product + size with its cheapest store
export function ProductRows({ groups, onAdd }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-panel">
      {groups.map(({ key, offers: [best, ...others] }, i) => (
        <li key={key} className="rise-in flex items-center gap-4 px-4 py-3" style={{ '--i': Math.min(i, 12) }}>
          <ProductArt size="sm" photo={best.photo} image={best.image} category={best.category} volume={best.volume} />
          <div className="min-w-0 flex-1">
            <a href={productHref(best)} className="text-[15px] font-medium underline-offset-2 hover:underline">{best.name} {size(best)}</a>
            <p className="mt-0.5 text-[13px] text-muted">
              Goedkoopst bij <span className="font-semibold text-ink">{best.store}</span>
              {others.length > 0 && <> · <a href={productHref(best)} className="underline-offset-2 hover:underline">+{others.length} {others.length === 1 ? 'andere winkel' : 'andere winkels'}</a></>}
              {best.validTo && ` · t/m ${day(best.validTo)}`}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-semibold tabular-nums">{eur(best.price)}</p>
            {best.quantity > 1 && <p className="mt-0.5 text-xs text-muted">{eur(best.unitPrice)} p/st</p>}
          </div>
          <FavButton product={best} className="relative border border-line" />
          <AddButton onAdd={() => onAdd(best)} label={`Zet ${best.name} van ${best.store} op lijstje`} />
        </li>
      ))}
    </ul>
  )
}
