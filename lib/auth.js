import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

// FIREBASE_SERVICE_ACCOUNT: the whole service account JSON, set in Netlify (secret)
export function auth() {
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) })
  return getAuth()
}

// the signed-in user's id, or null. Our own misconfiguration throws: that must not look like "log in again"
export async function uidFrom(req) {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) return null
  const firebase = auth()
  try {
    // true: also refuse a token of an account that was deleted, or a late save would bring its data back
    return (await firebase.verifyIdToken(token, true)).uid
  } catch (e) {
    if (['auth/argument-error', 'auth/id-token-expired', 'auth/id-token-revoked', 'auth/invalid-id-token', 'auth/user-not-found', 'auth/user-disabled'].includes(e.code)) return null
    throw e
  }
}
