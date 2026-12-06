import { useEffect, useRef, useState } from 'react'
import { BORDER_PLACES, nearestNl, nearestGerman, stateNl } from '../../lib/places.js'
import { Pin, Chevron, Search, Locate } from '../icons.jsx'

const PHOTON = 'https://photon.komoot.io'
const reversePlz = (lat, lon) =>
  fetch(`${PHOTON}/reverse?lat=${lat}&lon=${lon}&lang=de`).then((r) => r.json()).then((j) => j.features?.[0]?.properties ?? {})

// Photon (OpenStreetMap) allows type-ahead; results are limited to Germany
async function searchPlaces(q) {
  const url = `${PHOTON}/api/?q=${encodeURIComponent(q)}&limit=10&lang=de&layer=city&layer=locality&layer=district&bbox=5.8,47.2,15.1,55.1`
  const { features = [] } = await (await fetch(url)).json()
  return features
    .filter((f) => f.properties.countrycode === 'DE')
    .map(({ properties: p, geometry: { coordinates: [lon, lat] } }) => ({
      name: p.name, region: stateNl(p.state), plz: p.postcode?.split(/[;,]/)[0] ?? '', lat, lon,
    }))
    .slice(0, 6)
}

export default function LocationPicker({ place, onChange }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [found, setFound] = useState(null)
  const [error, setError] = useState('')
  const box = useRef(null)

  useEffect(() => {
    if (!open) return
    const close = (e) => box.current && !box.current.contains(e.target) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])

  useEffect(() => {
    if (q.trim().length < 2) return setFound(null)
    const t = setTimeout(() => searchPlaces(q.trim()).then(setFound).catch(() => setError('Zoeken naar plaatsen lukt nu niet.')), 250)
    return () => clearTimeout(t)
  }, [q])

  async function pick(p) {
    setError('')
    // some villages have no postcode in OSM: take the one at its centre
    const plz = p.plz || (await reversePlz(p.lat, p.lon).catch(() => ({}))).postcode
    if (!/^\d{5}$/.test(plz ?? '')) return setError(`Geen postcode gevonden voor ${p.name}.`)
    onChange({ name: p.name, region: p.region, plz, dist: nearestNl(p.lat, p.lon) })
    setOpen(false); setQ('')
  }

  function useMyLocation() {
    setError('')
    navigator.geolocation.getCurrentPosition(async ({ coords: { latitude: lat, longitude: lon } }) => {
      const p = await reversePlz(lat, lon).catch(() => ({}))
      if (p.countrycode === 'DE' && p.postcode) return pick({ name: p.city ?? p.name, region: stateNl(p.state), plz: p.postcode, lat, lon })
      // in NL (or lookup failed): shop at the closest German town across the border
      const g = nearestGerman(lat, lon)
      onChange({ name: g.name, region: g.region, plz: g.plz, dist: g.dist })
      setOpen(false); setQ('')
    }, () => setError('Je locatie is niet gedeeld. Sta locatie toe in je browser of kies een plaats.'))
  }

  const list = found ?? BORDER_PLACES.filter((p) => p.show)
  return (
    <div ref={box} className="relative" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`Locatie: ${place.name}, wijzigen`}
        className="flex h-11 items-center gap-2 rounded-xl border border-line bg-panel pr-3 pl-3.5 text-sm font-semibold">
        <Pin size={16} className="text-deal" />{place.name}<Chevron size={16} className="text-muted" />
      </button>
      {open && (
        <div className="absolute top-13 right-0 z-20 flex w-90 max-w-[calc(100vw-48px)] flex-col gap-2 rounded-2xl border border-line bg-panel p-3 shadow-2xl shadow-black/30">
          <label className="flex h-11 items-center gap-2 rounded-[10px] bg-raised px-3 text-muted">
            <Search size={16} />
            <span className="sr-only">Zoek een plaats in Duitsland</span>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Plaats in Duitsland, bijv. Kleve"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
          </label>
          <button type="button" onClick={useMyLocation} className="flex min-h-11 items-center gap-2.5 rounded-[10px] px-2.5 text-left text-sm font-semibold text-deal hover:bg-raised">
            <Locate size={16} />Gebruik mijn huidige locatie
          </button>
          <p className="mx-2.5 mt-1 text-xs font-semibold tracking-wider text-muted uppercase">{found ? 'Resultaten' : 'Vlak over de grens'}</p>
          {list.map((p) => (
            <button key={`${p.name}-${p.lat}`} type="button" onClick={() => pick(p)} aria-pressed={p.plz === place.plz}
              className={`flex min-h-13 items-center gap-2.5 rounded-[10px] px-2.5 py-1.5 text-left hover:bg-raised ${p.plz === place.plz ? 'bg-deal-bg' : ''}`}>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{p.name}</span>
                <span className="block text-xs text-muted">{[p.region, p.plz].filter(Boolean).join(' · ')}</span>
              </span>
              <span className="text-xs text-muted">{nearestNl(p.lat, p.lon)}</span>
            </button>
          ))}
          {found?.length === 0 && <p className="px-2.5 py-3 text-sm text-muted">Geen Duitse plaats gevonden met die naam.</p>}
          {error && <p role="alert" className="px-2.5 py-2 text-sm text-ink">{error}</p>}
        </div>
      )}
    </div>
  )
}
