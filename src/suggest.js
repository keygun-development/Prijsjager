// instant suggestions from the product list (/api/products), filtered in the browser
export const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const words = (s) => norm(s).split(/[^a-z0-9]+/).filter(Boolean)

// every typed word must start a word of brand+name ("red bu" → Red Bull); brands first, on-offer products first
export function suggest(products, q, { brands = 3, items = 6 } = {}) {
  const typed = words(q)
  if (!typed.length || norm(q).trim().length < 2) return { brands: [], products: [] }
  const hits = (text) => { const ws = words(text); return typed.every((t) => ws.some((w) => w.startsWith(t))) }
  const found = products.filter((p) => hits(`${p.brand ?? ''} ${p.name}`))
  const byBrand = new Map()
  for (const p of found) if (p.brand && hits(p.brand)) byBrand.set(p.brand, (byBrand.get(p.brand) ?? 0) + (p.seen ?? 1))
  return {
    brands: [...byBrand].sort((a, b) => b[1] - a[1]).slice(0, brands).map(([b]) => b),
    products: found.sort((a, b) => (b.onOffer ? 1 : 0) - (a.onOffer ? 1 : 0) || (b.seen ?? 1) - (a.seen ?? 1)).slice(0, items),
  }
}
