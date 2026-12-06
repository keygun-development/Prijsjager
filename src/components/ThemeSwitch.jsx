import { useEffect, useState } from 'react'
import { useStored } from '../useStored.js'
import { Monitor, Sun, Moon } from '../icons.jsx'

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

  return (
    <div role="group" aria-label="Thema" className="flex h-11 gap-0.5 rounded-xl border border-line bg-panel p-[3px]">
      {MODES.map(([key, label, Icon]) => (
        <button key={key} type="button" onClick={() => setMode(key)} aria-pressed={mode === key} aria-label={label} title={label}
          className={`flex w-10 items-center justify-center rounded-[9px] ${mode === key ? 'bg-raised text-ink' : 'text-muted hover:text-ink'}`}>
          <Icon key={mode === key} className={mode === key ? 'spin-in' : ''} />
        </button>
      ))}
    </div>
  )
}
