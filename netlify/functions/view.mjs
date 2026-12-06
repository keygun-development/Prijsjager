import { db } from '../../lib/db.js'

// POST /api/view { productId, volume } → one more view for "populair"
export default async (req) => {
  if (req.method !== 'POST') return new Response(null, { status: 405 })
  const { productId, volume } = await req.json().catch(() => ({}))
  const vol = volume === null || volume === '' || volume === undefined ? -1 : Number(volume)
  if (!Number.isInteger(productId) || !Number.isFinite(vol)) return Response.json({ error: 'need integer productId, numeric volume' }, { status: 400 })
  await db.execute({
    sql: 'INSERT INTO product_views (product_id, volume, views) VALUES (?, ?, 1) ON CONFLICT (product_id, volume) DO UPDATE SET views = views + 1',
    args: [productId, vol],
  })
  return new Response(null, { status: 204 })
}

export const config = { path: '/api/view' }
