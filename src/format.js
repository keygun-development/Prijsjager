export const eur = (n) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })
export const day = (iso) => iso && new Date(iso).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })
export const size = (o) => (o.volume ? `${o.volume.toLocaleString('nl-NL')} ${o.unit || 'l'}` : '')
export const productHref = (o) => `#/product/${o.productId}/${o.volume ?? ''}`
// name on the shopping list: "Red Bull Energy Drink 0,25 l · tray 24"
export const listName = (o) => [o.name, size(o)].filter(Boolean).join(' ') + (o.quantity > 1 ? ` · tray ${o.quantity}` : '')
