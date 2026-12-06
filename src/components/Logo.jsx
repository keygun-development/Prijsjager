// PrijsJager mark: a price tag caught in a scope's crosshair. The rings draw in on load, the crosshair turns on hover.
export default function Logo() {
  return (
    <svg aria-hidden="true" width="40" height="40" viewBox="0 0 40 40" className="logo flex-none overflow-visible">
      <rect width="40" height="40" rx="12" fill="var(--deal)" />
      <path d="M13 14.5h8.5l6.5 6.5-7 7-8-8z" fill="var(--on-deal)" />
      <circle cx="16.5" cy="18" r="1.6" fill="var(--deal)" />
      <g className="reticle" stroke="var(--on-deal)" strokeWidth="2" strokeLinecap="round" fill="none">
        <circle cx="20" cy="20" r="13" className="draw" style={{ '--len': 82, opacity: 0.55 }} />
        <path d="M20 3v5M20 32v5M3 20h5M32 20h5" />
      </g>
    </svg>
  )
}
