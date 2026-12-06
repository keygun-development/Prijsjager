// empty state: footprints walking across and ending at a question mark, "the trail goes cold"
const STEPS = [0, 1, 2, 3, 4, 5]

export default function Tracks({ children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] border border-dashed border-line px-6 py-8 text-center text-[15px] text-muted">
      <svg aria-hidden="true" viewBox="0 0 220 44" className="w-full max-w-[220px]">
        {STEPS.map((i) => (
          <g key={i} transform={`translate(${12 + i * 30} ${i % 2 ? 6 : 20})`} style={{ animation: `step 3s ease-in-out ${i * 0.3}s infinite both` }}>
            <ellipse cx="6" cy="9" rx="4.5" ry="6" fill="var(--muted)" opacity=".5" />
            <circle cx="2" cy="1" r="1.6" fill="var(--muted)" opacity=".5" /><circle cx="6" cy="0" r="1.6" fill="var(--muted)" opacity=".5" /><circle cx="10" cy="1" r="1.6" fill="var(--muted)" opacity=".5" />
          </g>
        ))}
        <text x="205" y="32" textAnchor="middle" fontSize="24" fontWeight="700" fill="var(--muted)" style={{ animation: 'step 3s ease-in-out 1.8s infinite both' }}>?</text>
      </svg>
      <p>{children}</p>
    </div>
  )
}
