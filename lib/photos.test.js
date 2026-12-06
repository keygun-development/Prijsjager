import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickPhoto } from './photos.js'

const c = (brands, product_name, image_front_url = `https://img/${product_name}.jpg`) => ({ brands, product_name, image_front_url })

test('accepts same brand + shared name word', () => {
  assert.equal(pickPhoto([c('Monster Beverage Corporation', 'Monster Energy Drink')], { name: 'Monster Energy Energy Drink', brand: 'Monster Energy' }), 'https://img/Monster Energy Drink.jpg')
  assert.equal(pickPhoto([c('Kerrygold, Ornua Deutschland', 'Kerrygold Cheddar herzhaft')], { name: 'Kerrygold Irische Cheddar-Scheiben', brand: 'Kerrygold' }), 'https://img/Kerrygold Cheddar herzhaft.jpg')
})

test('rejects another brand (the Emmentaler case), no brand, or no photo', () => {
  assert.equal(pickPhoto([c('Les Croisés', 'Râpé aux 3 fromages - Emmental')], { name: 'Emmentaler Switzerland Käse', brand: 'Emmentaler Switzerland' }), null)
  assert.equal(pickPhoto([c('Beck\'s', 'Pils')], { name: 'Pils', brand: '' }), null)
  assert.equal(pickPhoto([c('Beck\'s', 'Pils', null)], { name: "Beck's Pils", brand: "Beck's" }), null)
  // a different variant of the same brand is a different pack: not shown
  assert.equal(pickPhoto([c('Monster Beverage Corporation', 'Monster Energy Ultra')], { name: 'Monster Energy Energy Drink', brand: 'Monster Energy' }), null)
})

test('skips a wrong first hit and takes the matching one', () => {
  const r = pickPhoto([c('Pepsi', 'Pepsi Max'), c('Coca-Cola', 'Coca-Cola Zero Sugar')], { name: 'Coca-Cola Zero Sugar', brand: 'Coca-Cola' })
  assert.equal(r, 'https://img/Coca-Cola Zero Sugar.jpg')
})
