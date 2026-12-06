import { db } from '../../lib/db.js'

// GET /api/products → every product we know, for instant search suggestions in the browser
// shortcut: whole list to the browser, fine up to ~20k products; above that move to server-side FTS
export default async () => {
  const { rows } = await db.execute(`
    SELECT product_id AS productId, volume, unit, name, brand, max(valid_to) >= date('now') AS onOffer, count(*) AS seen
    FROM offers GROUP BY product_id, volume`)
  return Response.json(rows, {
    headers: {
      'Cache-Control': 'public, max-age=300',
      // the CDN answers without starting the function; refreshed in the background
      'Netlify-CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
    },
  })
}

export const config = { path: '/api/products' }
