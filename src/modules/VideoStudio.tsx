import { useState, useMemo } from 'react'
import {
  Film, Wand2, Clapperboard, Captions, Mic, Music, BadgeCheck, MapPin,
  Share2, Sparkles, Video, Layers3, Eye, Download,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, StepFlow } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'
import { VideoPlayer } from '@/components/VideoPlayer'
import { downloadImage } from '@/lib/download'

const SCENE_ORDER = [
  'Letecký záber', 'Pohľad na ulicu', 'Príchod ku domu', 'Vstup', 'Obývacia izba',
  'Jedáleň', 'Kuchyňa', 'Spálňa', 'Detská izba', 'Kúpeľňa', 'Terasa', 'Záhrada',
  'Výhľad', 'Mapa lokality', 'Logo kancelárie',
]

const VOICES = [
  { key: 'male_dynamic', name: 'Mužský dynamický', icon: '🗣️' },
  { key: 'female_luxury', name: 'Ženský luxusný', icon: '💎' },
  { key: 'male_calm', name: 'Mužský pokojný', icon: '🧘' },
  { key: 'female_business', name: 'Ženský obchodný', icon: '💼' },
]

const MUSIC_STYLES = [
  { key: 'orchestral', name: 'Luxusná vila', desc: 'Elegantná orchestrálna', icon: '🎻' },
  { key: 'acoustic', name: 'Rodinný dom', desc: 'Príjemná akustická', icon: '🎸' },
  { key: 'lounge', name: 'Apartmán', desc: 'Moderná lounge', icon: '🎹' },
  { key: 'nature', name: 'Chata', desc: 'Prírodná atmosféra', icon: '🍃' },
]

const FORMATS = [
  { name: 'Web portál', ratio: '16:9' as const, res: '1080p', dur: '3–5 min', seconds: 12 },
  { name: 'YouTube', ratio: '16:9' as const, res: '4K', dur: '3–5 min', seconds: 12 },
  { name: 'Facebook', ratio: '1:1' as const, res: '1080p', dur: '60–90 s', seconds: 8 },
  { name: 'Instagram Feed', ratio: '4:5' as const, res: '1080p', dur: '60 s', seconds: 8 },
  { name: 'Instagram Stories', ratio: '9:16' as const, res: '1080p', dur: '30 s', seconds: 6 },
  { name: 'Reels', ratio: '9:16' as const, res: '1080p', dur: '30–60 s', seconds: 6 },
  { name: 'TikTok', ratio: '9:16' as const, res: '1080p', dur: '30 s', seconds: 6 },
  { name: 'LinkedIn', ratio: '16:9' as const, res: '1080p', dur: '90 s', seconds: 10 },
]

const VARIANTS = [
  { key: 'emotional', name: 'Emocionálna', desc: 'Atmosféra bývania a životný štýl', color: 'from-rose-400 to-rose-600', transition: 'fade' as const },
  { key: 'investment', name: 'Investičná', desc: 'Výnosový potenciál, lokalita, parametre', color: 'from-emerald-400 to-emerald-600', transition: 'slide' as const },
  { key: 'luxury', name: 'Luxusná', desc: 'Pomalšie tempo, filmový strih, prémiová grafika', color: 'from-amber-400 to-amber-600', transition: 'dolly' as const },
  { key: 'family', name: 'Rodinná', desc: 'Bezpečnosť, priestor, občianska vybavenosť', color: 'from-sky-400 to-sky-600', transition: 'fade' as const },
  { key: 'short', name: 'Krátka reklama', desc: '15–30 s pre platené kampane', color: 'from-fuchsia-400 to-fuchsia-600', transition: 'zoom' as const },
]

const FEATURES = [
  'Podlahové kúrenie', 'Klimatizácia', 'Inteligentná domácnosť', 'Fotovoltika',
  'Bazén', 'Krb', 'Pivnica', 'Dvojgaráž', 'Výťah', 'Bezbariérový prístup',
]

const SUBTITLES = [
  '4-izbový rodinný dom', 'Novostavba', '160 m²', 'Pozemok 720 m²',
  'Bratislava', 'Terasa', 'Bazén', 'Garáž pre dve auty',
]

export function VideoStudio() {
  const store = useAssetStore()
  const [voice, setVoice] = useState('male_dynamic')
  const [music, setMusic] = useState('orchestral')
  const [variant, setVariant] = useState('emotional')
  const [generated, setGenerated] = useState(false)
  const [activeFormat, setActiveFormat] = useState(0)

  const proc = useProcessing([
    'Analýza nehnuteľnosti a obsahu',
    'Odstránenie rozmazaných fotografií',
    'Zoradenie podľa logického pohybu',
    'AI pohyb kamery (dolly, pan, orbit)',
    'Generovanie titulkov',
    'AI hlasový komentár',
    'Výber hudby a branding',
    'Export viacerých formátov',
  ], 500)

  const generate = () => {
    proc.run(() => setGenerated(true))
  }

  const variantDef = VARIANTS.find((v) => v.key === variant)!
  const formatDef = FORMATS[activeFormat]

  const videoImages = useMemo(
    () => store.assets.slice(0, 8).map((a) => a.thumb),
    [store.assets],
  )

  const downloadThumbnail = async () => {
    if (store.assets.length === 0) return
    await downloadImage(store.assets[0].thumb, `thumbnail_${formatDef.name.replace(/\s/g, '_')}.jpg`)
  }

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Video Studio" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-rose-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="warning"><Film className="h-3 w-3" /> AI Video Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Profesionálne prezentačné video jedným kliknutím
          </h2>
          <p className="text-ink-300 max-w-2xl">
            AI analyzuje fotografie a videá, rozpozná typ nehnuteľnosti a pripraví scenár videa ako skúsený režisér.
            Video sa dá prehrať, exportovať a stiahnuť vo viacerých formátoch.
          </p>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie podkladov" subtitle="Fotografie, videá, 360°, dron" icon={<Video className="h-5 w-5" />}>
          <Uploader onAdd={store.add} sampleLabel="Nahraj ukážkové podklady" />
        </Section>
      ) : (
        <>
          {/* Video player */}
          <Section
            title="Prehrávač videa"
            subtitle="Skutočné prehrávanie, export a sťahovanie"
            icon={<Film className="h-5 w-5" />}
            actions={
              <button onClick={generate} className="btn-primary text-sm">
                <Wand2 className="h-4 w-4" /> {generated ? 'Regenerovať' : 'Vytvoriť video'}
              </button>
            }
          >
            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
              <VideoPlayer
                images={videoImages}
                title="4-izbový rodinný dom · 160 m²"
                ratio={formatDef.ratio}
                duration={formatDef.seconds}
                watermark="Premium Reality"
                filename={`video_${formatDef.name.replace(/\s/g, '_').toLowerCase()}`}
                accentColor="#f43f5e"
                transition={variantDef.transition}
                showSubtitles={SUBTITLES}
              />
              <div>
                <p className="label">Aktívny formát</p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {FORMATS.map((f, i) => (
                    <button
                      key={f.name}
                      onClick={() => setActiveFormat(i)}
                      className={`chip border transition ${activeFormat === i ? 'bg-rose-500/20 border-rose-400/40 text-rose-200' : 'bg-ink-800/60 border-white/5 text-ink-300 hover:text-white'}`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl bg-ink-800/60 border border-white/5 p-3 mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-white">{formatDef.name}</span>
                    <Pill tone="info">{formatDef.ratio}</Pill>
                  </div>
                  <p className="text-xs text-ink-400">{formatDef.res} · {formatDef.dur} · {formatDef.seconds}s</p>
                </div>
                <button onClick={downloadThumbnail} className="btn-outline w-full text-sm">
                  <Download className="h-4 w-4" /> Stiahnuť miniatúru (thumbnail)
                </button>
              </div>
            </div>
          </Section>

          {/* Scenario */}
          <Section title="Inteligentný scenár videa" subtitle="AI vytvorí príbeh ako skúsený režisér" icon={<Clapperboard className="h-5 w-5" />}>
            <StepFlow steps={SCENE_ORDER} />
          </Section>

          {/* Camera motion */}
          <Section title="AI pohyb kamery" subtitle="Aj zo statických fotografií" icon={<Layers3 className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { n: 'Dolly In', d: 'Plynulé približovanie' },
                { n: 'Dolly Out', d: 'Oddialenie' },
                { n: 'Orbit', d: 'Obletie objektu' },
                { n: 'Crane', d: 'Vertikálny pohyb' },
                { n: 'Tilt', d: 'Náklon kamery' },
                { n: 'Pan', d: 'Panoráma' },
                { n: 'Zoom', d: 'Priblíženie' },
                { n: 'Parallax', d: 'Hĺbkový efekt' },
              ].map((c) => (
                <div key={c.n} className="rounded-xl bg-ink-800/50 border border-white/5 p-3">
                  <p className="text-sm font-semibold text-white">{c.n}</p>
                  <p className="text-xs text-ink-400">{c.d}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* Voice + Music */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI hlasový komentár" subtitle="Maklér nemusí nič nahovárať" icon={<Mic className="h-5 w-5" />}>
              <div className="grid grid-cols-2 gap-3">
                {VOICES.map((v) => (
                  <button
                    key={v.key}
                    onClick={() => setVoice(v.key)}
                    className={`rounded-xl border p-3 text-left transition ${voice === v.key ? 'border-brand-400 bg-brand-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <span className="text-xl">{v.icon}</span>
                    <p className="text-sm font-semibold text-white mt-1">{v.name}</p>
                  </button>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-ink-800/60 border border-white/5 p-3">
                <p className="text-xs text-ink-400 mb-1">Ukážka komentára:</p>
                <p className="text-sm text-ink-100 italic">
                  „Vitajte v exkluzívnej ponuke moderného rodinného domu v pokojnej lokalite s výbornou dostupnosťou do centra. Dom ponúka priestrannú obývaciu izbu prepojenú s kuchyňou a veľkú terasu orientovanú do súkromnej záhrady."
                </p>
              </div>
            </Section>

            <Section title="Inteligentná hudba" subtitle="AI vyberie podľa charakteru nehnuteľnosti" icon={<Music className="h-5 w-5" />}>
              <div className="grid grid-cols-2 gap-3">
                {MUSIC_STYLES.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setMusic(m.key)}
                    className={`rounded-xl border p-3 text-left transition ${music === m.key ? 'border-brand-400 bg-brand-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <span className="text-xl">{m.icon}</span>
                    <p className="text-sm font-semibold text-white mt-1">{m.name}</p>
                    <p className="text-xs text-ink-400">{m.desc}</p>
                  </button>
                ))}
              </div>
            </Section>
          </div>

          {/* Branding + Map */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="Branding" subtitle="Firemná identita kancelárie" icon={<BadgeCheck className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Logo kancelárie', 'Meno makléra', 'Telefón', 'E-mail', 'Web', 'QR kód', 'Slogan', 'Vodoznak'].map((b) => (
                  <Pill key={b}>{b}</Pill>
                ))}
              </div>
            </Section>
            <Section title="Mapa lokality" subtitle="Animovaná mapa s občanskou vybavenosťou" icon={<MapPin className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Školy', 'Škôlky', 'MHD', 'Železnica', 'Obchody', 'Nemocnica', 'Parky', 'Cyklotrasy', 'Športoviská'].map((p) => (
                  <Pill key={p} tone="info">{p}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Variants */}
          <Section title="Personalizované verzie" subtitle="Viacero variantov z rovnakých podkladov — ovplyvňuje prechod a tempo" icon={<Sparkles className="h-5 w-5" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {VARIANTS.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setVariant(v.key)}
                  className={`rounded-xl border p-4 text-left transition ${variant === v.key ? 'border-white/30 bg-white/5' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                >
                  <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${v.color} mb-2`} />
                  <p className="text-sm font-bold text-white">{v.name}</p>
                  <p className="text-xs text-ink-400 mt-0.5">{v.desc}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Formats with download */}
          <Section title="Viac formátov jedným kliknutím" subtitle="Vyberte formát — video sa prehrá v danom pomere, exportuje a stiahne" icon={<Share2 className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {FORMATS.map((f, i) => (
                <div
                  key={f.name}
                  className={`rounded-xl border p-3 cursor-pointer transition ${activeFormat === i ? 'border-rose-400/40 bg-rose-500/10' : 'border-white/5 bg-ink-800/50 hover:border-white/20'}`}
                  onClick={() => setActiveFormat(i)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-white">{f.name}</p>
                    <Pill tone="success">{f.ratio}</Pill>
                  </div>
                  <p className="text-xs text-ink-400 mb-3">{f.res} · {f.dur}</p>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveFormat(i) }}
                      className="btn-ghost flex-1 !py-1.5 !text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" /> Prehrať
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); setActiveFormat(i); downloadThumbnail() }}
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

          {/* Marketing */}
          <Section title="AI marketingová optimalizácia" subtitle="Sprievodné materiály" icon={<Eye className="h-5 w-5" />}>
            <div className="grid sm:grid-cols-2 gap-3">
              {['Pútavý názov videa', 'Popis', 'Kľúčové slová', 'Hashtagy', 'Reklamný text', 'Miniatúra (thumbnail)', 'Titulný obrázok'].map((m) => (
                <div key={m} className="flex items-center gap-2.5 rounded-xl bg-ink-800/50 border border-white/5 p-3">
                  <BadgeCheck className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-sm text-ink-100">{m}</span>
                </div>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}
