import { useEffect, useState } from 'react'
import { MapPin, ChevronDown, LocateFixed } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { BORDER_PLACES, nearestNl, nearestGerman, stateNl } from '../../lib/places.js'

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

  useEffect(() => {
    if (q.trim().length < 2) return setFound(null)
    const t = setTimeout(() => searchPlaces(q.trim()).then(setFound).catch(() => setError('Zoeken naar plaatsen lukt nu niet.')), 250)
    return () => clearTimeout(t)
  }, [q])

  const done = (p) => { onChange(p); setOpen(false); setQ('') }

  async function pick(p) {
    setError('')
    // some villages have no postcode in OSM: take the one at its centre
    const plz = p.plz || (await reversePlz(p.lat, p.lon).catch(() => ({}))).postcode
    if (!/^\d{5}$/.test(plz ?? '')) return setError(`Geen postcode gevonden voor ${p.name}.`)
    done({ name: p.name, region: p.region, plz, dist: nearestNl(p.lat, p.lon) })
  }

  function useMyLocation() {
    setError('')
    navigator.geolocation.getCurrentPosition(async ({ coords: { latitude: lat, longitude: lon } }) => {
      const p = await reversePlz(lat, lon).catch(() => ({}))
      if (p.countrycode === 'DE' && p.postcode) return pick({ name: p.city ?? p.name, region: stateNl(p.state), plz: p.postcode, lat, lon })
      // in NL (or lookup failed): shop at the closest German town across the border
      const g = nearestGerman(lat, lon)
      done({ name: g.name, region: g.region, plz: g.plz, dist: g.dist })
    }, () => setError('Je locatie is niet gedeeld. Sta locatie toe in je browser of kies een plaats.'))
  }

  const list = found ?? BORDER_PLACES.filter((p) => p.show)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-11 max-w-[46vw] gap-1.5 rounded-xl bg-panel px-3 font-semibold" aria-label={`Locatie: ${place.name}, wijzigen`}>
          <MapPin className="text-deal" /><span className="truncate">{place.name}</span><ChevronDown className="text-muted" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-90 max-w-[calc(100vw-24px)] rounded-2xl p-0">
        <Command shouldFilter={false}>
          <CommandInput value={q} onValueChange={setQ} placeholder="Plaats in Duitsland, bijv. Kleve" className="h-11 text-[15px]" />
          <CommandList className="max-h-[min(420px,60vh)]">
            <CommandGroup>
              <CommandItem onSelect={useMyLocation} className="min-h-11 font-semibold text-deal">
                <LocateFixed className="text-deal" />Gebruik mijn huidige locatie
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading={found ? 'Resultaten' : 'Vlak over de grens'}>
              {list.map((p) => (
                <CommandItem key={`${p.name}-${p.lat}`} value={`${p.name}-${p.lat}`} onSelect={() => pick(p)}
                  className={`min-h-13 ${p.plz === place.plz ? 'bg-deal-bg' : ''}`}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-medium">{p.name}</span>
                    <span className="block text-xs text-muted">{[p.region, p.plz].filter(Boolean).join(' · ')}</span>
                  </span>
                  <span className="text-xs text-muted">{nearestNl(p.lat, p.lon)}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            {found?.length === 0 && <p className="px-3 py-3 text-sm text-muted">Geen Duitse plaats gevonden met die naam.</p>}
          </CommandList>
          {error && <p role="alert" className="border-t px-3 py-2.5 text-sm">{error}</p>}
        </Command>
      </PopoverContent>
    </Popover>
  )
}
