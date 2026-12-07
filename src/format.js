import { isUpcoming } from '../lib/stores.js'

export const eur = (n) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
export const day = (iso) => iso && new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
export const size = (o) => (o.volume ? `${o.volume.toLocaleString('nl-NL')} ${o.unit || 'l'}` : '')
export const productHref = (o) => `#/product/${o.productId}/${o.volume ?? ''}`
// when you can get it: "vanaf 14 dec" or "t/m 12 dec"
export const period = (o) => (isUpcoming(o) ? `vanaf ${day(o.validFrom)}` : o.validTo ? `t/m ${day(o.validTo)}` : '')
// name on the shopping list: "Red Bull Energy Drink 0,25 l · tray 24"
export const listName = (o) => [o.name, size(o)].filter(Boolean).join(' ') + (o.quantity > 1 ? ` · tray ${o.quantity}` : '') + (isUpcoming(o) ? ` · vanaf ${day(o.validFrom)}` : '')
