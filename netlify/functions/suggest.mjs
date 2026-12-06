import { db } from '../../lib/db.js'

// GET /api/suggest?q=red bu → { brands: ['Red Bull'], products: [{ productId, volume, unit, name, brand }] }
// shortcut: only knows products we've seen in an offer (marktguru has no autocomplete for us); grows as people search
export default async (req) => {
  const q = (new URL(req.url).searchParams.get('q') || '').trim()
  if (q.length < 2 || q.length > 60) return Response.json({ brands: [], products: [] })
  const like = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`)
  const start = `${like(q)}%`, word = `% ${like(q)}%`
  const brands = await db.execute({
    sql: `SELECT brand FROM offers WHERE brand LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\' GROUP BY brand ORDER BY count(*) DESC LIMIT 3`,
    args: [start, word],
  })
  const products = await db.execute({
    sql: `SELECT product_id AS productId, volume, unit, name, brand FROM offers
          WHERE name LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR brand LIKE ? ESCAPE '\\'
          GROUP BY product_id, volume ORDER BY count(*) DESC, max(valid_from) DESC LIMIT 6`,
    args: [start, word, start],
  })
  return Response.json({ brands: brands.rows.map((r) => r.brand), products: products.rows })
}

export const config = { path: '/api/suggest' }
