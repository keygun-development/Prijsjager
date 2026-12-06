// our own store badges: house colours + a wordmark in our font (no copies of the real logos)
const STORES = {
  Lidl: { bg: '#0050AA', fg: '#FFF000', text: 'Lidl', dot: '#E60A14' },
  Kaufland: { bg: '#E10915', fg: '#fff', text: 'Kaufland' },
  REWE: { bg: '#CC071E', fg: '#fff', text: 'REWE' },
  Netto: { bg: '#FFE500', fg: '#D5001C', text: 'Netto' },
  'ALDI SÜD': { bg: '#00005F', fg: '#fff', text: 'ALDI', dot: '#F7A600' },
  'ALDI NORD': { bg: '#1C4F9C', fg: '#fff', text: 'ALDI', dot: '#00B4E6' },
  PENNY: { bg: '#CD1414', fg: '#FFE600', text: 'PENNY' },
  EDEKA: { bg: '#FFD400', fg: '#1A3C8F', text: 'EDEKA' },
  'Getränke Hoffmann': { bg: '#003B7A', fg: '#fff', text: 'Hoffmann' },
  trinkgut: { bg: '#E30613', fg: '#fff', text: 'trinkgut' },
  Handelshof: { bg: '#004F9F', fg: '#fff', text: 'Handelshof' },
  'Thomas Philipps': { bg: '#E2001A', fg: '#fff', text: 'T. Philipps' },
  'dm-drogerie markt': { bg: '#fff', fg: '#002878', text: 'dm', dot: '#E30613' },
  Rossmann: { bg: '#C3002F', fg: '#fff', text: 'Rossmann' },
  Marktkauf: { bg: '#1A3C8F', fg: '#FFD400', text: 'Marktkauf' },
  Globus: { bg: '#00703C', fg: '#fff', text: 'Globus' },
  NORMA: { bg: '#E30613', fg: '#fff', text: 'NORMA' },
}
const byLower = Object.fromEntries(Object.entries(STORES).map(([k, v]) => [k.toLowerCase(), v]))
// unknown store: neutral badge with its own name
const styleFor = (store) => byLower[store.toLowerCase()] ?? { bg: 'var(--chip)', fg: 'var(--ink)', text: store.length > 11 ? `${store.slice(0, 10)}…` : store }

export default function StoreLogo({ store, height = 22, className = '' }) {
  const s = styleFor(store)
  const w = Math.max(44, s.text.length * 8.4 + (s.dot ? 22 : 16))
  return (
    <svg role="img" aria-label={store} width={(w / 28) * height} height={height} viewBox={`0 0 ${w} 28`} className={`flex-none ${className}`} style={{ width: (w / 28) * height, height }}>
      <title>{store}</title>
      <rect width={w} height="28" rx="7" fill={s.bg} stroke="var(--line)" strokeWidth={s.bg === '#fff' ? 1 : 0} />
      {s.dot && <circle cx="11" cy="14" r="4.5" fill={s.dot} />}
      <text x={s.dot ? (w + 14) / 2 : w / 2} y="18.5" textAnchor="middle" fill={s.fg}
        style={{ font: '800 14px "Space Grotesk", system-ui, sans-serif', letterSpacing: '-0.02em' }}>{s.text}</text>
    </svg>
  )
}
