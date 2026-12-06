import { useEffect, useState } from 'react'

const LINES = ['Op jacht naar aanbiedingen…', 'Prijzen besluipen…', 'Folders doorzoeken…', 'Bijna raak…']
const TAGS = [40, 110, 180, 250]

// a scope sweeps over price tags and locks onto each one in turn
export default function HuntLoader({ label }) {
  const [line, setLine] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setLine((l) => (l + 1) % LINES.length), 2000)
    return () => clearInterval(t)
  }, [])
  return (
    <div role="status" className="flex flex-col items-center gap-2 rounded-[20px] border border-line bg-panel px-6 py-8">
      <svg aria-hidden="true" viewBox="0 0 290 80" className="w-full max-w-[290px]">
        <path d="M0 68h290" stroke="var(--line)" strokeWidth="2" />
        {[20, 70, 140, 205, 265].map((x) => <path key={x} d={`M${x} 68l3-7 3 7M${x + 6} 68l2-5 2 5`} stroke="var(--deal)" strokeWidth="1.5" fill="none" opacity=".6" />)}
        {TAGS.map((x, i) => (
          <g key={x} style={{ animation: `bob 1.6s ease-in-out ${i * 0.2}s infinite` }}>
            <path d={`M${x - 14} 38h18l10 10-10 10h-18z`} transform={`rotate(-90 ${x} 48)`} style={{ animation: `tag-hit 8s linear ${i * 2}s infinite` }} fill="var(--chip)" stroke="var(--line)" />
            <circle cx={x} cy={38} r="2" fill="var(--bg)" />
          </g>
        ))}
        <g style={{ animation: 'sweep 8s cubic-bezier(.6, 0, .3, 1) infinite' }}>
          <g fill="none" strokeWidth="2.5" strokeLinecap="round" style={{ animation: 'scope-lock 8s linear infinite' }} stroke="var(--muted)">
            <circle cx="0" cy="44" r="17" />
            <path d="M0 22v8M0 58v8M-22 44h8M14 44h8" />
          </g>
        </g>
      </svg>
      <p className="text-sm text-muted">{label ?? LINES[line]}</p>
    </div>
  )
}
