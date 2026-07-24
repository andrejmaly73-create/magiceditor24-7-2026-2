import { useState } from 'react'
import {
  Sparkles, Wand2, Camera, Film, Mic, Music, Captions, Share2, Download, FileText,
  BarChart3, Eye, CheckCircle2, Play, QrCode, Image as ImageIcon, Mail,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, StepFlow, ProgressBar, ScoreRing } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'

const ROOM_SCORES = [
  { room: 'Obývačka', score: 98 },
  { room: 'Terasa', score: 96 },
  { room: 'Kuchyňa', score: 94 },
  { room: 'Spálňa', score: 90 },
  { room: 'Kúpeľňa', score: 85 },
  { room: 'Pivnica', score: 58 },
]

const STORY_ORDER = [
  'Letecký záber', 'Exteriér', 'Vstup', 'Predsieň', 'Denná časť', 'Kuchyňa',
  'Jedáleň', 'Obývačka', 'Terasa', 'Schodisko', 'Spálne', 'Kúpeľňa', 'Záhrada', 'Okolie', 'Západ slnka',
]

const VIDEO_FORMATS = [
  { name: 'YouTube', ratio: '16:9', dur: '3–5 min' },
  { name: 'Facebook', ratio: '1:1', dur: '60–90 s' },
  { name: 'Instagram Reels', ratio: '9:16', dur: '30–60 s' },
  { name: 'TikTok', ratio: '9:16', dur: '30 s' },
  { name: 'LinkedIn', ratio: '16:9', dur: '90 s' },
  { name: 'Web RK', ratio: '16:9', dur: '3–5 min' },
]

const OUTPUT_PACKAGE = [
  { icon: Camera, name: 'Profesionálne upravené fotografie' },
  { icon: Film, name: 'Video vo viacerých formátoch' },
  { icon: Film, name: 'Krátke videá pre sociálne siete' },
  { icon: ImageIcon, name: 'Titulný obrázok (thumbnail)' },
  { icon: FileText, name: 'Text inzerátu' },
  { icon: Share2, name: 'Príspevky pre Facebook, Instagram, LinkedIn' },
  { icon: Mic, name: 'Hlasový komentár' },
  { icon: Captions, name: 'Titulky' },
  { icon: QrCode, name: 'QR kód' },
  { icon: FileText, name: 'Leták vo formáte PDF' },
  { icon: FileText, name: 'Prezentácia pre klienta' },
]

export function MarketingScenario() {
  const store = useAssetStore()
  const [generated, setGenerated] = useState(false)

  const proc = useProcessing([
    'Analýza nehnuteľnosti a fotografií',
    'AI rozpoznanie priestoru',
    'Výber správneho poradia',
    'AI oprava fotografií',
    'AI Virtual Staging',
    'AI scenár a pohyb kamery',
    'AI hudba a hlas',
    'AI titulky a animácie',
    'Viac verzií videa',
    'AI SEO a balík výstupov',
  ], 600)

  const generate = () => proc.run(() => setGenerated(true))

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Marketingová kampaň" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="warning"><Sparkles className="h-3 w-3" /> AI Marketing Scenario</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Vytvoriť marketingovú kampaň nehnuteľnosti
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Maklér klikne na jediné tlačidlo. AI spustí sériu automatizovaných krokov — od analýzy fotografií
            cez vytvorenie videa, SEO textov až po kompletný balík výstupov pre všetky platformy.
          </p>
          <button onClick={generate} disabled={store.assets.length === 0} className="btn-primary mt-5">
            <Sparkles className="h-5 w-5" /> Vytvoriť AI marketingovú prezentáciu
          </button>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie podkladov" subtitle="Fotografie alebo videá nehnuteľnosti" icon={<Camera className="h-5 w-5" />}>
          <Uploader onAdd={store.add} />
        </Section>
      ) : (
        <>
          {/* Analysis */}
          <Section title="Analýza nehnuteľnosti" subtitle="AI vyhodnotí každú fotografiu" icon={<Eye className="h-5 w-5" />}>
            <div className="grid lg:grid-cols-[1fr_1fr] gap-6">
              <div>
                <p className="label">Skóre fotografií podľa miestností</p>
                <div className="space-y-2.5">
                  {ROOM_SCORES.map((r) => (
                    <div key={r.room} className="flex items-center gap-3">
                      <span className="text-sm text-ink-200 w-24">{r.room}</span>
                      <div className="flex-1"><ProgressBar value={r.score} /></div>
                      <span className={`text-sm font-bold w-10 text-right ${r.score >= 85 ? 'text-emerald-400' : r.score >= 70 ? 'text-amber-400' : 'text-red-400'}`}>{r.score}%</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                  <p className="text-xs text-amber-200">Fotografie s nízkym hodnotením AI odporučí nahradiť alebo automaticky upraví.</p>
                </div>
              </div>
              <div>
                <p className="label">AI rozpoznanie priestoru</p>
                <div className="flex flex-wrap gap-2">
                  {['Obývačka', 'Kuchyňa', 'Spálňa', 'Detská izba', 'Kúpeľňa', 'WC', 'Balkón', 'Terasa', 'Záhrada', 'Bazén', 'Garáž', 'Pivnica'].map((r) => (
                    <Pill key={r} tone="success"><CheckCircle2 className="h-3 w-3" /> {r}</Pill>
                  ))}
                </div>
              </div>
            </div>
          </Section>

          {/* Story order */}
          <Section title="AI vyberie správne poradie" subtitle="Video vzniká ako príbeh, nie slideshow" icon={<Film className="h-5 w-5" />}>
            <StepFlow steps={STORY_ORDER} />
          </Section>

          {/* Photo fixes */}
          <Section title="AI opraví fotografie" icon={<Wand2 className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {['HDR', 'Odstránenie šumu', 'Vyrovnanie zvislíc', 'Úprava perspektívy', 'Odstránenie káblov', 'Odstránenie odpadkov', 'Odstránenie áut', 'Odstránenie ľudí', 'Virtuálne upratanie'].map((f) => (
                <div key={f} className="flex items-center gap-2 rounded-xl bg-ink-800/50 border border-white/5 p-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-xs text-ink-100">{f}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Video preview */}
          {generated && (
            <Section title="Výsledné video" icon={<Play className="h-5 w-5" />}>
              <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-ink-950">
                <img src={store.assets[0].thumb} alt="" className="h-full w-full object-cover opacity-80" />
                <div className="absolute inset-0 grid place-items-center">
                  <button className="grid h-16 w-16 place-items-center rounded-full bg-fuchsia-500/90 text-white hover:scale-110 transition">
                    <Play className="h-7 w-7 ml-1" fill="currentColor" />
                  </button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-ink-950 to-transparent">
                  <ProgressBar value={40} />
                </div>
              </div>
            </Section>
          )}

          {/* Music + Voice */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI hudba" icon={<Music className="h-5 w-5" />}>
              <div className="space-y-2">
                {[
                  ['Rodinný dom', 'Jemná klavírna hudba'],
                  ['Luxusná vila', 'Epická orchestrálna hudba'],
                  ['Apartmán', 'Moderná lounge hudba'],
                  ['Horská chata', 'Akustická gitara'],
                ].map(([t, m]) => (
                  <div key={t} className="flex items-center justify-between rounded-xl bg-ink-800/50 border border-white/5 p-3">
                    <span className="text-sm text-ink-100">{t}</span>
                    <span className="text-sm text-ink-300">{m}</span>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="AI hlas a titulky" icon={<Mic className="h-5 w-5" />}>
              <div className="rounded-xl bg-ink-800/60 border border-white/5 p-4">
                <p className="text-sm text-ink-100 italic">
                  „Vitajte v modernom štvorizbovom rodinnom dome v pokojnej lokalite s výbornou dostupnosťou do centra. Dominantou je priestranná obývacia izba prepojená s kuchyňou a výstupom na slnečnú terasu..."
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {['4 izbový rodinný dom', '180 m²', 'Pozemok 720 m²', 'Bazén', 'Dvojgaráž', 'Energy A'].map((t) => (
                  <Pill key={t}><Captions className="h-3 w-3" /> {t}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Video formats */}
          {generated && (
            <Section title="AI vytvorí viac verzií videa" icon={<Share2 className="h-5 w-5" />}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {VIDEO_FORMATS.map((f) => (
                  <div key={f.name} className="rounded-xl bg-ink-800/50 border border-white/5 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-white">{f.name}</p>
                      <Pill tone="info">{f.ratio}</Pill>
                    </div>
                    <p className="text-xs text-ink-400 mb-3">{f.dur}</p>
                    <button className="btn-ghost w-full !py-1.5 !text-xs"><Download className="h-3.5 w-3.5" /> Stiahnuť</button>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* SEO + Analytics */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI SEO" subtitle="Automaticky vytvorí sprievodné materiály" icon={<FileText className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Názov videa', 'Popis', 'Kľúčové slová', 'Hashtagy', 'Text pre sociálne siete', 'Výzva na kontakt'].map((s) => (
                  <Pill key={s}>{s}</Pill>
                ))}
              </div>
            </Section>
            <Section title="AI analytika" subtitle="Sledovanie výkonu po publikovaní" icon={<BarChart3 className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Počet prehratí', 'Priemerná doba sledovania', 'Miesta vypnutia', 'Miera preklikov', 'Počet kontaktov', 'Rezervované obhliadky'].map((a) => (
                  <Pill key={a} tone="info">{a}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Output package */}
          {generated && (
            <Section title="AI balík výstupov" subtitle="Po jednom kliknutí maklér dostane kompletný balík" icon={<CheckCircle2 className="h-5 w-5" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {OUTPUT_PACKAGE.map((o) => {
                  const Icon = o.icon
                  return (
                    <div key={o.name} className="flex items-center gap-3 rounded-xl bg-ink-800/50 border border-white/5 p-3">
                      <div className="grid h-9 w-9 place-items-center rounded-lg bg-fuchsia-500/15 text-fuchsia-300 shrink-0">
                        <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                      </div>
                      <span className="text-sm text-ink-100">{o.name}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 flex gap-3">
                <button className="btn-primary"><Download className="h-4 w-4" /> Stiahnuť celý balík</button>
                <button className="btn-outline"><Mail className="h-4 w-4" /> Poslať klientovi</button>
              </div>
            </Section>
          )}
        </>
      )}
    </div>
  )
}
