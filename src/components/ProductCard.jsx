import { useState } from 'react'
import { storeChoices } from '../../lib/stores.js'
import { eur, size, productHref } from '../format.js'
import ProductArt from './ProductArt.jsx'
import FavButton from './FavButton.jsx'
import { AddButton } from './Offers.jsx'
import { Chevron } from '../icons.jsx'

// card: { productId, name, volume, unit, category, offers }; index staggers the entrance
// listStores: stores already on the shopping list, offered first in the store picker
export default function ProductCard({ card, hidden, index = 0, listStores = [], onAdd }) {
  const choices = storeChoices(card.offers, hidden, listStores)
  const [picked, setPicked] = useState(null)
  const offer = choices.find((o) => o.store === picked) ?? choices[0]
  const cheapest = choices.length && Math.min(...choices.map((o) => o.unitPrice))
  const onList = choices.filter((o) => listStores.includes(o.store))
  const rest = choices.filter((o) => !listStores.includes(o.store))
  const option = (o) => <option key={o.store} value={o.store}>{o.store} · {eur(o.unitPrice)}{o.quantity > 1 ? ' p/st' : ''}</option>
  return (
    <div className="card rise-in relative flex flex-col overflow-hidden rounded-2xl border border-line bg-panel hover:border-muted" style={{ '--i': index }}>
      <a href={productHref(card)} className="flex flex-1 flex-col">
        <ProductArt photo={card.photo} image={card.image ?? card.offers[0]?.image} category={card.category} volume={card.volume}>
          <span aria-hidden="true" className="aim pointer-events-none absolute">
            <span className="absolute top-0 left-0 size-4 border-t-2 border-l-2 border-deal" />
            <span className="absolute top-0 right-0 size-4 border-t-2 border-r-2 border-deal" />
            <span className="absolute bottom-0 left-0 size-4 border-b-2 border-l-2 border-deal" />
            <span className="absolute right-0 bottom-0 size-4 border-r-2 border-b-2 border-deal" />
          </span>
        </ProductArt>
        <div className="flex flex-1 flex-col gap-1 p-3.5">
          <p className="line-clamp-2 min-h-[2lh] text-[15px] leading-snug font-medium">{card.name}</p>
          <p className="text-[13px] text-muted">{size(card) || ' '}</p>
        </div>
      </a>
      <div className="flex flex-col gap-2 px-3.5 pb-3.5">
        {!offer ? (
          <p className="text-sm text-muted">Nu nergens in de aanbieding</p>
        ) : (
          <>
            <div className="flex items-end justify-between gap-2">
              <div>
                {offer.unitPrice === cheapest && choices.length > 1 && <p className="text-xs font-semibold text-deal">goedkoopst</p>}
                <p className="text-[13px] text-muted">
                  <span key={offer.store} className="pop inline-block font-display text-2xl font-bold text-ink">{eur(offer.unitPrice)}</span>
                  {offer.quantity > 1 && ' p/st'}
                </p>
              </div>
              {onAdd && <AddButton onAdd={() => onAdd(offer)} label={`Zet ${card.name} van ${offer.store} op lijstje`} />}
            </div>
            <label className="relative">
              <span className="sr-only">Winkel voor {card.name}</span>
              <select value={offer.store} onChange={(e) => setPicked(e.target.value)}
                className="h-10 w-full cursor-pointer appearance-none truncate rounded-xl border border-line bg-raised pr-8 pl-3 text-sm font-medium hover:border-muted">
                {onList.length > 0 && rest.length > 0
                  ? <><optgroup label="Al op je lijstje">{onList.map(option)}</optgroup><optgroup label="Andere winkels">{rest.map(option)}</optgroup></>
                  : choices.map(option)}
              </select>
              <Chevron size={16} className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted" />
            </label>
          </>
        )}
      </div>
      <FavButton product={card} className="absolute top-2 right-2 z-10" />
    </div>
  )
}
