import { TRACKED } from '../lib/stores.js'
import { CATEGORIES } from '../lib/categories.js'

// #/ home · #/product/370483/0.25 · #/zoek/nutella · #/categorie/kaas · #/favoriet/redbull-250 · #/app
export function parseRoute(hash) {
  const [, page, a = '', b = ''] = hash.match(/^#\/([a-z]+)\/?([^/]*)\/?([^/]*)$/) ?? []
  const arg = decodeURIComponent(a)
  if (page === 'product' && /^\d+$/.test(a) && /^[\d.]*$/.test(b)) return { page, id: a, volume: b }
  if (page === 'app') return { page }
  if (page === 'zoek' && arg.trim()) return { page: 'search', query: { q: arg, title: arg } }
  const category = page === 'categorie' && CATEGORIES.find((c) => c.id === arg)
  if (category) return { page: 'search', query: { category: category.id, title: category.label } }
  const fav = page === 'favoriet' && TRACKED.find((t) => t.id === arg)
  if (fav) return { page: 'search', query: { product: fav.id, title: fav.label } }
  return { page: 'home' }
}
