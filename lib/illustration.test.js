import { test } from 'node:test'
import assert from 'node:assert/strict'
import { illustrationFor } from './illustration.js'

const art = (category, volume) => illustrationFor({ category, volume }).asset

test('real marktguru categories map to the right illustration', () => {
  assert.equal(art('Softdrinks', 0.25), 'can')
  assert.equal(art('Softdrinks', 1.25), 'soda-bottle')
  assert.equal(art('Bier', 0.5), 'beer')
  assert.equal(art('Alkoholfreies Bier', 0.5), 'beer')
  assert.equal(art('Rotweine', 0.75), 'wine')
  assert.equal(art('Weinmischgetränke', 0.33), 'wine')
  assert.equal(art('Sekt', 0.75), 'sparkling')
  assert.equal(art('Whiskey', 0.7), 'spirits')
  assert.equal(art('Kaffee'), 'coffee')
  assert.equal(art('Tee'), 'mug')
  assert.equal(art('Wasser', 1), 'water')
  assert.equal(art('Käse'), 'cheese')
  assert.equal(art('Joghurt'), 'dairy')
  assert.equal(art('Schokoladen'), 'chocolate')
  assert.equal(art('Kuchen & Feinbackwaren'), 'cookie')
  assert.equal(art('Fruchtgummi'), 'candy')
  assert.equal(art('Tiefkühlfleisch'), 'frozen')
  assert.equal(art('Eis'), 'frozen')
  assert.equal(art('Geflügel'), 'meat')
  assert.equal(art('Exotische Früchte'), 'fruit')
  assert.equal(art('Wurzelgemüse'), 'vegetable')
  assert.equal(art('Brötchen'), 'bread')
  assert.equal(art('Waschmittel'), 'detergent')
  assert.equal(art('Duschgel'), 'care')
  assert.equal(art('Brennstoffe'), 'bag')
  assert.equal(art('Reis'), 'bag')
  assert.equal(art(undefined), 'bag')
})
