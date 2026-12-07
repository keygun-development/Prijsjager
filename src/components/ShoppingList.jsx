import StoreLogo from './StoreLogo.jsx'
import { useEffect, useRef, useState } from 'react'
import { eur } from '../format.js'
import { Plus, Minus, ShoppingBasket, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

// items: [{ key, name, store, price, amount, href }]
// desktop: card in the sidebar; phone: a bar at the bottom that opens the list as a sheet
export default function ShoppingList({ items, setItems }) {
  const total = items.reduce((s, i) => s + i.price * i.amount, 0)
  const count = items.reduce((s, i) => s + i.amount, 0)
  return (
    <>
      <Card className="relative hidden w-[340px] flex-none gap-4 overflow-hidden rounded-[20px] p-5 pt-6 shadow-none lg:flex">
        <Stripe />
        <ListBody items={items} setItems={setItems} />
      </Card>
      <Sheet>
        <SheetTrigger asChild>
          <Button className="fixed inset-x-3 bottom-3 z-40 h-14 justify-between rounded-2xl px-4 text-[15px] shadow-xl lg:hidden">
            <span className="flex items-center gap-2.5"><ShoppingBasket className="size-5" />Mijn lijstje · <Count count={count} /></span>
            <span className="flex items-center gap-1.5 font-display text-lg font-bold tabular-nums">{eur(total)}<ChevronUp className="size-5" /></span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="max-h-[88dvh] gap-0 overflow-y-auto rounded-t-[24px] px-4 pb-6">
          <Stripe />
          <SheetHeader className="px-1 pb-1">
            <SheetTitle className="sr-only">Mijn lijstje</SheetTitle>
            <SheetDescription className="sr-only">Je boodschappen per winkel</SheetDescription>
          </SheetHeader>
          <ListBody items={items} setItems={setItems} />
        </SheetContent>
      </Sheet>
    </>
  )
}

const Stripe = () => <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-[linear-gradient(90deg,var(--deal),var(--sky),var(--fav),var(--hot))]" />

// "3 items", bumping with a floating "+1" whenever something is added
function Count({ count }) {
  const prev = useRef(count)
  const [caught, setCaught] = useState(0)
  useEffect(() => {
    if (count > prev.current) setCaught(Date.now())
    prev.current = count
  }, [count])
  return (
    <span className="relative">
      <span key={caught} className={`inline-block ${caught ? 'bump' : ''}`}>{count}</span> {count === 1 ? 'item' : 'items'}
      {caught > 0 && <span key={`+${caught}`} aria-hidden="true" className="absolute -top-1 left-0 font-semibold" style={{ animation: 'float-up .8s ease-out forwards' }}>+1</span>}
    </span>
  )
}

function ListBody({ items, setItems }) {
  const bump = (key, d) => setItems(items.map((i) => (i.key === key ? { ...i, amount: i.amount + d } : i)).filter((i) => i.amount > 0))
  const stores = [...new Set(items.map((i) => i.store))]
  const total = items.reduce((s, i) => s + i.price * i.amount, 0)
  const count = items.reduce((s, i) => s + i.amount, 0)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Mijn lijstje</h2>
        <span className="text-[13px] text-muted [&_[aria-hidden]]:text-deal"><Count count={count} /></span>
      </div>
      {!items.length && <p className="py-6 text-center text-sm text-muted">Nog leeg. Tik op + bij een aanbieding.</p>}
      {stores.map((store) => {
        const rows = items.filter((i) => i.store === store)
        return (
          <div key={store} className="rounded-[14px] bg-raised px-3.5 py-1.5">
            <p className="flex justify-between border-b border-line py-2 text-[13px] font-semibold tracking-wide text-soft uppercase">
              <StoreLogo store={store} height={20} /><span className="tabular-nums">{eur(rows.reduce((s, i) => s + i.price * i.amount, 0))}</span>
            </p>
            {rows.map((i) => (
              <div key={i.key} className="rise-in flex min-h-11 items-center gap-2">
                <span className="flex h-6 min-w-7 flex-none items-center justify-center rounded-md bg-chip px-1.5 text-[13px] font-semibold tabular-nums">{i.amount}×</span>
                <a href={i.href} className="min-w-0 flex-1 text-sm underline-offset-2 hover:underline">{i.name}</a>
                <span className="text-sm tabular-nums">{eur(i.price * i.amount)}</span>
                <div className="flex gap-0.5">
                  <Button variant="ghost" size="icon" onClick={() => bump(i.key, -1)} aria-label={`${i.amount === 1 ? 'Verwijder' : 'Eén minder'} ${i.name}`} className="text-muted"><Minus /></Button>
                  <Button variant="ghost" size="icon" onClick={() => bump(i.key, 1)} aria-label={`Eén extra ${i.name}`} className="text-muted"><Plus /></Button>
                </div>
              </div>
            ))}
          </div>
        )
      })}
      <div className="flex items-baseline justify-between border-t border-line pt-3">
        <span className="text-sm text-soft">Totaal</span>
        <span className="font-display text-[26px] font-bold tabular-nums">{eur(total)}</span>
      </div>
    </div>
  )
}
