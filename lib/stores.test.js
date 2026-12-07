import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickOffers, groupByProduct, cardSummary, productName, TRACKED } from './stores.js'

const offer = (store, brand, volume, price, quantity = 1, description = '') => ({
  id: Math.random(), advertisers: [{ uniqueName: store.toLowerCase(), name: store }], brand: { uniqueName: brand, name: brand },
  product: { id: 1, name: 'x' }, volume, price, quantity, description,
})

test('all stores, sorted by price per item, regional REWE merged', () => {
  const r = pickOffers([
    offer('Netto Marken-Discount', 'red-bull', 0.25, 0.99),
    offer('REWE Dortmund', 'red-bull', 0.25, 1.19),
    offer('Trinkgut', 'red-bull', 0.25, 22.79, 24),
  ])
  assert.deepEqual(r.map((o) => [o.store, o.unitPrice]), [['Trinkgut', 0.95], ['Netto', 0.99], ['REWE', 1.19]])
})

test('tracked matchers filter size and variant', () => {
  const [redbull, cola] = TRACKED
  assert.equal(pickOffers([offer('Edeka', 'red-bull', 0.473, 1.5)], redbull.match).length, 0)
  assert.equal(pickOffers([offer('Edeka', 'coca-cola', 1, 1.1, 1, 'Zero Sugar')], cola.match).length, 1)
  assert.equal(pickOffers([offer('Edeka', 'coca-cola', 2, 1.49, 1, 'Zero Sugar')], cola.match).length, 0)
  assert.equal(pickOffers([offer('Edeka', 'coca-cola', 1, 1.1, 1, 'Classic')], cola.match).length, 0)
})

test('groupByProduct: one group per product + size, relevance order kept, cheapest first inside', () => {
  const o = (productId, volume, store, unitPrice, rank) => ({ productId, volume, store, unitPrice, rank })
  const g = groupByProduct([o(2, 1, 'Lidl', 1.2, 3), o(1, 0.33, 'Aldi', 0.6, 0), o(2, 1, 'REWE', 0.9, 5), o(2, 0.5, 'Lidl', 0.8, 1)])
  assert.deepEqual(g.map((x) => x.key), ['1-0.33', '2-0.5', '2-1'])
  assert.deepEqual(g[2].offers.map((x) => x.store), ['REWE', 'Lidl'])
})

test('cardSummary: vanaf price per item, store count, hidden stores ignored', () => {
  const o = (store, unitPrice, quantity = 1) => ({ store, unitPrice, quantity })
  const offers = [o('Lidl', 0.99), o('Trinkgut', 0.95, 24), o('Lidl', 1.05), o('REWE', 1.19)]
  assert.deepEqual(cardSummary(offers), { from: 0.95, perItem: true, storeCount: 3 })
  assert.deepEqual(cardSummary(offers, { Trinkgut: true }), { from: 0.99, perItem: false, storeCount: 2 })
  assert.deepEqual(cardSummary([]), { from: null, perItem: false, storeCount: 0 })
})

test('pickOffers drops marktguru placeholder brand', async () => {
  const { pickOffers } = await import('./stores.js')
  const [o] = pickOffers([{ ...offer('Lidl', 'x', 1, 1), brand: { name: 'thisisnobrand123' }, product: { name: 'Gouda' } }])
  assert.equal(o.brand, '')
  assert.equal(o.name, 'Gouda')
})

test('productName does not repeat the brand', () => {
  assert.equal(productName('Pepsi', 'Pepsi Cola'), 'Pepsi Cola')
  assert.equal(productName('Red Bull', 'Energy Drink'), 'Red Bull Energy Drink')
  assert.equal(productName('Coca-Cola', 'Cola'), 'Coca-Cola Cola')
  assert.equal(productName(undefined, 'Bananen'), 'Bananen')
})

test('storeChoices: cheapest per store, list stores first, hidden left out', async () => {
  const { storeChoices } = await import('./stores.js')
  const o = (store, unitPrice) => ({ store, unitPrice })
  const offers = [o('Lidl', 0.75), o('REWE', 0.89), o('Netto', 0.99), o('REWE', 0.79), o('PENNY', 0.6)]
  assert.deepEqual(storeChoices(offers).map((x) => `${x.store} ${x.unitPrice}`), ['PENNY 0.6', 'Lidl 0.75', 'REWE 0.79', 'Netto 0.99'])
  assert.deepEqual(storeChoices(offers, { PENNY: true }, ['Netto', 'REWE']).map((x) => x.store), ['REWE', 'Netto', 'Lidl'])
})

test('pickPast: latest row per product, skips what is on offer now', async () => {
  const { pickPast } = await import('./stores.js')
  const r = (productId, volume, validFrom, store) => ({ productId, volume, validFrom, store })
  const rows = [r(1, 0.5, '2026-10-01', 'Lidl'), r(1, 0.5, '2026-11-01', 'REWE'), r(2, null, '2026-09-01', 'Netto'), r(3, 1, '2026-12-01', 'PENNY')]
  const past = pickPast(rows, [{ productId: 3, volume: 1 }])
  assert.deepEqual(past.map((p) => `${p.productId} ${p.store}`), ['1 REWE', '2 Netto'])
  assert.equal(pickPast(rows, [], 1).length, 1)
})

test('offers that are not valid yet never beat one you can buy today', async () => {
  const { storeChoices, isUpcoming } = await import('./stores.js')
  const o = (store, unitPrice, days) => ({ store, unitPrice, validFrom: new Date(Date.now() + days * 86_400_000).toISOString() })
  const offers = [o('Lidl', 0.5, 5), o('Lidl', 0.9, -1), o('Netto', 0.4, 2), o('REWE', 0.99, -1)]
  assert.deepEqual(storeChoices(offers, {}, ['Netto']).map((x) => `${x.store} ${x.unitPrice}`), ['Lidl 0.9', 'REWE 0.99', 'Netto 0.4'])
  assert.equal(isUpcoming({ validFrom: null }), false)
})
