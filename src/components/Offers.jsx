import StoreLogo from './StoreLogo.jsx'
import { useState } from 'react'
import { eur, day, size, productHref } from '../format.js'
import { useCountUp } from '../useCountUp.js'
import { Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import ProductArt from './ProductArt.jsx'
import FavButton from './FavButton.jsx'
import LockOn from './LockOn.jsx'

// "+" that briefly turns into a check after adding
export function AddButton({ onAdd, label, big = false }) {
  const [done, setDone] = useState(0)
  const click = () => { onAdd(); setDone(Date.now()); setTimeout(() => setDone(0), 900) }
  const icon = done ? <Check key={done} strokeWidth={3} className="draw" /> : <Plus strokeWidth={2.5} />
  if (big) {
    return <Button onClick={click} className="h-12 rounded-xl px-4.5 text-[15px] font-semibold active:scale-95">{icon}{done ? 'Op lijstje!' : 'Op lijstje'}</Button>
  }
  return (
    <Button variant="outline" size="icon" onClick={click} aria-label={label}
      className={`size-11 rounded-xl transition-all active:scale-90 ${done ? 'border-deal bg-deal text-on-deal hover:bg-deal' : 'border-deal/25 bg-deal-bg text-deal hover:border-deal hover:bg-deal-bg hover:text-deal'}`}>
      {icon}
    </Button>
  )
}

export function BestOffer({ offer, title, onAdd }) {
  const price = useCountUp(offer.price)
  return (
    <LockOn key={offer.id}>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-deal bg-deal-bg p-5 sm:p-6">
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="text-[13px] font-semibold tracking-wider text-deal uppercase">Beste keuze · {title}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-2xl font-bold sm:text-3xl">
            Ga naar {offer.store}
            <span className="rounded-md border-2 border-deal px-1.5 py-0.5 font-display text-sm tracking-widest text-deal" style={{ animation: 'stamp .5s cubic-bezier(.2, .8, .2, 1) .45s both' }}>RAAK!</span>
          </p>
          <p className="text-sm text-soft">
            <a href={productHref(offer)} className="font-medium text-ink underline-offset-2 hover:underline">{offer.name} {size(offer)}</a>
            {offer.validTo && ` · geldig t/m ${day(offer.validTo)}`}
          </p>
        </div>
        <div className="flex items-center gap-4 max-sm:w-full max-sm:justify-between">
          <div className="sm:text-right">
            <p className="font-display text-[40px] leading-none font-bold tabular-nums">{eur(price)}</p>
            <p className="mt-1 text-[13px] text-soft">{eur(offer.unitPrice)} per stuk</p>
          </div>
          <AddButton big onAdd={() => onAdd(offer)} />
        </div>
      </div>
    </LockOn>
  )
}

// rows wrap on phones: name on its own line, price and buttons underneath
const ROW = 'rise-in flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5'

export function OfferRows({ offers, onAdd }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border bg-panel">
      {offers.map((o, i) => (
        <li key={o.id} className={ROW} style={{ '--i': i }}>
          <span className="flex flex-none sm:w-24 sm:justify-center"><StoreLogo store={o.store} height={24} /></span>
          <div className="min-w-0 flex-[1_1_220px]">
            <a href={productHref(o)} className="text-[15px] font-medium underline-offset-2 hover:underline">{o.name} {size(o)}</a>
            <p className="mt-0.5 line-clamp-2 text-[13px] text-muted">{o.description}{o.validTo && ` · t/m ${day(o.validTo)}`}</p>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Price o={o} />
            <AddButton onAdd={() => onAdd(o)} label={`Zet ${o.name} van ${o.store} op lijstje`} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function Price({ o, past = false }) {
  return (
    <div className="text-right">
      {past && <p className="text-xs text-muted">laatst</p>}
      <p className={`text-base font-semibold tabular-nums ${past ? 'text-muted' : ''}`}>{eur(o.price)}</p>
      {o.quantity > 1 && <p className="mt-0.5 text-xs text-muted">{eur(o.unitPrice)} p/st</p>}
    </div>
  )
}

// many products (category / free search): one row per product + size with its cheapest store.
// past: products not on offer now, showing their last offer (no add button)
export function ProductRows({ groups, onAdd, past = false }) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border bg-panel">
      {groups.map(({ key, offers: [best, ...others] }, i) => (
        <li key={key} className={ROW} style={{ '--i': Math.min(i, 12) }}>
          <div className="flex min-w-0 flex-[1_1_240px] items-center gap-3">
            <ProductArt size="sm" photo={best.photo} image={best.image} category={best.category} volume={best.volume} className={past ? 'opacity-70 grayscale-[.4]' : ''} />
            <div className="min-w-0 flex-1">
              <a href={productHref(best)} className="text-[15px] font-medium underline-offset-2 hover:underline">{best.name} {size(best)}</a>
              {past ? (
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-muted">
                  <Badge variant="outline" className="text-muted">Nu geen aanbieding</Badge>
                  laatst bij <StoreLogo store={best.store} height={18} />{best.validTo && `t/m ${day(best.validTo)}`}
                </p>
              ) : (
                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px] text-muted">
                  Goedkoopst bij <StoreLogo store={best.store} height={18} />
                  {others.length > 0 && <a href={productHref(best)} className="underline-offset-2 hover:underline">+{others.length} {others.length === 1 ? 'andere winkel' : 'andere winkels'}</a>}
                  {best.validTo && <span>· t/m {day(best.validTo)}</span>}
                </p>
              )}
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2.5">
            <Price o={best} past={past} />
            <FavButton product={best} className="relative border" />
            {!past && <AddButton onAdd={() => onAdd(best)} label={`Zet ${best.name} van ${best.store} op lijstje`} />}
          </div>
        </li>
      ))}
    </ul>
  )
}
