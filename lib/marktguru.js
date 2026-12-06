import { search } from 'marktguru'

// shortcut: marktguru@0.0.6 throws TypeError on `results: null` (no hits); drop this catch if the lib fixes it
export const findOffers = (q, plz) =>
  search(q, { limit: 500, zipCode: plz }).catch((e) => (e instanceof TypeError ? [] : Promise.reject(e)))
