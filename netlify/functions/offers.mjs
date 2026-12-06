import { findOffers } from '../../lib/marktguru.js'
import { pickOffers, TRACKED } from '../../lib/stores.js'
import { CATEGORIES } from '../../lib/categories.js'
import { saveOffers, attachPhotos, resolvePhotos, later } from '../../lib/db.js'

export default async (req, context) => {
  const p = new URL(req.url).searchParams
  const plz = p.get('plz') ?? ''
  const tracked = TRACKED.find((t) => t.id === p.get('product'))
  const category = CATEGORIES.find((c) => c.id === p.get('category'))
  const q = tracked?.query ?? category?.query ?? p.get('q')?.trim()
  if (!/^\d{5}$/.test(plz) || !q || q.length > 100) return Response.json({ error: 'need 5-digit plz and q, product or category' }, { status: 400 })
  let offers
  try {
    offers = pickOffers(await findOffers(q, plz), tracked?.match)
  } catch (e) {
    return Response.json({ error: `marktguru: ${e.message}` }, { status: 502 })
  }
  // every offer we see becomes price history; a DB hiccup must not break the search
  await Promise.resolve(saveOffers(offers, plz)).catch((e) => console.error('saveOffers', e.message))
  await attachPhotos(offers).catch((e) => console.error('photos', e.message))
  later(context, resolvePhotos(offers, 2))
  return Response.json(offers)
}

export const config = { path: '/api/offers' }
