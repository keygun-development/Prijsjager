const text = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max
const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)

// what a phone may save for its user, rebuilt field by field; null when it is not valid
export function cleanData(b) {
  if (!obj(b) || !Array.isArray(b.favorites) || !Array.isArray(b.watches) || !obj(b.hidden)) return null
  if (b.favorites.length > 500 || b.watches.length > 12 || Object.keys(b.hidden).length > 200) return null
  if (!b.favorites.every((f) => obj(f) && Number.isInteger(f.productId) && text(f.name, 200)
    && (f.volume === null || Number.isFinite(f.volume)) && f.key === `${f.productId}-${f.volume ?? ''}`)) return null
  if (!b.watches.every((w) => text(w, 100)) || !Object.keys(b.hidden).every((s) => text(s, 100))) return null
  if (b.place !== null && !(obj(b.place) && /^\d{5}$/.test(b.place.plz) && text(b.place.name, 100))) return null
  const str = (v) => (text(v, 100) ? v : '')
  return {
    place: b.place && { name: b.place.name, plz: b.place.plz, region: str(b.place.region), dist: str(b.place.dist) },
    favorites: b.favorites.map((f) => ({ key: f.key, productId: f.productId, volume: f.volume, name: f.name, unit: str(f.unit), category: str(f.category) })),
    watches: [...b.watches],
    hidden: Object.fromEntries(Object.keys(b.hidden).filter((s) => b.hidden[s] === true).map((s) => [s, true])),
  }
}
