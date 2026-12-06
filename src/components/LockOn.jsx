// four corner brackets that fly in and snap onto the edges of whatever is inside: "target locked"
const CORNERS = [
  ['top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-[14px]', 'lock-tl'],
  ['top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-[14px]', 'lock-tr'],
  ['bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-[14px]', 'lock-bl'],
  ['bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-[14px]', 'lock-br'],
]

export default function LockOn({ children, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      {children}
      {CORNERS.map(([pos, anim]) => (
        <span key={anim} aria-hidden="true" className={`pointer-events-none absolute -m-1.5 size-6 border-deal ${pos}`}
          style={{ animation: `${anim} .55s cubic-bezier(.2, .8, .2, 1) .1s both` }} />
      ))}
    </div>
  )
}
