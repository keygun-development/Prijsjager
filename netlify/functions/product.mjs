import { db, OFFER_COLUMNS, attachPhotos, resolvePhotos, later } from '../../lib/db.js'

// GET /api/product?id=370483&volume=0.25 → product info + every offer we have seen for it
export default async (req, context) => {
  const p = new URL(req.url).searchParams
  const id = Number(p.get('id'))
  if (!Number.isInteger(id)) return Response.json({ error: 'need numeric id' }, { status: 400 })
  const volume = p.get('volume')
  const { rows } = await db.execute({
    sql: `SELECT ${OFFER_COLUMNS} FROM offers o WHERE product_id = ? AND ${volume ? 'volume = ?' : 'volume IS NULL'} ORDER BY valid_from`,
    args: volume ? [id, Number(volume)] : [id],
  })
  if (!rows.length) return Response.json({ error: 'onbekend product' }, { status: 404 })
  await attachPhotos(rows)
  later(context, resolvePhotos(rows.slice(-1), 1))
  return Response.json(rows)
}

export const config = { path: '/api/product' }
