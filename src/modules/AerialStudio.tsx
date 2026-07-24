import { useState } from 'react'
import {
  Plane, Wand2, Play, Compass, MapPin, Ruler, Route, Film, Download, Share2, ShieldCheck, Sparkles, Navigation, Eye,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, StepFlow, ProgressBar } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'
import { DRONE_IMAGES } from '@/lib/data'

const FLIGHT_ROUTES = [
  { key: 'orbit', name: 'Oblet domu', icon: '🔄' },
  { key: 'circle', name: 'Kruhový záber', icon: '⭕' },
  { key: 'approach', name: 'Prílet z diaľky', icon: '🛬' },
  { key: 'depart', name: 'Odlet', icon: '🛫' },
  { key: 'panorama', name: 'Panoráma', icon: '🌄' },
  { key: 'rise', name: 'Vertikálny výstup', icon: '⬆️' },
  { key: 'topdown', name: 'Pohľad zhora', icon: '⬇️' },
]

const POI_TYPES = [
  { icon: '🏫', name: 'Škola' },
  { icon: '🏥', name: 'Nemocnica' },
  { icon: '🚍', name: 'Zastávka' },
  { icon: '🚂', name: 'Železnica' },
  { icon: '🛒', name: 'Obchod' },
  { icon: '🌳', name: 'Park' },
  { icon: '🏊', name: 'Športoviská' },
  { icon: '☕', name: 'Kaviareň' },
  { icon: '🍽️', name: 'Reštaurácia' },
  { icon: '⛽', name: 'Čerpacia stanica' },
  { icon: '🚗', name: 'Diaľnica' },
]

const IDENTIFIED_OBJECTS = ['Rodinný dom', 'Bytový dom', 'Garáž', 'Bazén', 'Altánok', 'Terasa', 'Parkovanie', 'Záhrada', 'Ovocné stromy', 'Detské ihrisko', 'Jazero', 'Les', 'Vinohrad']

const MEASUREMENTS = [
  { label: 'Zastavaná plocha', value: '180 m²' },
  { label: 'Rozmery pozemku', value: '28 × 30 m' },
  { label: 'Dĺžka prístupovej cesty', value: '45 m' },
  { label: 'Vzdialenosť od susedov', value: '8 m' },
  { label: 'Orientačná výška budovy', value: '7.5 m' },
]

const STORY_FLIGHT = ['Široký pohľad na lokalitu', 'Priblíženie štvrte', 'Dostupnosť ciest a služieb', 'Zvýraznenie hraníc pozemku', 'Oblet domu', 'Zameranie na terasu a záhradu', 'Prechod k vstupu', 'Nadviazanie interiérom']

export function AerialStudio() {
  const store = useAssetStore()
  const [route, setRoute] = useState('orbit')
  const [generated, setGenerated] = useState(false)

  const proc = useProcessing([
    'Inteligentná stabilizácia videa',
    'Farebná korekcia',
    'Odstránenie rušivých objektov',
    'Vyznačenie hraníc pozemku',
    'Analýza okolia',
    'Identifikácia objektov',
    'AI filmový strih',
    'Export formátov',
  ], 700)

  const generate = () => proc.run(() => setGenerated(true))

  const loadDroneSamples = () => {
    store.add(
      DRONE_IMAGES.map((url, i) => ({
        id: `drone_${Date.now()}_${i}`,
        name: `drone_${i + 1}.jpg`,
        type: 'drone' as const,
        url,
        thumb: url,
        optimized: false,
      })),
    )
  }

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Aerial Studio" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="info"><Plane className="h-3 w-3" /> AI Aerial Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Letecké zábery, analýza pozemku a okolia
          </h2>
          <p className="text-ink-300 max-w-2xl">
            AI z jedného letu automaticky vytvorí viacero marketingových aj analytických výstupov —
            od stabilizovaného videa cez vyznačenie hraníc pozemku až po AI Story Flight.
          </p>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie záberov z dronu" icon={<Plane className="h-5 w-5" />}>
          <Uploader onAdd={store.add} sampleLabel="Nahraj ukážkové letecké zábery" />
          <button onClick={loadDroneSamples} className="btn-outline mt-3 text-sm">
            <Plane className="h-4 w-4" /> Nahrať dron ukážky
          </button>
        </Section>
      ) : (
        <>
          {/* Preview */}
          <Section title="Náhľad leteckého videa" icon={<Play className="h-5 w-5" />} actions={<button onClick={generate} className="btn-primary text-sm"><Wand2 className="h-4 w-4" /> {generated ? 'Regenerovať' : 'Spracovať'}</button>}>
            <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-ink-950">
              <img src={store.assets[0].thumb} alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 grid place-items-center">
                <button className="grid h-14 w-14 place-items-center rounded-full bg-sky-500/90 text-ink-950 hover:scale-110 transition">
                  <Play className="h-6 w-6 ml-1" fill="currentColor" />
                </button>
              </div>
              <div className="absolute top-3 left-3 flex gap-2">
                <Pill tone="info">Stabilizované</Pill>
                <Pill tone="success">Farebne korigované</Pill>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-ink-950 to-transparent">
                <ProgressBar value={60} />
              </div>
            </div>
          </Section>

          {/* Stabilization + Color */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Inteligentná stabilizácia" icon={<Film className="h-5 w-5" />}>
              <div className="space-y-2">
                {['Odstránenie otrasy vetrom', 'Stabilizácia zmien smeru', 'Vyhladenie pohybu kamery', 'Odstránenie „jello" efektu', 'Korekcia vibrácií gimbalu', 'Vyrovnanie horizontu', 'Plynulé prechody'].map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-ink-100">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" /> {s}
                  </div>
                ))}
              </div>
            </Section>
            <Section title="Automatická farebná korekcia" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Expozícia', 'Kontrast', 'Sýtosť farieb', 'Dynamický rozsah', 'Tiene', 'Prepaly', 'Farba oblohy', 'Zeleň', 'Farba fasády', 'Odlesky na oknách'].map((c) => (
                  <Pill key={c}>{c}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Flight routes */}
          <Section title="AI Trasa letu" subtitle="Jedným kliknutím vyberie najlepšie sekvencie" icon={<Route className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {FLIGHT_ROUTES.map((r) => (
                <button
                  key={r.key}
                  onClick={() => setRoute(r.key)}
                  className={`rounded-xl border p-3 text-center transition ${route === r.key ? 'border-sky-400/50 bg-sky-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                >
                  <span className="text-2xl">{r.icon}</span>
                  <p className="text-xs font-medium text-ink-100 mt-1">{r.name}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Boundaries + Orientation */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Vyznačenie hraníc pozemku" subtitle="Z katastra alebo GIS" icon={<MapPin className="h-5 w-5" />}>
              <div className="space-y-2">
                {['Prekreslenie hraníc pozemku', 'Farebné zvýraznenie parcely', 'Parcelné číslo', 'Výmera', 'Rozlíšenie zastavanej a nezastavanej časti'].map((b) => (
                  <div key={b} className="flex items-center gap-2 text-sm text-ink-100">
                    <MapPin className="h-4 w-4 text-sky-400 shrink-0" /> {b}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <Pill tone="info">Červené línie</Pill>
                <Pill tone="info">Farebná plocha</Pill>
                <Pill tone="info">3D obrys</Pill>
                <Pill tone="info">Pulzujúce zvýraznenie</Pill>
              </div>
            </Section>
            <Section title="Zobrazenie orientácie" icon={<Compass className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Sever', 'Svetové strany', 'Orientácia terasy', 'Orientácia balkóna', 'Východ slnka', 'Západ slnka', 'Smer hlavného vstupu'].map((o) => (
                  <Pill key={o}><Navigation className="h-3 w-3" /> {o}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* POI + Objects */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Analýza okolia" subtitle="Body záujmu počas prehrávania" icon={<Eye className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {POI_TYPES.map((p) => (
                  <Pill key={p.name}>{p.icon} {p.name}</Pill>
                ))}
              </div>
            </Section>
            <Section title="AI Identifikácia objektov" subtitle="Auto-predvyplnenie inzercie" icon={<Sparkles className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {IDENTIFIED_OBJECTS.map((o) => (
                  <Pill key={o} tone="success">{o}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Measurements */}
          <Section title="AI Meranie" subtitle="Orientačné hodnoty (nie geodetické)" icon={<Ruler className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {MEASUREMENTS.map((m) => (
                <div key={m.label} className="rounded-xl bg-ink-800/50 border border-white/5 p-3">
                  <p className="text-xs text-ink-400">{m.label}</p>
                  <p className="text-sm font-bold text-white mt-0.5">{m.value}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Story flight */}
          <Section title="AI Story Flight" subtitle="Príbeh namiesto pekného obletu" icon={<Sparkles className="h-5 w-5" />}>
            <StepFlow steps={STORY_FLIGHT} />
          </Section>

          {/* Export */}
          {generated && (
            <Section title="AI Export" subtitle="Formáty a rozlíšenia" icon={<Share2 className="h-5 w-5" />}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {['Realitný portál', 'YouTube', 'Facebook', 'Instagram Reels', 'TikTok', 'Prezentácia klient', 'Full HD', '4K'].map((f) => (
                  <div key={f} className="rounded-xl bg-ink-800/50 border border-white/5 p-3 flex items-center justify-between">
                    <span className="text-sm text-ink-100">{f}</span>
                    <Download className="h-4 w-4 text-ink-400" />
                  </div>
                ))}
              </div>
            </Section>
          )}
        </>
      )}
    </div>
  )
}
