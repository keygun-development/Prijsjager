import { lazy, Suspense, useEffect, useState } from 'react'
import { groupByProduct, isUpcoming } from '../lib/stores.js'
import { CATEGORIES } from '../lib/categories.js'
import { BORDER_PLACES, nearestNl } from '../lib/places.js'
import { useStored } from './useStored.js'
import { listName, productHref } from './format.js'
import SearchBox from './components/SearchBox.jsx'
import { ART } from './components/ProductArt.jsx'
import { useFavorites, useWatches } from './favorites.js'
import { Crosshair, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Logo from './components/Logo.jsx'
import HuntLoader from './components/HuntLoader.jsx'
import Tracks from './components/Tracks.jsx'
import ThemeSwitch from './components/ThemeSwitch.jsx'
import LocationPicker from './components/LocationPicker.jsx'
import StoreFilter from './components/StoreFilter.jsx'
import ShoppingList from './components/ShoppingList.jsx'
import { BestOffer, OfferRows, ProductRows } from './components/Offers.jsx'
import AppPage, { IS_IPHONE } from './components/AppPage.jsx'
import Home from './components/Home.jsx'
import { parseRoute } from './route.js'
import { Back } from './icons.jsx'

// the product page carries the chart library: only load it when a product is opened
const ProductPage = lazy(() => import('./components/ProductPage.jsx'))

const kleve = BORDER_PLACES.find((p) => p.name === 'Kleve')
const DEFAULT_PLACE = { name: kleve.name, region: kleve.region, plz: kleve.plz, dist: nearestNl(kleve.lat, kleve.lon) }

function useRoute() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => { setHash(location.hash); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return parseRoute(hash)
}

export default function App() {
  const [place, setPlace] = useStored('place', DEFAULT_PLACE)
  const [hidden, setHidden] = useStored('hiddenStores', {})
  const [list, setList] = useStored('list2', [])
  const route = useRoute()

  // same offer twice → one row with amount + 1
  function add(o) {
    const key = String(o.id)
    const hit = list.find((i) => i.key === key)
    setList(hit
      ? list.map((i) => (i === hit ? { ...i, amount: i.amount + 1 } : i))
      : [...list, { key, name: listName(o), store: o.store, price: o.price, amount: 1, href: productHref(o) }])
  }

  return (
    <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 pt-5 pb-24 sm:gap-7 sm:px-6 sm:pt-7 lg:pb-16">
      <header className="flex items-center justify-between gap-3">
        <a href="#/" className="flex min-w-0 items-center gap-3">
          <Logo />
          <span className="min-w-0">
            <span className="block truncate font-display text-[22px] font-bold tracking-tight">Prijs<span className="text-deal">Jager</span></span>
            <span className="block text-[13px] text-muted max-sm:hidden">Alle supermarkten bij jou in de buurt</span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <LocationPicker place={place} onChange={setPlace} />
          <ThemeSwitch />
        </div>
      </header>

      <div className="flex items-start gap-6">
        {route.page === 'product' && <Suspense fallback={<div className="min-w-0 flex-1"><HuntLoader /></div>}><ProductPage id={route.id} volume={route.volume} hidden={hidden} setHidden={setHidden} onAdd={add} /></Suspense>}
        {route.page === 'app' && <AppPage />}
        {(route.page === 'home' || route.page === 'search') && (
          <section className="flex min-w-0 flex-1 flex-col gap-4">
            {route.page === 'home' && !IS_IPHONE && (
              <a href="#/app" className="flex min-h-11 w-fit items-center gap-2 rounded-full bg-deal-bg px-4 text-sm font-semibold text-deal"><Smartphone className="size-4" />Download de app</a>
            )}
            <SearchControls place={place} query={route.query} />
            {route.page === 'home'
              ? <Home place={place} hidden={hidden} setHidden={setHidden} onAdd={add} listStores={[...new Set(list.map((i) => i.store))]} />
              : <Results key={JSON.stringify(route.query)} query={route.query} place={place} hidden={hidden} setHidden={setHidden} onAdd={add} />}
          </section>
        )}
        {route.page !== 'app' && <ShoppingList items={list} setItems={setList} />}
      </div>
    </div>
  )
}

const go = (path) => { location.hash = path }

function SearchControls({ place, query = {} }) {
  const { list: favs } = useFavorites()
  const { list: watched } = useWatches()
  return (
    <>
      <h1 className="max-w-[640px] font-display text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px]">Waar is het nu het <span className="mark">goedkoopst</span>?</h1>
      <p className="-mt-1 mb-1 text-sm text-soft sm:text-[15px]">
        Aanbiedingen in winkels rond <strong className="text-ink">{place.name}</strong> ({[place.region, 'Duitsland'].filter(Boolean).join(', ')}) · {place.dist}
      </p>
      <SearchBox key={query.q ?? ''} initial={query.q ?? ''} />
      {favs.length + watched.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="mr-1 flex-none text-[13px] text-muted">Favorieten</span>
          <div className="-my-1 flex gap-2 overflow-x-auto py-1 [scrollbar-width:thin] [@media(pointer:coarse)]:[scrollbar-width:none]">
            {favs.map((f) => (
              <a key={f.key} href={productHref(f)} className="flex min-h-11 flex-none items-center gap-1.5 rounded-full border border-fav/30 bg-fav-bg px-4 text-sm font-semibold transition-transform hover:-translate-y-0.5">
                <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="#F43F5E"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" /></svg>
                {f.name}{f.volume ? ` ${f.volume.toLocaleString('nl-NL')} ${f.unit || 'l'}` : ''}
              </a>
            ))}
            {watched.map((w) => (
              <a key={w} href={`#/zoek/${encodeURIComponent(w)}`} className="flex min-h-11 flex-none items-center gap-1.5 rounded-full border border-hot/30 bg-hot-bg px-4 text-sm font-semibold transition-transform hover:-translate-y-0.5">
                <Crosshair className="size-3.5 text-hot" />{w}
              </a>
            ))}
          </div>
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="mr-1 flex-none text-[13px] text-muted">Categorieën</span>
        <div className="-my-1 flex gap-2 overflow-x-auto py-1 [scrollbar-width:thin] [@media(pointer:coarse)]:[scrollbar-width:none]">
          {CATEGORIES.map((c) => (
            <a key={c.id} href={`#/categorie/${c.id}`} aria-current={query.category === c.id ? 'page' : undefined}
              style={{ background: `var(--tint-${c.tint})` }}
              className={`group flex min-h-11 flex-none items-center gap-1.5 rounded-full border-2 py-1 pr-4 pl-1.5 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${query.category === c.id ? 'border-ink' : 'border-transparent'}`}>
              <img src={ART[c.asset]} alt="" className="size-8 transition-transform group-hover:rotate-[-8deg] group-hover:scale-110" />{c.label}
            </a>
          ))}
        </div>
      </div>
    </>
  )
}

const PAGE = 40

// a search with no offers: follow the term, home shows it as soon as it is on offer
function Follow({ term }) {
  const { isWatched, toggle } = useWatches()
  const on = isWatched(term)
  return (
    <Button onClick={() => toggle(term)} variant={on ? 'outline' : 'default'} className="mt-4 h-11 rounded-xl px-4 font-semibold">
      <Crosshair key={on} className={on ? 'spin-in' : ''} />{on ? `Je volgt “${term}”` : `Volg “${term}”`}
    </Button>
  )
}

function Results({ query, place, hidden, setHidden, onAdd }) {
  const [result, setResult] = useState(null) // null = loading, { offers } | { error }
  const [shown, setShown] = useState(PAGE)

  useEffect(() => {
    let stale = false
    setResult(null)
    const params = query.product ? { product: query.product } : query.category ? { category: query.category } : { q: query.q }
    fetch(`/api/offers?${new URLSearchParams({ plz: place.plz, ...params })}`)
      .then(async (r) => { const data = await r.json(); if (!stale) setResult(r.ok ? data : { error: data.error }) })
      .catch(() => !stale && setResult({ error: 'Kon de aanbiedingen niet laden.' }))
    return () => { stale = true }
  }, [place.plz, query.product, query.category, query.q])

  const visible = result?.offers?.filter((o) => !hidden[o.store]) ?? []
  const past = (result?.past ?? []).filter((o) => !hidden[o.store]).map((o) => ({ key: `${o.productId}-${o.volume ?? ''}`, offers: [o] }))
  const current = visible.filter((o) => !isUpcoming(o))
  const groups = groupByProduct(current)
  const soon = groupByProduct(visible.filter((o) => isUpcoming(o)))
  const stores = [...new Set([...(result?.offers ?? []).map((o) => o.store), ...Object.keys(hidden).filter((s) => hidden[s])])].sort()

  return (
    <>
      <a href="#/" className="flex w-fit items-center gap-1 text-sm font-semibold text-soft hover:text-ink"><Back size={16} />Overzicht</a>
      <StoreFilter stores={stores} hidden={hidden} setHidden={setHidden} />

      {!result && <HuntLoader />}
      {result?.error && <p role="alert" className="text-ink">Fout: {result.error}</p>}
      {result?.offers && !visible.length && (
        <Tracks>
          {result.offers.length ? 'Geen aanbiedingen bij de winkels die je hebt aangezet.' : `Het spoor loopt dood: ${query.title} is nu nergens rond ${place.name} in de aanbieding.`}
          {query.q && !result.offers.length && <Follow term={query.q} />}
        </Tracks>
      )}
      {groups.length === 1 && (
        <>
          <BestOffer offer={groups[0].offers[0]} title={query.title} onAdd={onAdd} />
          <div className="flex items-baseline justify-between px-1 pt-1">
            <h2 className="text-base font-semibold">Alle aanbiedingen</h2>
            <p className="text-[13px] text-muted">{current.length} {current.length === 1 ? 'aanbieding' : 'aanbiedingen'} · gesorteerd op prijs per stuk</p>
          </div>
          <OfferRows offers={groups[0].offers} onAdd={onAdd} />
        </>
      )}
      {groups.length > 1 && (
        <>
          <div className="flex items-baseline justify-between px-1 pt-1">
            <h2 className="text-base font-semibold">{query.title}</h2>
            <p className="text-[13px] text-muted">{groups.length} producten · per product de goedkoopste winkel</p>
          </div>
          <ProductRows groups={groups.slice(0, shown)} onAdd={onAdd} />
          {groups.length > shown && (
            <Button variant="outline" onClick={() => setShown(shown + PAGE)} className="min-h-11 self-center rounded-xl bg-panel px-5 font-semibold">
              Toon meer ({groups.length - shown} over)
            </Button>
          )}
        </>
      )}
      {soon.length > 0 && (
        <>
          <h2 className="px-1 pt-3 text-base font-semibold">Binnenkort in de aanbieding</h2>
          <ProductRows groups={soon} onAdd={onAdd} />
        </>
      )}
      {past.length > 0 && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 px-1 pt-3">
            <h2 className="text-base font-semibold">Nu geen aanbieding</h2>
            <p className="text-[13px] text-muted">eerder gezien · tik op het hartje om te volgen</p>
          </div>
          <ProductRows groups={past} past />
        </>
      )}
    </>
  )
}
