import { test } from 'node:test'
import assert from 'node:assert/strict'
import { RECORD_QUERIES, queriesFor } from './brands.js'

test('hourly rotation covers every term within a day', () => {
  const seen = new Set(Array.from({ length: 24 }, (_, h) => queriesFor(1000 + h)).flat())
  assert.equal(seen.size, RECORD_QUERIES.length)
  assert.ok(RECORD_QUERIES.includes('elvive'))
})
