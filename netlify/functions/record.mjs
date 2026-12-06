import { findOffers } from '../../lib/marktguru.js'
import { pickOffers, TRACKED } from '../../lib/stores.js'
import { CATEGORIES } from '../../lib/categories.js'
import { saveOffers, resolvePhotos } from '../../lib/db.js'

// shortcut: one fixed PLZ for the scheduled history, make it per-user if the app gets more users
const PLZ = process.env.HISTORY_PLZ ?? '47533'
const QUERIES = [...TRACKED.map((t) => t.query), ...CATEGORIES.map((c) => c.query)]
const PER_RUN = 3 // scheduled functions get ~30 s; 3 searches fit, hourly runs cover every query a few times a day

export default async () => {
  const hour = Math.floor(Date.now() / 3_600_000)
  const seen = []
  for (let i = 0; i < PER_RUN; i++) {
    const q = QUERIES[(hour * PER_RUN + i) % QUERIES.length]
    const offers = pickOffers(await findOffers(q, PLZ))
    await saveOffers(offers, PLZ)
    console.log(q, offers.length, 'offers seen')
    seen.push(...offers)
  }
  await resolvePhotos(seen, 8) // Open Food Facts: ~10 searches a minute, this job runs hourly
}

export const config = { schedule: '0 * * * *' }
