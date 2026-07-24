import { useState } from 'react'
import {
  Box, Wand2, Play, Eye, Ruler, Sun, Moon, Sunset, Lightbulb, Plane, Headphones, Smartphone,
  Sparkles, ArrowLeftRight, Sofa, Film, Share2, Download, CheckCircle2, Maximize2, Volume2,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, StepFlow, ProgressBar } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'

const ROOMS = ['Obývačka', 'Kuchyňa', 'Spálňa', 'Detská izba', 'Kúpeľňa', 'WC', 'Terasa', 'Balkón', 'Garáž', 'Predsieň']

const NAV_FLOW = ['Vstup', 'Kuchyňa', 'Obývačka', 'Spálňa', 'Balkón', 'Pivnica']

const STYLES_3D = ['Moderný', 'Minimalizmus', 'Industrial', 'Luxury', 'Scandinavian']

const DAY_NIGHT = [
  { key: 'day', name: 'Deň', icon: Sun, color: 'from-amber-300 to-orange-400' },
  { key: 'sunset', name: 'Západ slnka', icon: Sunset, color: 'from-orange-400 to-rose-500' },
  { key: 'night', name: 'Noc', icon: Moon, color: 'from-indigo-500 to-violet-700' },
  { key: 'lights', name: 'Osvetlenie', icon: Lightbulb, color: 'from-amber-400 to-yellow-500' },
]

const LIFESTYLE_ITEMS = ['Horiaci krb', 'Zapnutá TV', 'Kvety', 'Sviečky', 'Otvorené žalúzie', 'Pohyb záclun', 'Slnečné lúče']

const INPUTS = ['📷 DSLR', '📱 Mobil', '📹 Video', '🌍 360° kamera', '🚁 Dron', '📐 Pôdorys', '📄 Kataster', '🗺 GIS']

const OUTPUTS = ['🏠 3D prehliadka', '🎥 Video', '📸 Fotografie', '📱 Sociálne siete', '🖥 Web portál', '🥽 VR', '📱 AR']

export function Reality3DStudio() {
  const store = useAssetStore()
  const [dayNight, setDayNight] = useState('day')
  const [stagingStyle, setStagingStyle] = useState('Moderný')
  const [renovation, setRenovation] = useState(false)
  const [generated, setGenerated] = useState(false)

  const proc = useProcessing([
    'AI Reconstruction',
    'Photogrammetry',
    'Digital Twin',
    'AI rozpoznanie miestností',
    'Inteligentná navigácia',
    'Automatické hotspoty',
  ], 700)

  const generate = () => proc.run(() => setGenerated(true))

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI 3D Reality Studio" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="info"><Box className="h-3 w-3" /> AI 3D Reality Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            3D model, virtuálna prehliadka, VR a AR
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Maklér nahraje fotografie, video, dron a pôdorys. AI vytvorí presný 3D model, virtuálnu prehliadku,
            navigáciu a automatické hotspoty — bez manuálneho prepájania miestností.
          </p>
        </div>
      </div>

      {/* Pipeline */}
      <Section title="AI Processing Pipeline" icon={<Sparkles className="h-5 w-5" />}>
        <div className="flex flex-col lg:flex-row items-stretch gap-4">
          <div className="flex-1 rounded-xl bg-ink-800/50 border border-white/5 p-4">
            <p className="label mb-2">Nahratie dát</p>
            <div className="flex flex-wrap gap-2">
              {INPUTS.map((i) => <Pill key={i}>{i}</Pill>)}
            </div>
          </div>
          <div className="hidden lg:grid place-items-center text-ink-500">→</div>
          <div className="flex-1 rounded-xl bg-violet-500/10 border border-violet-500/20 p-4">
            <p className="label mb-2 text-violet-300">AI Processing Engine</p>
            <div className="flex flex-wrap gap-2">
              {['AI Reconstruction', 'Photogrammetry', 'Digital Twin', 'AI Cleaning', 'AI HDR', 'AI Virtual Staging', 'AI Voice', 'AI Video', 'AI Analytics'].map((p) => (
                <Pill key={p} tone="info">{p}</Pill>
              ))}
            </div>
          </div>
          <div className="hidden lg:grid place-items-center text-ink-500">→</div>
          <div className="flex-1 rounded-xl bg-ink-800/50 border border-white/5 p-4">
            <p className="label mb-2">Výstupy</p>
            <div className="flex flex-wrap gap-2">
              {OUTPUTS.map((o) => <Pill key={o} tone="success">{o}</Pill>)}
            </div>
          </div>
        </div>
      </Section>

      {store.assets.length === 0 ? (
        <Section title="Nahratie podkladov" icon={<Box className="h-5 w-5" />}>
          <Uploader onAdd={store.add} />
        </Section>
      ) : (
        <>
          {/* 3D Preview */}
          <Section title="3D prehliadka" icon={<Play className="h-5 w-5" />} actions={<button onClick={generate} className="btn-primary text-sm"><Wand2 className="h-4 w-4" /> {generated ? 'Re-generovať' : 'Vytvoriť 3D model'}</button>}>
            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-ink-950">
                <img src={store.assets[0].thumb} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 grid place-items-center">
                  <button className="grid h-14 w-14 place-items-center rounded-full bg-violet-500/90 text-white hover:scale-110 transition">
                    <Maximize2 className="h-6 w-6" />
                  </button>
                </div>
                <div className="absolute top-3 left-3 flex gap-2">
                  <Pill tone="info">3D model</Pill>
                  <Pill tone="success">{stagingStyle}</Pill>
                  {renovation && <Pill tone="warning">Po rekonštrukcii</Pill>}
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2">
                  {DAY_NIGHT.map((d) => {
                    const Icon = d.icon
                    return (
                      <button
                        key={d.key}
                        onClick={() => setDayNight(d.key)}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${dayNight === d.key ? 'bg-violet-500/30 text-white' : 'bg-ink-950/60 text-ink-300 hover:text-white'}`}
                      >
                        <Icon className="h-3.5 w-3.5" /> {d.name}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <p className="label">AI rozpoznanie miestností</p>
                <div className="flex flex-wrap gap-2">
                  {ROOMS.map((r) => (
                    <Pill key={r} tone="success"><CheckCircle2 className="h-3 w-3" /> {r}</Pill>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* Navigation */}
          <Section title="Inteligentná navigácia" subtitle="Namiesto obyčajných bodov" icon={<Eye className="h-5 w-5" />}>
            <StepFlow steps={NAV_FLOW} />
          </Section>

          {/* AI commentary + hotspots */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI komentár" subtitle="AI sama rozpráva počas prehliadky" icon={<Volume2 className="h-5 w-5" />}>
              <div className="rounded-xl bg-ink-800/60 border border-white/5 p-4 space-y-3">
                <p className="text-sm text-ink-100 italic">
                  „Nachádzate sa v obývacej izbe s výmerou 28 m² orientovanej na juhozápad."
                </p>
                <p className="text-sm text-ink-100 italic">
                  „Kuchyňa bola rekonštruovaná v roku 2024 a je vybavená vstavanými spotrebičmi."
                </p>
              </div>
            </Section>
            <Section title="Inteligentné hotspoty" subtitle="Kliknutím na okno" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['☀ Orientácia', '🌇 Výhľad', '🚌 Zastávky', '🏫 Školy', '🛒 Obchody', '🚶 Vzdialenosti'].map((h) => (
                  <Pill key={h} tone="info">{h}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Measurement */}
          <Section title="Meranie" subtitle="Ako v CAD programe" icon={<Ruler className="h-5 w-5" />}>
            <div className="flex flex-wrap gap-2">
              {['Stenu', 'Okno', 'Dvere', 'Kuchynskú linku', 'Priestor pre posteľ'].map((m) => (
                <Pill key={m}><Ruler className="h-3 w-3" /> {m}</Pill>
              ))}
            </div>
          </Section>

          {/* Renovation + Staging */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI rekonštrukcia" icon={<ArrowLeftRight className="h-5 w-5" />}>
              <div className="flex items-center gap-3 mb-3">
                <button onClick={() => setRenovation(false)} className={`btn text-sm ${!renovation ? 'btn-primary' : 'btn-outline'}`}>Pred</button>
                <button onClick={() => setRenovation(true)} className={`btn text-sm ${renovation ? 'btn-primary' : 'btn-outline'}`}>Po</button>
              </div>
              <p className="text-sm text-ink-300">Celá 3D prehliadka sa zmení — nielen statický obrázok.</p>
            </Section>
            <Section title="AI Virtual Staging" icon={<Sofa className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {STYLES_3D.map((s) => (
                  <button
                    key={s}
                    onClick={() => setStagingStyle(s)}
                    className={`chip border transition ${stagingStyle === s ? 'bg-violet-500/20 border-violet-400/40 text-violet-200' : 'bg-ink-800/60 border-white/5 text-ink-300 hover:text-white'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="text-xs text-ink-400 mt-2">Celý byt sa okamžite prerenderuje.</p>
            </Section>
          </div>

          {/* Drone integration */}
          <Section title="Dron integrácia" subtitle="Spojenie 3D modelu s dronom a satelitom" icon={<Plane className="h-5 w-5" />}>
            <StepFlow steps={['Ulica', 'Dom', 'Záhrada', 'Interiér', 'Pivnica', 'Garáž']} />
          </Section>

          {/* Lifestyle + VR/AR */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Lifestyle" subtitle="Dom žije" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {LIFESTYLE_ITEMS.map((l) => (
                  <Pill key={l} tone="info">{l}</Pill>
                ))}
              </div>
            </Section>
            <Section title="VR a AR" icon={<Headphones className="h-5 w-5" />}>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-ink-800/50 border border-white/5 p-4">
                  <Headphones className="h-5 w-5 text-violet-400 mb-2" />
                  <p className="text-sm font-semibold text-white">VR</p>
                  <p className="text-xs text-ink-400">Oculus, Apple Vision Pro, ovládanie rukami, hlasový asistent</p>
                </div>
                <div className="rounded-xl bg-ink-800/50 border border-white/5 p-4">
                  <Smartphone className="h-5 w-5 text-violet-400 mb-2" />
                  <p className="text-sm font-semibold text-white">AR</p>
                  <p className="text-xs text-ink-400">Rozmery, cena, materiály, energetický certifikát na obhliadke</p>
                </div>
              </div>
            </Section>
          </div>

          {/* Cinematic intro + Reel */}
          {generated && (
            <>
              <Section title="AI Cinematic Intro" icon={<Film className="h-5 w-5" />}>
                <StepFlow steps={['Logo kancelárie', 'Letecký záber', 'Priblíženie domu', 'Vstup dverami', 'Obývačka']} />
              </Section>
              <Section title="AI Reel export" icon={<Share2 className="h-5 w-5" />}>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {['Instagram', 'TikTok', 'Facebook', 'YouTube Shorts', 'Prezentácia'].map((r) => (
                    <div key={r} className="rounded-xl bg-ink-800/50 border border-white/5 p-3 text-center">
                      <p className="text-sm text-ink-100">{r}</p>
                      <button className="btn-ghost w-full mt-2 !py-1.5 !text-xs"><Download className="h-3.5 w-3.5" /> Export</button>
                    </div>
                  ))}
                </div>
              </Section>
            </>
          )}
        </>
      )}
    </div>
  )
}
