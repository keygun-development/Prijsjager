import { useSyncExternalStore } from 'react'

// Shared across components (the heart on a card and the chips must agree), kept in localStorage.
// An item has enough to draw a card when the product is not on offer: { key, productId, volume, unit, name, category }
const KEY = 'favorites'
const SEED = [
  { key: '370483-0.25', productId: 370483, volume: 0.25, unit: 'l', name: 'Red Bull Energy Drink', category: 'Softdrinks' },
  { key: '79644-1', productId: 79644, volume: 1, unit: 'l', name: 'Coca-Cola Zero Sugar', category: 'Softdrinks' },
]
// one localStorage list that every component sees change at once
function store(key, seed) {
  const listeners = new Set()
  let cache = null
  const read = () => {
    if (!cache) {
      try { cache = JSON.parse(localStorage.getItem(key)) ?? seed } catch { cache = seed }
    }
    return cache
  }
  const write = (list) => {
    cache = list
    localStorage.setItem(key, JSON.stringify(list))
    listeners.forEach((l) => l())
  }
  const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }
  return { read, write, subscribe }
}

const favs = store(KEY, SEED)
// followed search terms: products we never saw on offer ("elvive"); home shows them once they are
const watches = store('watches', [])

export const favKey = (p) => `${p.productId}-${p.volume ?? ''}`

export function useFavorites() {
  const list = useSyncExternalStore(favs.subscribe, favs.read)
  const isFav = (p) => list.some((f) => f.key === favKey(p))
  const toggle = (p) => favs.write(isFav(p)
    ? list.filter((f) => f.key !== favKey(p))
    : [...list, { key: favKey(p), productId: p.productId, volume: p.volume ?? null, unit: p.unit ?? '', name: p.name, category: p.category ?? '' }])
  return { list, isFav, toggle }
}

const norm = (t) => t.trim().toLowerCase().replace(/\s+/g, ' ')

export function useWatches() {
  const list = useSyncExternalStore(watches.subscribe, watches.read)
  const isWatched = (t) => list.includes(norm(t))
  const toggle = (t) => watches.write(isWatched(t) ? list.filter((w) => w !== norm(t)) : [...list, norm(t)].slice(-12))
  return { list, isWatched, toggle }
}
