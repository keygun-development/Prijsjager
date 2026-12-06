import { useState } from 'react'
import { illustrationFor } from '../../lib/illustration.js'

// our own illustrations, one per product type (src/assets/products)
export const ART = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/products/*.svg', { eager: true, query: '?url', import: 'default' }))
    .map(([path, url]) => [path.match(/([\w-]+)\.svg$/)[1], url]),
)
const SIZES = { sm: 'size-14 rounded-xl', md: 'h-36 w-full', lg: 'size-40 rounded-2xl' }

// packshot (Open Food Facts) → leaflet photo (marktguru) → our illustration; a broken image moves to the next
export default function ProductArt({ photo, image, category, volume, size = 'md', className = '', children }) {
  const sources = [photo, image].filter(Boolean)
  const [failed, setFailed] = useState(0)
  const [loaded, setLoaded] = useState(null)
  const src = sources[failed]
  const { asset, tint } = illustrationFor({ category, volume })
  const ready = src && loaded === src
  return (
    <div className={`relative flex flex-none items-center justify-center overflow-hidden transition-colors ${SIZES[size]} ${className}`}
      style={{ background: `var(--tint-${tint})` }}>
      {!ready && <img src={ART[asset]} alt="" className={`art-img ${size === 'sm' ? 'size-10' : size === 'lg' ? 'size-28' : 'size-24'}`} />}
      {src && (
        // illustration stays until the photo is in (Open Food Facts can take seconds)
        <img key={src} src={src} alt="" loading="lazy" onLoad={() => setLoaded(src)} onError={() => setFailed(failed + 1)}
          className={`art-img absolute rounded-xl bg-white object-contain shadow-sm transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'} ${size === 'sm' ? 'inset-1 h-[calc(100%-.5rem)] w-[calc(100%-.5rem)] rounded-lg p-0.5' : 'inset-3 h-[calc(100%-1.5rem)] w-[calc(100%-1.5rem)] p-2'}`} />
      )}
      {children}
    </div>
  )
}
