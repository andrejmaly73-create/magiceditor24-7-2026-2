import { useState, useMemo } from 'react'
import {
  Move3d, Wand2, Eye, Sparkles, Camera, Lightbulb, Trees, Maximize2, Volume2, Clapperboard, Share2, Download,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, StepFlow } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'
import { VideoPlayer } from '@/components/VideoPlayer'
import { downloadImage } from '@/lib/download'

const MOTION_STYLES = [
  { key: 'luxury', name: 'Luxury', desc: 'Pomalé pohyby, jemné priblíženie, filmové tempo', icon: '💎', transition: 'dolly' as const },
  { key: 'modern', name: 'Modern', desc: 'Rýchlejší pohyb, výraznejšie prechody', icon: '⚡', transition: 'zoom' as const },
  { key: 'family', name: 'Family Home', desc: 'Teplé, príjemné tempo', icon: '🏡', transition: 'fade' as const },
  { key: 'villa', name: 'Villa', desc: 'Elegantný, priestorný pocit', icon: '🏛️', transition: 'dolly' as const },
  { key: 'commercial', name: 'Commercial', desc: 'Profesionálne, čisté', icon: '🏢', transition: 'slide' as const },
  { key: 'historic', name: 'Historic', desc: 'Klasické, dôstojné tempo', icon: '🏛️', transition: 'fade' as const },
  { key: 'industrial', name: 'Industrial', desc: 'Surové, výrazné', icon: '🏭', transition: 'zoom' as const },
  { key: 'scandi', name: 'Scandinavian', desc: 'Jasné, minimalistické', icon: '🌲', transition: 'fade' as const },
]

const STORY_FLOW = ['Exteriér', 'Vstup', 'Foyer', 'Obývačka', 'Kuchyňa', 'Terasa', 'Bazén', 'Hlavná spálňa', 'Kúpeľňa', 'Výhľad']

const REEL_FORMATS = [
  { name: 'Instagram Reel', dur: '15 s', ratio: '9:16' as const, seconds: 6 },
  { name: 'Facebook video', dur: '30 s', ratio: '1:1' as const, seconds: 8 },
  { name: 'YouTube Shorts', dur: '60 s', ratio: '9:16' as const, seconds: 10 },
  { name: 'Prezentácia pre klienta', dur: '2 min', ratio: '16:9' as const, seconds: 14 },
  { name: 'Video obhliadka', dur: '5 min', ratio: '16:9' as const, seconds: 16 },
]

const HIGHLIGHTS = ['Krb', 'Panoramatické okno', 'Kuchynský ostrov', 'Bazén', 'Schodisko', 'Terasa', 'Dizajnové svietidlá', 'Vínná pivnica', 'Wellness', 'Šatník', 'Garáž', 'Záhrada']

const INTERACTIVE_MODES = [
  { key: 'auto', name: 'Automatická prehliadka', desc: 'AI prehrá pripravenú trasu', icon: Eye },
  { key: 'free', name: 'Voľný režim', desc: 'Používateľ si vyberá miestnosti', icon: Maximize2 },
  { key: 'details', name: 'Režim detailov', desc: 'Kliknutím na prvok zobrazí info', icon: Maximize2 },
  { key: 'compare', name: 'Porovnávací režim', desc: 'Prepínanie foto vs. zariadená miestnosť', icon: Sparkles },
]

export function MotionStudio() {
  const store = useAssetStore()
  const [style, setStyle] = useState('luxury')
  const [mode, setMode] = useState('auto')
  const [generated, setGenerated] = useState(false)
  const [activeFormat, setActiveFormat] = useState(0)

  const proc = useProcessing([
    'Analýza geometrie a perspektívy',
    'AI Depth Mapping',
    'Rozpoznanie dôležitých prvkov',
    'Generovanie cinematického pohybu',
    'AI Light Animation',
    'Zosynchronizovanie s hlasom',
  ], 600)

  const generate = () => proc.run(() => setGenerated(true))

  const styleDef = MOTION_STYLES.find((s) => s.key === style)!
  const formatDef = REEL_FORMATS[activeFormat]

  const videoImages = useMemo(
    () => store.assets.slice(0, 8).map((a) => a.thumb),
    [store.assets],
  )

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Motion Studio" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-amber-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="warning"><Move3d className="h-3 w-3" /> AI Motion Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Oživenie fotografií cinematickým pohybom kamery
          </h2>
          <p className="text-ink-300 max-w-2xl">
            AI vytvorí z fotografií krátke profesionálne videosekvencie s reálnym prehrávaním, exportom a sťahovaním.
          </p>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie fotografií" icon={<Camera className="h-5 w-5" />}>
          <Uploader onAdd={store.add} />
        </Section>
      ) : (
        <>
          {/* Video player */}
          <Section
            title="Prehrávač animácie"
            subtitle="Skutočné prehrávanie, export a sťahovanie"
            icon={<Eye className="h-5 w-5" />}
            actions={
              <button onClick={generate} className="btn-primary text-sm">
                <Wand2 className="h-4 w-4" /> {generated ? 'Regenerovať' : 'Vygenerovať'}
              </button>
            }
          >
            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
              <VideoPlayer
                images={videoImages}
                title="Cinematic Motion Preview"
                ratio={formatDef.ratio}
                duration={formatDef.seconds}
                watermark="Estate AI Studio"
                filename={`motion_${formatDef.name.replace(/\s/g, '_').toLowerCase()}`}
                accentColor="#f59e0b"
                transition={styleDef.transition}
              />
              <div>
                <p className="label">AI Depth Mapping</p>
                <p className="text-sm text-ink-300 mb-3">AI odhadne hĺbku scény pre realistický parallax efekt.</p>
                <div className="space-y-2">
                  {['Oddelenie popredia a pozadia', 'Prirodzený parallax efekt', 'Trojrozmerný dojem'].map((d) => (
                    <div key={d} className="flex items-center gap-2 text-sm text-ink-100">
                      <Move3d className="h-4 w-4 text-amber-400 shrink-0" /> {d}
                    </div>
                  ))}
                </div>
                <div className="divider my-4" />
                <p className="label">Aktívny formát</p>
                <div className="flex flex-wrap gap-2">
                  {REEL_FORMATS.map((f, i) => (
                    <button
                      key={f.name}
                      onClick={() => setActiveFormat(i)}
                      className={`chip border transition ${activeFormat === i ? 'bg-amber-500/20 border-amber-400/40 text-amber-200' : 'bg-ink-800/60 border-white/5 text-ink-300 hover:text-white'}`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* Motion styles */}
          <Section title="AI Cinematic Motion" subtitle="Štýl pohybu kamery — ovplyvňuje prechod videa" icon={<Sparkles className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MOTION_STYLES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => { setStyle(s.key); setGenerated(false) }}
                  className={`rounded-xl border p-4 text-left transition ${style === s.key ? 'border-amber-400/50 bg-amber-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                >
                  <span className="text-2xl">{s.icon}</span>
                  <p className="text-sm font-bold text-white mt-2">{s.name}</p>
                  <p className="text-xs text-ink-400 mt-0.5">{s.desc}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Highlights */}
          <Section title="Automatické zvýraznenie prvkov" subtitle="Kamera sa pri nich zastaví alebo ich priblíži" icon={<Eye className="h-5 w-5" />}>
            <div className="flex flex-wrap gap-2">
              {HIGHLIGHTS.map((h) => (
                <Pill key={h} tone="success">{h}</Pill>
              ))}
            </div>
          </Section>

          {/* Storytelling */}
          <Section title="AI Storytelling" subtitle="Scenár namiesto náhodných efektov" icon={<Clapperboard className="h-5 w-5" />}>
            <StepFlow steps={STORY_FLOW} />
          </Section>

          {/* Light + Outdoor */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Light Animation" icon={<Lightbulb className="h-5 w-5" />}>
              <div className="space-y-2">
                {['Slnečné lúče cez okno', 'Jemné tiene', 'Odlesky na podlahe', 'Pohyb záclony', 'Odraz svetla na skle'].map((l) => (
                  <div key={l} className="flex items-center gap-2 text-sm text-ink-100">
                    <Lightbulb className="h-4 w-4 text-amber-400 shrink-0" /> {l}
                  </div>
                ))}
              </div>
            </Section>
            <Section title="AI Outdoor Motion" icon={<Trees className="h-5 w-5" />}>
              <div className="space-y-2">
                {['Jemný pohyb stromov', 'Pohyb trávy vo vetre', 'Pohyb vody v bazéne', 'Oblaky', 'Západ slnka (označený ako vizualizácia)'].map((o) => (
                  <div key={o} className="flex items-center gap-2 text-sm text-ink-100">
                    <Trees className="h-4 w-4 text-emerald-400 shrink-0" /> {o}
                  </div>
                ))}
              </div>
            </Section>
          </div>

          {/* Voice sync */}
          <Section title="AI Voice Sync" subtitle="Tempo rozprávania synchronizované s pohybom kamery" icon={<Volume2 className="h-5 w-5" />}>
            <div className="rounded-xl bg-ink-800/60 border border-white/5 p-4">
              <p className="text-sm text-ink-100 italic">
                „Vitajte v priestrannej obývacej izbe s panoramatickými oknami orientovanými na juhozápad. Otvorená dispozícia plynulo prepája obývaciu časť s kuchyňou a jedálňou..."
              </p>
            </div>
          </Section>

          {/* Reel creator with download */}
          <Section title="AI Reel Creator" subtitle="Vyberte formát — video sa prehrá a dá sa stiahnuť" icon={<Share2 className="h-5 w-5" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {REEL_FORMATS.map((r, i) => (
                <div
                  key={r.name}
                  className={`rounded-xl border p-4 cursor-pointer transition ${activeFormat === i ? 'border-amber-400/40 bg-amber-500/10' : 'border-white/5 bg-ink-800/50 hover:border-white/20'}`}
                  onClick={() => setActiveFormat(i)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-white">{r.name}</p>
                    <Pill tone="info">{r.ratio}</Pill>
                  </div>
                  <p className="text-xs text-ink-400 mb-3">{r.dur}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveFormat(i) }}
                      className="btn-ghost flex-1 !py-1.5 !text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" /> Prehrať
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveFormat(i) }}
                      className="btn-ghost !py-1.5 !px-2 !text-xs"
                      title="Stiahnuť"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-400 mt-3">
              Tip: Vyberte formát a v prehrávači vyššie kliknite na tlačidlo exportu (ikonka šípky nadol) pre stiahnutie videa vo formáte WebM.
            </p>
          </Section>

          {/* Interactive modes */}
          <Section title="Interaktívny režim na portáli" icon={<Eye className="h-5 w-5" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {INTERACTIVE_MODES.map((m) => {
                const Icon = m.icon
                return (
                  <button
                    key={m.key}
                    onClick={() => setMode(m.key)}
                    className={`rounded-xl border p-4 text-left transition ${mode === m.key ? 'border-amber-400/50 bg-amber-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <Icon className="h-5 w-5 text-amber-400 mb-2" />
                    <p className="text-sm font-semibold text-white">{m.name}</p>
                    <p className="text-xs text-ink-400 mt-0.5">{m.desc}</p>
                  </button>
                )
              })}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}
