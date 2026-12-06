import { test } from 'node:test'
import assert from 'node:assert/strict'
import { suggest } from './suggest.js'

const P = [
  { productId: 1, name: 'Red Bull Energy Drink', brand: 'Red Bull', onOffer: 0, seen: 5 },
  { productId: 2, name: 'Red Bull Sugarfree', brand: 'Red Bull', onOffer: 1, seen: 1 },
  { productId: 3, name: 'Rotkäppchen Sekt', brand: 'Rotkäppchen', onOffer: 1, seen: 2 },
  { productId: 4, name: "L'Oréal Elvive Shampoo", brand: "L'Oréal", onOffer: 0, seen: 1 },
]

test('prefix per word, brand first, on-offer first', () => {
  const r = suggest(P, 'red bu')
  assert.deepEqual(r.brands, ['Red Bull'])
  assert.deepEqual(r.products.map((p) => p.productId), [2, 1])
})
test('accents and word order do not matter; brand only if the brand matches', () => {
  assert.deepEqual(suggest(P, 'rotkappchen').products.map((p) => p.productId), [3])
  const e = suggest(P, 'shampoo elv')
  assert.deepEqual(e.products.map((p) => p.productId), [4])
  assert.deepEqual(e.brands, [])
})
test('too short or no match gives nothing', () => {
  assert.deepEqual(suggest(P, 'r'), { brands: [], products: [] })
  assert.deepEqual(suggest(P, 'xyz').products, [])
})
