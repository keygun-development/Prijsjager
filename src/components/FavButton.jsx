import { useState } from 'react'
import { useFavorites } from '../favorites.js'
import { Button } from '@/components/ui/button'

const DOTS = [0, 60, 120, 180, 240, 300]

// heart; catching a favourite pops it with a little burst and "Gevangen!"
export default function FavButton({ product, className = '' }) {
  const { isFav, toggle } = useFavorites()
  const [shot, setShot] = useState(0)
  const on = isFav(product)
  return (
    <Button variant="ghost" size="icon" aria-pressed={on} aria-label={on ? `Haal ${product.name} uit favorieten` : `Zet ${product.name} in favorieten`}
      onClick={(e) => { e.preventDefault(); toggle(product); if (!on) setShot(shot + 1) }}
      className={`size-10 flex-none rounded-full bg-panel/90 shadow-sm backdrop-blur transition-transform hover:scale-110 hover:bg-panel ${className}`}>
      <svg key={on} aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" className={`size-5 ${on ? 'pop' : ''}`}
        fill={on ? '#F43F5E' : 'none'} stroke={on ? '#F43F5E' : 'currentColor'} strokeWidth="2" strokeLinejoin="round">
        <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 7.9 3.6 4.5 7 4.5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.4 0 5.6 3.4 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
      </svg>
      {shot > 0 && on && (
        <span key={shot} aria-hidden="true">
          {DOTS.map((a) => (
            <span key={a} className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full bg-[#F43F5E]"
              style={{ '--a': `${a}deg`, animation: 'burst .5s ease-out forwards' }} />
          ))}
          <span className="absolute bottom-full left-1/2 mb-1 rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-bg"
            style={{ animation: 'toast 1.2s ease-out forwards' }}>Gevangen!</span>
        </span>
      )}
    </Button>
  )
}
