// Real packshots from Open Food Facts (open database), looked up by name because marktguru gives no barcode.
// Only a confident match counts: same brand and a shared word in the name. Otherwise we keep the leaflet photo.
const norm = (s = '') => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const words = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 4)

export function pickPhoto(candidates, { name, brand }) {
  const b = words(brand)[0] ?? norm(brand).split(/\s+/)[0]
  if (!b) return null // no brand: too easy to show the wrong product
  const ours = new Set(words(name).filter((w) => !norm(brand).includes(w)))
  const hit = candidates.find((c) => c.image_front_url
    && norm(c.brands).includes(b)
    && (ours.size === 0 || words(c.product_name).some((w) => ours.has(w))))
  return hit?.image_front_url ?? null
}

// throws when OFF refuses (rate limit page instead of JSON), so the caller can retry later instead of caching a miss
export async function findPhoto({ name, brand }) {
  const url = `https://world.openfoodfacts.org/cgi/search.pl?${new URLSearchParams({
    search_terms: name, search_simple: 1, json: 1, page_size: 8, fields: 'product_name,brands,image_front_url',
  })}`
  const r = await fetch(url, { headers: { 'User-Agent': 'PrijsJager/0.1' }, signal: AbortSignal.timeout(4000) })
  const text = await r.text()
  if (!r.ok || text[0] !== '{') throw new Error(`openfoodfacts ${r.status}`)
  return pickPhoto(JSON.parse(text).products ?? [], { name, brand })
}
