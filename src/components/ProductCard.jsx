import { useState } from 'react'
import { isUpcoming, storeChoices } from '../../lib/stores.js'
import { eur, period, size, productHref } from '../format.js'
import ProductArt from './ProductArt.jsx'
import FavButton from './FavButton.jsx'
import { AddButton } from './Offers.jsx'
import StoreLogo from './StoreLogo.jsx'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'

// card: { productId, name, volume, unit, category, offers }; index staggers the entrance
// listStores: stores already on the shopping list, offered first in the store picker
export default function ProductCard({ card, hidden, index = 0, listStores = [], onAdd }) {
  const choices = storeChoices(card.offers, hidden, listStores)
  const [picked, setPicked] = useState(null)
  const offer = choices.find((o) => o.store === picked) ?? choices[0]
  const now = choices.filter((o) => !isUpcoming(o))
  const cheapest = Math.min(...now.map((o) => o.unitPrice))
  const onList = choices.filter((o) => listStores.includes(o.store))
  const rest = choices.filter((o) => !listStores.includes(o.store))
  const option = (o) => (
    <SelectItem key={o.store} value={o.store} className="min-h-10 gap-2">
      <StoreLogo store={o.store} height={20} />
      <span className="ml-auto pl-2 tabular-nums">{eur(o.unitPrice)}{o.quantity > 1 ? ' p/st' : ''}{isUpcoming(o) && ` · ${period(o)}`}</span>
    </SelectItem>
  )
  return (
    <Card className="card rise-in relative gap-0 overflow-hidden rounded-2xl py-0 hover:border-muted" style={{ '--i': index }}>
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
                {isUpcoming(offer) && <Badge className="mb-0.5 bg-hot-bg px-1.5 text-hot">{period(offer)}</Badge>}
                {now.includes(offer) && offer.unitPrice === cheapest && now.length > 1 && <Badge className="mb-0.5 bg-deal-bg px-1.5 text-deal">goedkoopst</Badge>}
                <p className="text-[13px] text-muted">
                  <span key={offer.store} className="pop inline-block font-display text-2xl font-bold text-ink">{eur(offer.unitPrice)}</span>
                  {offer.quantity > 1 && ' p/st'}
                </p>
              </div>
              {onAdd && <AddButton onAdd={() => onAdd(offer)} label={`Zet ${card.name} van ${offer.store} op lijstje`} />}
            </div>
            <Select value={offer.store} onValueChange={setPicked}>
              <SelectTrigger aria-label={`Winkel voor ${card.name}`} className="h-10! w-full rounded-xl bg-raised">
                <SelectValue><StoreLogo store={offer.store} height={20} /></SelectValue>
              </SelectTrigger>
              <SelectContent position="popper" className="rounded-xl">
                {onList.length > 0 && rest.length > 0 ? (
                  <>
                    <SelectGroup><SelectLabel>Al op je lijstje</SelectLabel>{onList.map(option)}</SelectGroup>
                    <SelectSeparator />
                    <SelectGroup><SelectLabel>Andere winkels</SelectLabel>{rest.map(option)}</SelectGroup>
                  </>
                ) : choices.map(option)}
              </SelectContent>
            </Select>
          </>
        )}
      </div>
      <FavButton product={card} className="absolute top-2 right-2 z-10" />
    </Card>
  )
}
