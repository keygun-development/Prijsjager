import { useState } from 'react'
import { Store, ChevronDown, Check } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Toggle } from '@/components/ui/toggle'
import { Button } from '@/components/ui/button'
import StoreLogo from './StoreLogo.jsx'

// stores: names to show; hidden: { [store]: true }
export default function StoreFilter({ stores, hidden, setHidden }) {
  const [open, setOpen] = useState(false)
  const shown = stores.filter((s) => !hidden[s]).length
  const setAll = (off) => setHidden(off ? { ...hidden, ...Object.fromEntries(stores.map((s) => [s, true])) } : {})
  if (!stores.length) return null
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-2xl border bg-panel">
      <CollapsibleTrigger className="flex min-h-13 w-full items-center gap-2.5 px-4 text-left">
        <Store className="size-5 flex-none" />
        <span className="text-[15px] font-semibold">Winkels</span>
        <span className="min-w-0 flex-1 truncate text-sm text-muted">{shown === stores.length ? `Alle ${stores.length} winkels` : `${shown} van ${stores.length} zichtbaar`}</span>
        <ChevronDown className={`size-5 flex-none transition-transform ${open ? 'rotate-180' : ''}`} />
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col gap-3 px-4 pt-1 pb-4">
        <div className="flex flex-wrap gap-2">
          {stores.map((s) => {
            const on = !hidden[s]
            return (
              <Toggle key={s} pressed={on} onPressedChange={(p) => setHidden({ ...hidden, [s]: !p })} aria-label={s}
                className="h-11 gap-2 rounded-xl border px-2.5 opacity-45 data-[state=on]:border-deal data-[state=on]:bg-deal-bg data-[state=on]:opacity-100">
                <StoreLogo store={s} height={22} />
                {on && <Check className="draw text-deal" strokeWidth={3} />}
              </Toggle>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <Button variant="ghost" size="sm" onClick={() => setAll(false)} className="font-semibold text-deal">Alles aan</Button>
          <Button variant="ghost" size="sm" onClick={() => setAll(true)} className="font-semibold text-soft">Alles uit</Button>
          <span className="text-muted sm:ml-auto">Uitgezette winkels verdwijnen uit de resultaten en de grafiek</span>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
