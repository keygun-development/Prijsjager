import { db, OFFER_COLUMNS, saveOffers, attachPhotos, resolvePhotos, later } from '../../lib/db.js'
import { findOffers } from '../../lib/marktguru.js'
import { pickOffers, groupByProduct, TRACKED } from '../../lib/stores.js'

const MAX = 12
const WARM_UP = [...TRACKED.map((t) => t.query), 'getränke']

async function currentGroups(plz) {
  const { rows } = await db.execute({
    sql: `SELECT ${OFFER_COLUMNS} FROM offers o JOIN offer_seen s ON s.offer_id = o.id WHERE s.plz = ? AND o.valid_to >= ?`,
    args: [plz, new Date().toISOString()],
  })
  return groupByProduct(rows)
}

const card = (key, offers, info = offers[0]) => ({ key, productId: info.productId, name: info.name, brand: info.brand, volume: info.volume, unit: info.unit, category: info.category, image: info.image, offers })

// GET /api/home?plz=47533&fav=370483-0.25&mine=351468-1 → { favorites: [card], mine: [card], popular: [card] }
export default async (req, context) => {
  const p = new URL(req.url).searchParams
  const plz = p.get('plz') ?? ''
  const keys = (name) => (p.get(name) || '').split(',').filter(Boolean)
  const mine = keys('mine'), fav = keys('fav')
  const ok = (ks) => ks.length <= 48 && ks.every((k) => /^\d+-[\d.]*$/.test(k))
  if (!/^\d{5}$/.test(plz) || !ok(mine) || !ok(fav)) {
    return Response.json({ error: 'need 5-digit plz; mine and fav = up to 48 keys like 370483-0.25' }, { status: 400 })
  }

  let groups = await currentGroups(plz)
  if (groups.length < 6) {
    // a place nobody searched yet: fetch a few broad searches so the homepage isn't empty
    await Promise.all(WARM_UP.map(async (q) => saveOffers(pickOffers(await findOffers(q, plz)), plz)))
      .catch((e) => console.error('warm-up', e.message))
    groups = await currentGroups(plz)
  }
  const byKey = new Map(groups.map((g) => [g.key, g]))

  async function cardsFor(wanted) {
    const out = []
    for (const key of wanted) {
      if (byKey.has(key)) { out.push(card(key, byKey.get(key).offers)); continue }
      // viewed before, not on offer here now: still a card, from the latest offer we know
      const [id, volume] = key.split('-')
      const { rows: [last] } = await db.execute({
        sql: `SELECT ${OFFER_COLUMNS} FROM offers o WHERE product_id = ? AND ${volume ? 'volume = ?' : 'volume IS NULL'} ORDER BY valid_from DESC LIMIT 1`,
        args: volume ? [Number(id), Number(volume)] : [Number(id)],
      })
      if (last) out.push(card(key, [], last))
    }
    return out
  }
  const favorites = await cardsFor(fav)
  const mineCards = await cardsFor(mine.filter((k) => !fav.includes(k)))

  // popular = most opened product pages that are on offer here, filled up with what most stores have on offer
  const { rows: viewed } = await db.execute('SELECT product_id, volume FROM product_views ORDER BY views DESC LIMIT 50')
  const storeCount = (g) => new Set(g.offers.map((o) => o.store)).size
  const ranked = [
    ...viewed.map((v) => byKey.get(`${v.product_id}-${v.volume === -1 ? '' : v.volume}`)).filter(Boolean),
    ...groups.toSorted((a, b) => storeCount(b) - storeCount(a) || b.offers.length - a.offers.length),
  ]
  const skip = new Set([...mine, ...fav])
  const popular = []
  for (const g of ranked) {
    if (popular.length === MAX) break
    if (skip.has(g.key)) continue
    skip.add(g.key)
    popular.push(card(g.key, g.offers))
  }
  const all = [...favorites, ...mineCards, ...popular]
  await attachPhotos(all)
  later(context, resolvePhotos(all, 2))
  return Response.json({ favorites, mine: mineCards, popular })
}

export const config = { path: '/api/home' }
