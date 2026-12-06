import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nearestNl, nearestGerman, BORDER_PLACES } from './places.js'

test('nearest Dutch city for border towns', () => {
  const at = (n) => BORDER_PLACES.find((p) => p.name.startsWith(n))
  assert.match(nearestNl(at('Kleve').lat, at('Kleve').lon), /Nijmegen$/)
  assert.match(nearestNl(at('Gronau').lat, at('Gronau').lon), /^± 10 km van Enschede$/)
  assert.match(nearestNl(at('Aken').lat, at('Aken').lon), /Heerlen$/)
})

test('from a Dutch location: nearest German border town', () => {
  assert.equal(nearestGerman(53.219, 6.567).name, 'Emden') // Groningen
  assert.equal(nearestGerman(51.370, 6.172).name, 'Nettetal') // Venlo
  assert.equal(nearestGerman(52.221, 6.894).name, 'Gronau') // Enschede
  assert.match(nearestGerman(51.842, 5.853).dist, /^± \d+ km van jou$/) // Nijmegen
})
