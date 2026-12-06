import { useRef, useState } from 'react'
import { Command as CommandPrimitive } from 'cmdk'
import { Search, Tag, Package, LayoutGrid } from 'lucide-react'
import { CATEGORIES } from '../../lib/categories.js'
import { productHref, size } from '../format.js'
import { suggest, norm } from '../suggest.js'
import { Button } from '@/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { Command, CommandGroup, CommandItem, CommandList } from '@/components/ui/command'

const go = (path) => { location.hash = path }

// the product list is fetched once per visit (CDN-cached) and filtered here: no request per keystroke
let productsOnce
const loadProducts = () => (productsOnce ??= fetch('/api/products').then((r) => (r.ok ? r.json() : [])).catch(() => { productsOnce = null; return [] }))

export default function SearchBox({ initial = '' }) {
  const [text, setText] = useState(initial)
  const [products, setProducts] = useState(null)
  const [open, setOpen] = useState(false)
  const field = useRef(null)
  const q = text.trim()

  const load = () => { if (!products) loadProducts().then(setProducts) }
  const found = suggest(products ?? [], q)
  const cats = q.length < 2 ? [] : CATEGORIES.filter((c) => norm(c.label).startsWith(norm(q)) || norm(c.query).startsWith(norm(q)))
  const shown = open && q.length >= 2

  const pick = (href, label) => { setOpen(false); if (label) setText(label); go(href) }
  const search = () => { if (q) pick(`#/zoek/${encodeURIComponent(q)}`) }

  return (
    <Command shouldFilter={false} className="overflow-visible bg-transparent">
      <form role="search" className="flex gap-2" onSubmit={(e) => { e.preventDefault(); search() }}>
        <Popover open={shown} onOpenChange={setOpen}>
          <PopoverAnchor asChild>
            <label ref={field} className="flex h-13 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] border bg-panel px-4 text-muted focus-within:border-deal">
              <Search className="size-5 flex-none" />
              <span className="sr-only">Zoek product</span>
              <CommandPrimitive.Input value={text} onValueChange={(v) => { setText(v); setOpen(true) }}
                onFocus={() => { load(); setOpen(true) }} onBlur={() => setTimeout(() => setOpen(false), 150)}
                onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
                placeholder="Zoek elk product, bijv. Nutella" autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted" />
            </label>
          </PopoverAnchor>
          <PopoverContent align="start" sideOffset={6} onOpenAutoFocus={(e) => e.preventDefault()}
            onInteractOutside={(e) => field.current?.contains(e.target) && e.preventDefault()}
            onMouseDown={(e) => e.preventDefault() /* keep focus in the input while clicking a suggestion */}
            className="w-(--radix-popover-trigger-width) min-w-[min(100vw-24px,320px)] rounded-[14px] p-1.5">
            <CommandList className="max-h-[min(420px,55vh)]">
              <CommandGroup>
                <CommandItem value={`zoek:${q}`} onSelect={search} className="min-h-11">
                  <Search className="text-muted" />Zoek “{q}”
                </CommandItem>
              </CommandGroup>
              {found.brands.length > 0 && (
                <CommandGroup heading="Merken">
                  {found.brands.map((b) => (
                    <CommandItem key={b} value={`merk:${b}`} onSelect={() => pick(`#/zoek/${encodeURIComponent(b)}`, b)} className="min-h-11">
                      <Tag className="text-hot" /><Highlight text={b} q={q} />
                      <span className="ml-auto text-xs text-muted">alle producten</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {found.products.length > 0 && (
                <CommandGroup heading="Producten">
                  {found.products.map((p) => (
                    <CommandItem key={`${p.productId}-${p.volume}`} value={`p:${p.productId}-${p.volume}`} onSelect={() => pick(productHref(p))} className="min-h-11">
                      <Package className="text-sky" />
                      <span className="min-w-0 flex-1 truncate"><Highlight text={`${p.name} ${size(p)}`.trim()} q={q} /></span>
                      {!p.onOffer && <span className="flex-none text-xs text-muted">geen aanbieding</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {cats.length > 0 && (
                <CommandGroup heading="Categorieën">
                  {cats.map((c) => (
                    <CommandItem key={c.id} value={`cat:${c.id}`} onSelect={() => pick(`#/categorie/${c.id}`)} className="min-h-11">
                      <LayoutGrid className="text-deal" />{c.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </PopoverContent>
        </Popover>
        <Button type="submit" className="h-13 rounded-[14px] px-4 text-[15px] font-semibold shadow-sm sm:px-6" aria-label="Zoeken">
          <Search className="size-5 sm:hidden" /><span className="max-sm:hidden">Zoeken</span>
        </Button>
      </form>
    </Command>
  )
}

// bold every word that starts with something typed
function Highlight({ text, q }) {
  const typed = norm(q).split(/\s+/).filter(Boolean)
  return text.split(/(\s+)/).map((w, i) => {
    const t = typed.find((t) => norm(w).startsWith(t))
    return t ? <span key={i}><strong className="font-semibold text-ink">{w.slice(0, t.length)}</strong>{w.slice(t.length)}</span> : w
  })
}
