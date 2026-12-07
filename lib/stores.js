const text = (o) => `${o.product?.name ?? ''} ${o.description ?? ''}`
const brand = (o) => o.brand?.uniqueName ?? ''

export const TRACKED = [
  { id: 'redbull-250', label: 'Red Bull 250ml', query: 'red bull',
    match: (o) => brand(o) === 'red-bull' && o.volume === 0.25 },
  // "versch./weitere Sorten" offers usually include Zero, but the leaflet does not say so explicitly
  { id: 'cola-zero-1l', label: 'Coca-Cola Zero 1L', query: 'coca cola',
    match: (o) => brand(o) === 'coca-cola' && o.volume === 1 && /zero|sorten/i.test(text(o)) },
]

// marktguru has regional chains ("REWE Dortmund") and long names; for the user it's just REWE / Netto
// marktguru's placeholder brand for offers without one
const realBrand = (o) => (/^thisisnobrand/i.test(o.brand?.name ?? '') ? '' : o.brand?.name ?? '')

const storeName = (a) => (a.uniqueName.startsWith('rewe') ? 'REWE' : a.name.replace(/ Marken-Discount$/, ''))

// "Pepsi" + "Pepsi Cola" → "Pepsi Cola", "Red Bull" + "Energy Drink" → "Red Bull Energy Drink"
export const productName = (brand = '', product = '') =>
  brand && product.toLowerCase().startsWith(brand.split(' ')[0].toLowerCase()) ? product : [brand, product].filter(Boolean).join(' ')

// raw marktguru offers → flat offers, cheapest per item first
export function pickOffers(raw, match = () => true) {
  return raw
    .map((o, rank) => [o, rank])
    .filter(([o]) => o.advertisers?.length && o.price > 0 && match(o))
    .map(([o, rank]) => {
      const quantity = o.quantity || 1
      return {
        id: o.id,
        rank, // marktguru's relevance order, kept for grouping by product
        productId: o.product?.id ?? o.id,
        store: storeName(o.advertisers[0]),
        brand: realBrand(o),
        name: productName(realBrand(o), o.product?.name),
        description: o.description ?? '',
        category: o.categories?.[0]?.name ?? '',
        price: o.price,
        quantity,
        unitPrice: Math.round((o.price / quantity) * 100) / 100,
        volume: o.volume ?? null,
        unit: o.unit?.shortName ?? '',
        referencePrice: o.referencePrice ?? null,
        image: `https://mg2de.b-cdn.net/api/v1/offers/${o.id}/images/default/0/medium.jpg`,
        validFrom: o.validityDates?.[0]?.from ?? null,
        validTo: o.validityDates?.[0]?.to ?? null,
      }
    })
    .sort((a, b) => a.unitPrice - b.unitPrice)
}

// offers → one entry per product + size, in marktguru's relevance order; each with its offers cheapest first
export function groupByProduct(offers) {
  const groups = new Map()
  for (const o of offers) {
    const key = `${o.productId}-${o.volume ?? ''}`
    if (!groups.has(key)) groups.set(key, { key, offers: [] })
    groups.get(key).offers.push(o)
  }
  return [...groups.values()]
    .map((g) => ({ ...g, offers: g.offers.toSorted((a, b) => a.unitPrice - b.unitPrice), rank: Math.min(...g.offers.map((o) => o.rank ?? 0)) }))
    .sort((a, b) => a.rank - b.rank)
}

// in next week's leaflet already, but not valid yet
export const isUpcoming = (o, now = Date.now()) => Date.parse(o.validFrom) > now
// what you can buy today first, then cheap → dear, then soonest
export const byOffer = (a, b) => isUpcoming(a) - isUpcoming(b) || a.unitPrice - b.unitPrice || Date.parse(a.validFrom) - Date.parse(b.validFrom)

// a product card: lowest price per item and how many stores have it on offer, ignoring hidden stores
export function cardSummary(offers, hidden = {}) {
  const on = offers.filter((o) => !hidden[o.store])
  if (!on.length) return { from: null, perItem: false, storeCount: 0 }
  const best = on.reduce((a, b) => (b.unitPrice < a.unitPrice ? b : a))
  return { from: best.unitPrice, perItem: best.quantity > 1, storeCount: new Set(on.map((o) => o.store)).size }
}

// one offer per visible store (its cheapest valid one), not yet valid last, stores already on the shopping list first, then cheap → dear
export function storeChoices(offers, hidden = {}, listStores = []) {
  const best = new Map()
  for (const o of offers) if (!hidden[o.store] && !(best.has(o.store) && byOffer(best.get(o.store), o) <= 0)) best.set(o.store, o)
  const onList = new Set(listStores)
  return [...best.values()].sort((a, b) => isUpcoming(a) - isUpcoming(b) || onList.has(b.store) - onList.has(a.store) || byOffer(a, b))
}

// products we saw on offer before but not in the current results: their latest offer each, most recent first
export function pickPast(rows, current, max = 20) {
  const now = new Set(current.map((o) => `${o.productId}-${o.volume ?? ''}`))
  const latest = new Map()
  for (const r of rows) {
    const key = `${r.productId}-${r.volume ?? ''}`
    if (!now.has(key) && !(latest.get(key)?.validFrom >= r.validFrom)) latest.set(key, r)
  }
  return [...latest.values()].sort((a, b) => (b.validFrom ?? '').localeCompare(a.validFrom ?? '')).slice(0, max)
}
