import { useSyncExternalStore } from 'react'

// Shared across components (the heart on a card and the chips must agree), kept in localStorage.
// An item has enough to draw a card when the product is not on offer: { key, productId, volume, unit, name, category }
const KEY = 'favorites'
const SEED = [
  { key: '370483-0.25', productId: 370483, volume: 0.25, unit: 'l', name: 'Red Bull Energy Drink', category: 'Softdrinks' },
  { key: '79644-1', productId: 79644, volume: 1, unit: 'l', name: 'Coca-Cola Zero Sugar', category: 'Softdrinks' },
]
const listeners = new Set()
let cache = null

function read() {
  if (!cache) {
    try { cache = JSON.parse(localStorage.getItem(KEY)) ?? SEED } catch { cache = SEED }
  }
  return cache
}

function write(list) {
  cache = list
  localStorage.setItem(KEY, JSON.stringify(list))
  listeners.forEach((l) => l())
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l) }

export const favKey = (p) => `${p.productId}-${p.volume ?? ''}`

export function useFavorites() {
  const list = useSyncExternalStore(subscribe, read)
  const isFav = (p) => list.some((f) => f.key === favKey(p))
  const toggle = (p) => write(isFav(p)
    ? list.filter((f) => f.key !== favKey(p))
    : [...list, { key: favKey(p), productId: p.productId, volume: p.volume ?? null, unit: p.unit ?? '', name: p.name, category: p.category ?? '' }])
  return { list, isFav, toggle }
}
