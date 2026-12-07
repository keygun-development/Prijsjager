import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanData } from './me.js'

const fav = { key: '370483-0.25', productId: 370483, volume: 0.25, unit: 'l', name: 'Red Bull', category: 'Softdrinks' }
const ok = { place: { name: 'Kleve', plz: '47533', region: 'NRW', dist: '± 20 km' }, favorites: [fav], watches: ['milka'], hidden: { Lidl: true, REWE: false } }

test('cleanData keeps valid data, drops unknown fields and stores that are not hidden', () => {
  const d = cleanData({ ...ok, admin: true, favorites: [{ ...fav, extra: 1 }] })
  assert.deepEqual(d, { ...ok, hidden: { Lidl: true } })
  assert.equal(cleanData({ ...ok, place: null }).place, null)
})

test('cleanData refuses what is not valid', () => {
  for (const bad of [null, [], {}, { ...ok, favorites: 'x' }, { ...ok, favorites: [{ ...fav, key: '1-2' }] }, { ...ok, watches: [1] },
    { ...ok, watches: Array(13).fill('x') }, { ...ok, place: { name: 'x', plz: '1' } }, { ...ok, hidden: null }]) assert.equal(cleanData(bad), null)
})
