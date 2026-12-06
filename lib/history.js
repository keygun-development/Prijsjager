// Offers → rows for a step chart: { t, [store]: price per item | null }.
// A store's value is null when it had no offer at t, so the line breaks between offers.
export function priceSeries(offers) {
  const spans = offers
    .filter((o) => o.validFrom && o.validTo)
    .map((o) => ({ store: o.store, p: o.unitPrice, from: Date.parse(o.validFrom), to: Date.parse(o.validTo) }))
  const stores = [...new Set(spans.map((s) => s.store))].sort()
  const times = [...new Set(spans.flatMap((s) => [s.from, s.to, s.to + 1000]))].sort((a, b) => a - b)
  const rows = times.map((t) => {
    const row = { t }
    for (const store of stores) {
      const ps = spans.filter((s) => s.store === store && s.from <= t && t <= s.to).map((s) => s.p)
      row[store] = ps.length ? Math.min(...ps) : null
    }
    return row
  })
  return { stores, rows }
}
