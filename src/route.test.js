import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute } from './route.js'

test('parseRoute', () => {
  assert.deepEqual(parseRoute(''), { page: 'home' })
  assert.deepEqual(parseRoute('#/'), { page: 'home' })
  assert.deepEqual(parseRoute('#/product/370483/0.25'), { page: 'product', id: '370483', volume: '0.25' })
  assert.deepEqual(parseRoute('#/product/370483/'), { page: 'product', id: '370483', volume: '' })
  assert.deepEqual(parseRoute('#/zoek/k%C3%A4se%20gouda').query, { q: 'käse gouda', title: 'käse gouda' })
  assert.deepEqual(parseRoute('#/categorie/kaas').query, { category: 'kaas', title: 'Kaas' })
  assert.deepEqual(parseRoute('#/favoriet/redbull-250').query, { product: 'redbull-250', title: 'Red Bull 250ml' })
  assert.deepEqual(parseRoute('#/categorie/bestaatniet'), { page: 'home' })
  assert.deepEqual(parseRoute('#/app'), { page: 'app' })
  assert.deepEqual(parseRoute('#/product/abc/1'), { page: 'home' })
})
