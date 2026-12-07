import { db } from '../../lib/db.js'
import { auth, uidFrom } from '../../lib/auth.js'
import { cleanData } from '../../lib/me.js'

// what a signed-in user follows. Authorization: Bearer <Firebase ID token>
// GET /api/me → { data } (null = nothing saved yet) · PUT /api/me { place, favorites, watches, hidden } · DELETE /api/me → account and data gone
export default async (req) => {
  const uid = await uidFrom(req)
  if (!uid) return Response.json({ error: 'niet ingelogd' }, { status: 401 })
  if (req.method === 'GET') {
    const { rows: [row] } = await db.execute({ sql: 'SELECT data FROM users WHERE uid = ?', args: [uid] })
    return Response.json({ data: row ? JSON.parse(row.data) : null }, { headers: { 'Cache-Control': 'no-store' } })
  }
  if (req.method === 'PUT') {
    const data = cleanData(await req.json().catch(() => null))
    if (!data) return Response.json({ error: 'ongeldige gegevens' }, { status: 400 })
    await db.execute({
      sql: 'INSERT INTO users (uid, data) VALUES (?, ?) ON CONFLICT (uid) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP',
      args: [uid, JSON.stringify(data)],
    })
    return new Response(null, { status: 204 })
  }
  if (req.method === 'DELETE') {
    // data first: if the second step fails the user can still sign in and try again
    await db.execute({ sql: 'DELETE FROM users WHERE uid = ?', args: [uid] })
    await auth().deleteUser(uid)
    return new Response(null, { status: 204 })
  }
  return new Response(null, { status: 405 })
}

export const config = { path: '/api/me' }
