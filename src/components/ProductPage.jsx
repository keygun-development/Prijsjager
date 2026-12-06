import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { priceSeries } from '../../lib/history.js'
import { eur, day, size } from '../format.js'
import { Back } from '../icons.jsx'
import { OfferRows } from './Offers.jsx'
import { useStored } from '../useStored.js'
import StoreFilter from './StoreFilter.jsx'
import ProductArt from './ProductArt.jsx'
import FavButton from './FavButton.jsx'
import HuntLoader from './HuntLoader.jsx'
import Tracks from './Tracks.jsx'
import StoreLogo from './StoreLogo.jsx'

const MAX_SERIES = 8 // the validated palette has 8 slots; never generate a 9th colour

export default function ProductPage({ id, volume, hidden, setHidden, onAdd }) {
  const [offers, setOffers] = useState(null)
  const [error, setError] = useState('')
  const [, setViews] = useStored('views', {})
  useEffect(() => {
    // "vaak bekeken door jou" (this browser) + "populair" (everyone)
    setViews((v) => ({ ...v, [`${id}-${volume}`]: (v[`${id}-${volume}`] ?? 0) + 1 }))
    fetch('/api/view', { method: 'POST', body: JSON.stringify({ productId: Number(id), volume: volume === '' ? null : Number(volume) }) }).catch(() => {})
  }, [id, volume, setViews])
  useEffect(() => {
    setOffers(null); setError('')
    fetch(`/api/product?${new URLSearchParams({ id, volume })}`)
      .then(async (r) => (r.ok ? setOffers(await r.json()) : setError((await r.json()).error)))
      .catch(() => setError('Kon het product niet laden.'))
  }, [id, volume])

  if (error) return <Shell><Tracks>{error === 'onbekend product' ? 'Dit product hebben we nog niet gezien. Zoek het eerst op.' : error}</Tracks></Shell>
  if (!offers) return <Shell><HuntLoader label="Prooi besluipen…" /></Shell>

  const latest = offers.at(-1)
  const now = Date.now()
  const current = offers.filter((o) => !o.validTo || Date.parse(o.validTo) >= now).filter((o) => !hidden[o.store]).sort((a, b) => a.unitPrice - b.unitPrice)
  const allStores = [...new Set(offers.map((o) => o.store))].sort()

  return (
    <Shell>
      <div className="rise-in flex flex-wrap gap-6 rounded-[20px] border border-line bg-panel p-6">
        <div className="flex flex-col items-center gap-2">
          <ProductArt size="lg" photo={latest.photo} image={latest.image} category={latest.category} volume={latest.volume} />
          <a href={latest.image} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs text-muted hover:text-ink">
            <img src={latest.image} alt={`Folderfoto van ${latest.name}`} className="size-8 rounded-md bg-white object-contain" />Folderfoto
          </a>
        </div>
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2">
          <p className="text-[13px] font-semibold tracking-wider text-muted uppercase">{[latest.brand, latest.category].filter(Boolean).join(' · ')}</p>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl font-bold">{latest.name} {size(latest)}</h1>
            <FavButton product={latest} className="relative border border-line" />
          </div>
          <p className="text-sm text-soft">{latest.description}</p>
          <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            {latest.referencePrice && <div><dt className="text-muted">Literprijs (laatste aanbieding)</dt><dd className="font-semibold">{eur(latest.referencePrice)} / {latest.unit || 'l'}</dd></div>}
            <div><dt className="text-muted">Laagste ooit gezien</dt><dd className="font-semibold">{lowest(offers)}</dd></div>
            <div><dt className="text-muted">Bijgehouden sinds</dt><dd className="font-semibold">{day(offers[0].validFrom)}</dd></div>
          </dl>
        </div>
      </div>

      <StoreFilter stores={allStores} hidden={hidden} setHidden={setHidden} />

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-xl font-bold">Nu in de aanbieding</h2>
        {current.length ? <OfferRows offers={current} onAdd={onAdd} /> : <Tracks>Op dit moment niet in de aanbieding bij de winkels die je hebt aangezet.</Tracks>}
      </section>

      <PriceChart offers={offers.filter((o) => !hidden[o.store])} allStores={allStores} />
    </Shell>
  )
}

function lowest(offers) {
  const o = offers.reduce((a, b) => (b.unitPrice < a.unitPrice ? b : a))
  return `${eur(o.unitPrice)} p/st bij ${o.store} (${day(o.validFrom)})`
}

function Shell({ children }) {
  return (
    <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
      <a href="#/" className="flex w-fit items-center gap-1 text-sm font-semibold text-soft hover:text-ink"><Back size={16} />Terug naar zoeken</a>
      {children}
    </section>
  )
}

function PriceChart({ offers, allStores }) {
  const { stores, rows } = priceSeries(offers)
  // colour follows the store (its place among all stores of this product), so hiding one never repaints the others
  const color = (s) => `var(--s${allStores.indexOf(s) + 1})`
  const drawn = stores.filter((s) => allStores.indexOf(s) < MAX_SERIES)
  return (
    <section className="flex flex-col gap-3 rounded-[20px] border border-line bg-panel p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-bold">Prijsverloop aanbiedingen</h2>
        <p className="text-[13px] text-muted">Prijs per stuk · alleen weken met een aanbieding</p>
      </div>
      {!rows.length ? <p className="text-sm text-muted">Nog geen geschiedenis voor de winkels die je hebt aangezet.</p> : (
        <>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label="Legenda">
            {drawn.map((s) => <li key={s} className="flex items-center gap-2"><span className="h-0.5 w-4 rounded" style={{ background: color(s) }} /><StoreLogo store={s} /></li>)}
          </ul>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(t) => day(new Date(t).toISOString())}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={{ stroke: 'var(--line)' }} tickLine={false} minTickGap={24} />
                <YAxis tickFormatter={eur} width={64} tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 'auto']} />
                <Tooltip cursor={{ stroke: 'var(--muted)', strokeDasharray: '3 3' }} content={ChartTip} />
                {drawn.map((s) => (
                  <Line key={s} dataKey={s} name={s} type="stepAfter" stroke={color(s)} strokeWidth={2} dot={false}
                    activeDot={{ r: 4, stroke: 'var(--panel)', strokeWidth: 2 }} connectNulls={false} isAnimationActive={false} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          {stores.length > drawn.length && <p className="text-[13px] text-muted">{stores.length - drawn.length} winkel(s) staan niet in de grafiek, wel in de tabel.</p>}
          <details className="text-sm">
            <summary className="cursor-pointer py-2 font-semibold text-soft">Toon als tabel</summary>
            <div className="overflow-x-auto">
              <table className="w-full text-left tabular-nums">
                <thead className="text-muted"><tr><th className="py-1.5 font-medium">Winkel</th><th className="font-medium">Periode</th><th className="font-medium">Prijs</th><th className="font-medium">Per stuk</th></tr></thead>
                <tbody>
                  {[...offers].reverse().map((o) => (
                    <tr key={o.id} className="border-t border-line">
                      <td className="py-1.5">{o.store}</td><td>{day(o.validFrom)} – {day(o.validTo)}</td><td>{eur(o.price)}{o.quantity > 1 && ` (${o.quantity}×)`}</td><td>{eur(o.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  )
}

// hover card: store badge instead of the store name, cheapest first
function ChartTip({ active, payload, label }) {
  const rows = (payload ?? []).filter((p) => p.value != null).sort((a, b) => a.value - b.value)
  if (!active || !rows.length) return null
  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-panel px-3 py-2.5 text-sm shadow-lg">
      <span className="text-xs text-muted">{day(new Date(label).toISOString())}</span>
      {rows.map((p) => (
        <span key={p.dataKey} className="flex items-center gap-2">
          <span className="h-0.5 w-3 rounded" style={{ background: p.color }} />
          <StoreLogo store={p.dataKey} height={20} />
          <span className="ml-auto pl-3 font-semibold tabular-nums">{eur(p.value)}</span>
        </span>
      ))}
    </div>
  )
}
