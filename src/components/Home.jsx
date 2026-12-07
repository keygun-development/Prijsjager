import { useEffect, useState } from 'react'
import { useStored } from '../useStored.js'
import { useFavorites, useWatches } from '../favorites.js'
import { Crosshair, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { eur, period } from '../format.js'
import { isUpcoming } from '../../lib/stores.js'
import ProductCard from './ProductCard.jsx'
import StoreFilter from './StoreFilter.jsx'
import HuntLoader from './HuntLoader.jsx'
import Tracks from './Tracks.jsx'

const MINE = 12
const HEART = <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
const EYE = <path d="M12 5C6.5 5 2.7 9.2 1.5 12c1.2 2.8 5 7 10.5 7s9.3-4.2 10.5-7C21.3 9.2 17.5 5 12 5zm0 11a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm0-2.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z" fillRule="evenodd" />
const CLOCK = <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5v4.600l3.300 2-1 1.700L11 12.700V7z" fillRule="evenodd" />
const FLAME = <path d="M12 2c1 3.2 4.5 5.4 5.6 9 1.3 4.4-1.5 9-5.6 9S5 17.4 6.2 13.2c.5-1.8 1.6-3 2.6-3.8-.1 1.7.6 3 1.8 3.6C10.2 9.8 10.8 5.2 12 2z" />

export default function Home({ place, hidden, setHidden, onAdd, listStores }) {
  const [views] = useStored('views', {})
  const { list: favs } = useFavorites()
  const [data, setData] = useState(null) // null = loading, { favorites, mine, popular } | { error }
  const fav = favs.map((f) => f.key).join(',')
  const mine = Object.entries(views).filter(([k]) => !favs.some((f) => f.key === k))
    .sort((a, b) => b[1] - a[1]).slice(0, MINE).map(([key]) => key).join(',')

  useEffect(() => {
    let stale = false
    fetch(`/api/home?${new URLSearchParams({ plz: place.plz, mine, fav })}`)
      .then(async (r) => { const j = await r.json(); if (!stale) setData(r.ok ? j : { error: j.error }) })
      .catch(() => !stale && setData({ error: 'Kon de producten niet laden.' }))
    return () => { stale = true }
  }, [place.plz, mine, fav])

  const shop = { onAdd, listStores }
  if (!data) return <HuntLoader />
  if (data.error) return <p role="alert">Fout: {data.error}</p>
  // a favourite the server knows nothing about (never seen on offer) still gets a card from what we stored
  const favCards = favs.map((f) => data.favorites?.find((c) => c.key === f.key) ?? { ...f, offers: [] })
  const all = [...favCards, ...data.mine, ...data.popular]
  const stores = [...new Set([...all.flatMap((c) => c.offers.map((o) => o.store)), ...Object.keys(hidden).filter((s) => hidden[s])])].sort()
  // popular products you cannot buy yet get their own section
  const later = (c) => { const on = c.offers.filter((o) => !hidden[o.store]); return on.length > 0 && on.every((o) => isUpcoming(o)) }
  const soon = data.popular.filter(later)
  return (
    <>
      <StoreFilter stores={stores} hidden={hidden} setHidden={setHidden} />
      <Watches plz={place.plz} hidden={hidden} />
      {favCards.length > 0 && <Cards title="Favorieten" tone="fav" icon={HEART} note="tik op het hartje om te volgen" cards={favCards} hidden={hidden} {...shop} />}
      {data.mine.length > 0 && <Cards title="Vaak bekeken door jou" tone="sky" icon={EYE} cards={data.mine} hidden={hidden} {...shop} />}
      <Cards title="Populair" tone="hot" icon={FLAME} note={`in de aanbieding rond ${place.name}`} cards={data.popular.filter((c) => !later(c))} hidden={hidden} {...shop} />
      {soon.length > 0 && <Cards title="Binnenkort" tone="sky" icon={CLOCK} note="nog niet in de winkel" cards={soon} hidden={hidden} {...shop} />}
    </>
  )
}

function Cards({ title, tone, icon, note, cards, hidden, onAdd, listStores }) {
  return (
    <section className="flex flex-col gap-3 pt-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 px-1">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-bold">
          <span className="flex size-9 items-center justify-center rounded-xl" style={{ background: `var(--${tone}-bg)`, color: `var(--${tone})` }}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">{icon}</svg>
          </span>
          {title}
        </h2>
        {note && <p className="text-[13px] text-muted">{note}</p>}
      </div>
      {cards.length ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-3">
          {cards.map((c, i) => <ProductCard key={c.key} card={c} hidden={hidden} index={i} onAdd={onAdd} listStores={listStores} />)}
        </div>
      ) : <Tracks>Het spoor loopt dood. Kies een categorie of zoek een product.</Tracks>}
    </section>
  )
}

// followed search terms: one search each (max 6), a loud card for the ones on offer now
function Watches({ plz, hidden }) {
  const { list, toggle } = useWatches()
  const [hits, setHits] = useState({})
  const terms = list.slice(-6)
  useEffect(() => {
    let stale = false
    for (const t of terms) {
      fetch(`/api/offers?${new URLSearchParams({ plz, q: t })}`).then((r) => r.json())
        .then((d) => !stale && setHits((h) => ({ ...h, [t]: d.offers ?? [] }))).catch(() => {})
    }
    return () => { stale = true }
  }, [plz, terms.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!terms.length) return null
  return (
    <section className="flex flex-col gap-3 pt-2">
      <h2 className="flex items-center gap-2.5 px-1 font-display text-xl font-bold">
        <span className="flex size-9 items-center justify-center rounded-xl bg-hot-bg text-hot"><Crosshair className="size-5" /></span>
        Gevolgde zoektermen
      </h2>
      <div className="flex flex-wrap gap-2.5">
        {terms.map((t) => {
          const found = (hits[t] ?? []).filter((o) => !hidden[o.store])
          const on = found.filter((o) => !isUpcoming(o))
          const next = found.toSorted((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0]
          const from = on.length ? Math.min(...on.map((o) => o.unitPrice)) : null
          return from != null ? (
            <a key={t} href={`#/zoek/${encodeURIComponent(t)}`}
              className="rise-in flex min-h-14 flex-[1_1_260px] items-center gap-3 rounded-2xl border-2 border-hot bg-hot-bg px-4 py-2 transition-transform hover:-translate-y-0.5">
              <Crosshair className="pop size-6 flex-none text-hot" />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">“{t}” is in de aanbieding!</span>
                <span className="block text-sm text-soft">vanaf {eur(from)} bij {new Set(on.map((o) => o.store)).size} winkel(s)</span>
              </span>
            </a>
          ) : (
            <span key={t} className="flex min-h-11 items-center gap-1 rounded-full border bg-panel pr-1 pl-4 text-sm">
              {t} <span className="text-muted">· {next ? period(next) : hits[t] ? 'nog niets' : '…'}</span>
              <Button variant="ghost" size="icon" onClick={() => toggle(t)} aria-label={`Stop met volgen van ${t}`} className="size-9 rounded-full text-muted"><X /></Button>
            </span>
          )
        })}
      </div>
    </section>
  )
}
