import { findOffers } from '../../lib/marktguru.js'
import { pickOffers } from '../../lib/stores.js'
import { queriesFor } from '../../lib/brands.js'
import { saveOffers, resolvePhotos } from '../../lib/db.js'

// shortcut: one fixed PLZ for the scheduled history, make it per-user if the app gets more users
const PLZ = process.env.HISTORY_PLZ ?? '47533'

export default async () => {
  const qs = queriesFor(Math.floor(Date.now() / 3_600_000))
  const found = await Promise.all(qs.map(async (q) => {
    try {
      const offers = pickOffers(await findOffers(q, PLZ))
      await saveOffers(offers, PLZ)
      console.log(q, offers.length, 'offers seen')
      return offers
    } catch (e) { console.error(q, e.message); return [] } // one failing term must not lose the others
  }))
  await resolvePhotos(found.flat(), 8) // Open Food Facts: ~10 searches a minute, this job runs hourly
}

export const config = { schedule: '0 * * * *' }
