import { useEffect, useState } from 'react'

// Counts a price down onto its real value: the "hunt" closing in. Off for reduced motion.
export function useCountUp(value, ms = 700) {
  const [shown, setShown] = useState(value)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(value)
    const from = value * 1.6, start = performance.now()
    let raf
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms)
      setShown(from + (value - from) * (1 - (1 - t) ** 3))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, ms])
  return shown
}
