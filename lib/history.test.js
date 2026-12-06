import { test } from 'node:test'
import assert from 'node:assert/strict'
import { priceSeries } from './history.js'

const o = (store, unitPrice, from, to) => ({ store, unitPrice, validFrom: `2026-12-${from}T00:00:00Z`, validTo: `2026-12-${to}T00:00:00Z` })

test('line breaks between offers of one store, other store unaffected', () => {
  const { stores, rows } = priceSeries([o('Lidl', 0.99, '01', '07'), o('Lidl', 0.89, '14', '20'), o('Aldi', 1.05, '01', '20')])
  assert.deepEqual(stores, ['Aldi', 'Lidl'])
  const at = (d) => rows.find((r) => r.t === Date.parse(`2026-12-${d}T00:00:00Z`))
  assert.equal(at('07').Lidl, 0.99)
  assert.equal(rows[rows.indexOf(at('07')) + 1].Lidl, null) // gap right after the offer ends
  assert.equal(at('14').Lidl, 0.89)
  assert.equal(at('14').Aldi, 1.05)
})

test('offers without dates are skipped', () => {
  assert.deepEqual(priceSeries([{ store: 'X', unitPrice: 1 }]), { stores: [], rows: [] })
})
