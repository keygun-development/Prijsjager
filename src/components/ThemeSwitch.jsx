import { useEffect, useState } from 'react'
import { useStored } from '../useStored.js'
import { Monitor, Sun, Moon } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'

const MODES = [['auto', 'Volg apparaat', Monitor], ['light', 'Lichte modus', Sun], ['dark', 'Donkere modus', Moon]]
const mq = matchMedia('(prefers-color-scheme: dark)')

export default function ThemeSwitch() {
  const [mode, setMode] = useStored('theme', 'auto')
  const [systemDark, setSystemDark] = useState(mq.matches)
  useEffect(() => {
    const on = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark' || (mode === 'auto' && systemDark))
  }, [mode, systemDark])

  // phones: one button that cycles, so the header fits; larger screens: all three
  const i = MODES.findIndex(([k]) => k === mode)
  const [, label, Icon] = MODES[i]
  const [nextKey, nextLabel] = MODES[(i + 1) % MODES.length]
  return (
    <>
    <Button variant="outline" size="icon" onClick={() => setMode(nextKey)} aria-label={`${label}, wissel naar ${nextLabel.toLowerCase()}`} title={label}
      className="size-11 rounded-xl bg-panel sm:hidden">
      <Icon key={mode} className="spin-in" />
    </Button>
    <ToggleGroup type="single" value={mode} onValueChange={(v) => v && setMode(v)} aria-label="Thema"
      className="h-11 rounded-xl border bg-panel p-[3px] max-sm:hidden">
      {MODES.map(([key, label, Icon]) => (
        <ToggleGroupItem key={key} value={key} aria-label={label} title={label}
          className="h-full w-9 rounded-[9px] text-muted data-[state=on]:bg-raised data-[state=on]:text-ink sm:w-10">
          <Icon key={mode === key} className={mode === key ? 'spin-in' : ''} />
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
    </>
  )
}
