import { createClient } from '@libsql/client'
import { findPhoto } from './photos.js'

// local dev: file:prices.db, Netlify: Turso (set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN)
export const db = createClient({
  url: process.env.TURSO_DATABASE_URL ?? 'file:prices.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
})

// one row per marktguru offer: price history = the offers a product had over time
await db.execute(`CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT,
  description TEXT,
  store TEXT NOT NULL,
  price REAL NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price REAL NOT NULL,
  volume REAL,
  unit TEXT,
  reference_price REAL,
  image TEXT,
  valid_from TEXT,
  valid_to TEXT,
  seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`)
// offers saved before lib/stores.js dropped marktguru's placeholder brand
await db.execute(`UPDATE offers SET brand = '', name = ltrim(substr(name, length(brand) + 1)) WHERE brand LIKE 'thisisnobrand%'`)
await db.execute('CREATE INDEX IF NOT EXISTS offers_product ON offers (product_id, volume)')
// offers are regional: where we saw each one, so the homepage can show what's on offer near the chosen place
await db.execute('CREATE TABLE IF NOT EXISTS offer_seen (offer_id INTEGER NOT NULL, plz TEXT NOT NULL, PRIMARY KEY (offer_id, plz))')
// how often a product page was opened, by anyone: "populair" on the homepage. volume -1 = none
await db.execute('CREATE TABLE IF NOT EXISTS product_views (product_id INTEGER NOT NULL, volume REAL NOT NULL, views INTEGER NOT NULL, PRIMARY KEY (product_id, volume))')

// packshot per product from Open Food Facts; url NULL = looked up, no confident match (don't ask again)
await db.execute('CREATE TABLE IF NOT EXISTS product_images (product_id INTEGER PRIMARY KEY, url TEXT, checked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)')

// what each signed-in app user follows (lib/me.js has the shape); uid is Firebase's
await db.execute('CREATE TABLE IF NOT EXISTS users (uid TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)')

// same column names as the offer objects from lib/stores.js
export const OFFER_COLUMNS = `o.id, o.product_id AS productId, o.name, o.brand, o.category, o.description, o.store, o.price, o.quantity,
  o.unit_price AS unitPrice, o.volume, o.unit, o.reference_price AS referencePrice, o.image, o.valid_from AS validFrom, o.valid_to AS validTo`

export function saveOffers(offers, plz) {
  if (!offers.length) return
  return db.batch(offers.flatMap((o) => [{
    sql: `INSERT OR IGNORE INTO offers (id, product_id, name, brand, category, description, store, price, quantity, unit_price, volume, unit, reference_price, image, valid_from, valid_to)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [o.id, o.productId, o.name, o.brand, o.category, o.description, o.store, o.price, o.quantity, o.unitPrice, o.volume, o.unit, o.referencePrice, o.image, o.validFrom, o.validTo],
  }, { sql: 'INSERT OR IGNORE INTO offer_seen (offer_id, plz) VALUES (?, ?)', args: [o.id, plz] }]), 'write')
}

// adds .photo (packshot url or null) to offers or cards that have a productId
export async function attachPhotos(items) {
  const ids = [...new Set(items.map((i) => i.productId))]
  if (!ids.length) return items
  const { rows } = await db.execute({ sql: `SELECT product_id, url FROM product_images WHERE product_id IN (${ids.map(() => '?').join(',')})`, args: ids })
  const urls = new Map(rows.map((r) => [r.product_id, r.url]))
  for (const i of items) i.photo = urls.get(i.productId) ?? null
  return items
}

// look up packshots for products we never checked; at most `max`, Open Food Facts allows ~10 searches a minute
export async function resolvePhotos(items, max) {
  const todo = [...new Map(items.filter((i) => i.photo === undefined || i.photo === null).map((i) => [i.productId, i])).values()]
  if (!todo.length) return
  const { rows } = await db.execute({ sql: `SELECT product_id FROM product_images WHERE product_id IN (${todo.map(() => '?').join(',')})`, args: todo.map((i) => i.productId) })
  const checked = new Set(rows.map((r) => r.product_id))
  for (const i of todo.filter((t) => !checked.has(t.productId)).slice(0, max)) {
    let url
    try { url = await findPhoto({ name: i.name, brand: i.brand ?? '' }) } catch (e) { console.error('photo', e.message); return } // refused: try later
    await db.execute({ sql: 'INSERT OR REPLACE INTO product_images (product_id, url) VALUES (?, ?)', args: [i.productId, url] })
  }
}

// run work after the response (packshot lookups), so nobody waits for it
export const later = (context, p) => (context?.waitUntil ? context.waitUntil(p) : p.catch(() => {}))
