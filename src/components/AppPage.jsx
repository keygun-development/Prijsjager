import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Back } from '../icons.jsx'
import { latestApk } from '../release.js'

const REPO = 'keygun-development/Prijsjager-app'
export const IS_IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent)
const IS_ANDROID = /Android/.test(navigator.userAgent)

const STEPS = [
  'Tik op Download voor Android.',
  'Open het gedownloade bestand. Waarschuwt je browser voor dit soort bestanden? Kies dan toch downloaden.',
  'Vraagt je telefoon om toestemming? Sta installeren vanuit je browser toe en ga terug.',
  'Tik op Installeren en open PrijsJager.',
]

export default function AppPage() {
  const [apk, setApk] = useState(undefined) // undefined = asking GitHub, null = no release yet, '' = GitHub does not answer
  useEffect(() => {
    let stale = false
    fetch(`https://api.github.com/repos/${REPO}/releases`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status)))).then(latestApk).catch(() => '')
      .then((url) => !stale && setApk(url))
    return () => { stale = true }
  }, [])

  return (
    <section className="flex min-w-0 flex-1 flex-col gap-6">
      <a href="#/" className="flex w-fit items-center gap-1 text-sm font-semibold text-soft hover:text-ink"><Back size={16} />Overzicht</a>
      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4">
          <h1 className="font-display text-[32px] leading-[1.1] font-bold tracking-tight sm:text-[40px]">Neem de jacht mee op je <span className="mark">telefoon</span></h1>
          <p className="text-[17px] text-soft">Alle aanbiedingen net over de grens, met wat je volgt en je lijstje altijd bij de hand.</p>
          <div aria-live="polite">
            {IS_IPHONE ? <p>De app is er nog niet voor iPhone. Je gebruikt PrijsJager gewoon hier in de browser.</p>
              : apk === null ? <p className="font-semibold">De app komt binnenkort beschikbaar.</p>
                : apk === '' ? <p role="alert">De app is nu niet te vinden. Probeer het over een paar minuten opnieuw.</p>
                : apk && (IS_ANDROID ? (
                  <Button asChild className="h-13 w-full rounded-[14px] text-base font-semibold sm:w-auto sm:px-6">
                    <a href={apk}><Download className="size-5" />Download voor Android</a>
                  </Button>
                ) : <p>Open deze pagina op je Android-telefoon om de app te downloaden: <strong className="break-all">{location.host}/#/app</strong></p>)}
          </div>
          {!IS_IPHONE && <p className="text-sm text-muted">Nog niet beschikbaar voor iPhone.</p>}
        </div>
        {!IS_IPHONE && (
          <Card className="flex-[1_1_300px] gap-4 rounded-[20px] p-5 shadow-none sm:p-6">
            <h2 className="font-display text-xl font-bold">Zo installeer je de app</h2>
            <ol className="flex list-decimal flex-col gap-3 pl-5 text-[15px] text-soft">{STEPS.map((s) => <li key={s}>{s}</li>)}</ol>
          </Card>
        )}
      </div>
    </section>
  )
}
