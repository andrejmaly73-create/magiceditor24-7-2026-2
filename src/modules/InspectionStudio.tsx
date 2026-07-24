import { useState } from 'react'
import {
  ClipboardCheck, Wand2, Play, Mic, Volume2, Captions, Sparkles, Film, Share2, Download,
  Eye, BarChart3, ClipboardList, MessageSquare, FileText, Languages, CheckCircle2, Radio,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, ProgressBar, ScoreRing } from '@/components/ui'
import { Uploader, useAssetStore } from '@/components/Uploader'

const TIME_MAP = [
  { time: '00:00', room: 'Exteriér' },
  { time: '00:45', room: 'Vstup' },
  { time: '01:10', room: 'Chodba' },
  { time: '01:55', room: 'Obývačka' },
  { time: '03:20', room: 'Kuchyňa' },
  { time: '05:15', room: 'Spálňa' },
  { time: '07:10', room: 'Detská izba' },
  { time: '08:45', room: 'Kúpeľňa' },
  { time: '10:15', room: 'Balkón' },
  { time: '11:40', room: 'Okolie domu' },
]

const CLEANING = [
  'Čakanie pri výťachu', 'Otváranie dverí', 'Hľadanie kľúčov', 'Trasenie kamery',
  'Rozmazané zábery', 'Pohľady na zem', 'Dlhé ticho', 'Zakašľanie', '„eee...", „hmmm..."', 'Preklepy v reči',
]

const AUDIO_FIXES = ['Vietor', 'Doprava', 'Štekot psov', 'Televízor', 'Ozvena', 'Klimatizácia']
const AUDIO_IMPROVE = ['Hlas makléra', 'Hlasitosť', 'Zrozumiteľnosť']

const RECOGNIZED = [
  'Drevené podlahy', 'Francúzske okná', 'Klimatizácia', 'Krb', 'Vstavané skrine',
  'Kuchynská linka', 'Bezpečnostné dvere', 'Bazén', 'Pergola', 'Fotovoltika',
  'Tepelné čerpadlo', 'Výťah', 'Parkovacie miesto', 'Pivnica', 'Garáž', 'Inteligentná domácnosť',
]

const AUTO_DESC = ['Popis na portál', 'Popis pre Facebook', 'Popis pre Instagram', 'Popis pre LinkedIn', 'SEO text', 'E-mail klientom']

const LANGUAGES = ['Slovenčina', 'Čeština', 'Angličtina', 'Nemčina', 'Maďarčina', 'Poľština']

const HIGHLIGHTS = [
  { name: '15s Reel', dur: '15 s' },
  { name: '30s TikTok', dur: '30 s' },
  { name: '60s promo', dur: '60 s' },
  { name: '3-min prezentácia', dur: '3 min' },
  { name: 'Kompletná obhliadka', dur: '12 min' },
]

const SCORE_AREAS = [
  { area: 'Stabilita obrazu', score: 95 },
  { area: 'Osvetlenie', score: 88 },
  { area: 'Kvalita zvuku', score: 91 },
  { area: 'Pokrytie miestností', score: 100 },
  { area: 'Zrozumiteľnosť komentára', score: 94 },
  { area: 'Marketingová atraktivita', score: 90 },
]

const CRM_RECORD = [
  'Technický stav', 'Odporúčaná predajná cena', 'Silné stránky', 'Slabé stránky',
  'Možné námietky kupujúcich', 'Návrhy na home staging', 'Odporúčané opravy pred predajom',
]

const DIRECTOR_TIPS = [
  '„Spomaľte pohyb kamery."',
  '„Nasnímajte ešte kúpeľňu."',
  '„Na balkóne otočte kameru smerom k výhľadu."',
  '„Pridajte detail kuchynskej pracovnej dosky."',
  '„Je príliš silné protisvetlo, skúste iný uhol."',
]

export function InspectionStudio() {
  const store = useAssetStore()
  const [generated, setGenerated] = useState(false)
  const [activeTime, setActiveTime] = useState('01:55')

  const proc = useProcessing([
    'Inteligentná analýza videa',
    'AI Video Cleaning',
    'AI stabilizácia',
    'AI Audio Studio',
    'AI Voice Enhancement',
    'AI rozpoznanie objektov',
    'Automatický popis a titulky',
    'Highlight generátor',
  ], 600)

  const generate = () => proc.run(() => setGenerated(true))

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Smart Inspection" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="success"><ClipboardCheck className="h-3 w-3" /> AI Smart Inspection Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Inteligentné spracovanie obhliadok
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Maklér príde na obhliadku, zapne kameru a po skončení nahra video. AI automaticky spracuje všetko —
            od strihu, popisu, titulkov až po interný CRM záznam. Maklér už nemusí strihať, písať ani pripravovať prezentáciu.
          </p>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie videa z obhliadky" icon={<Film className="h-5 w-5" />}>
          <Uploader onAdd={store.add} hint="Ťuknite alebo pretiahnite video z obhliadky — MP4, MOV" sampleLabel="Nahraj ukážkové video" />
        </Section>
      ) : (
        <>
          {/* Video preview + timeline */}
          <Section title="Náhľad obhliadky" icon={<Play className="h-5 w-5" />} actions={<button onClick={generate} className="btn-primary text-sm"><Wand2 className="h-4 w-4" /> {generated ? 'Re-spracovať' : 'Spracovať'}</button>}>
            <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video bg-ink-950 mb-4">
              <img src={store.assets[0].thumb} alt="" className="h-full w-full object-cover opacity-80" />
              <div className="absolute inset-0 grid place-items-center">
                <button className="grid h-14 w-14 place-items-center rounded-full bg-teal-500/90 text-ink-950 hover:scale-110 transition">
                  <Play className="h-6 w-6 ml-1" fill="currentColor" />
                </button>
              </div>
              <div className="absolute top-3 left-3">
                <Pill tone="info">{activeTime} · {TIME_MAP.find((t) => t.time === activeTime)?.room}</Pill>
              </div>
            </div>
            {/* Timeline */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {TIME_MAP.map((t) => (
                <button
                  key={t.time}
                  onClick={() => setActiveTime(t.time)}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition ${activeTime === t.time ? 'border-teal-400/50 bg-teal-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                >
                  <p className="text-xs font-mono text-ink-300">{t.time}</p>
                  <p className="text-xs font-medium text-ink-100">{t.room}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Video cleaning + stabilization */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Video Cleaning" icon={<Wand2 className="h-5 w-5" />}>
              <div className="grid grid-cols-2 gap-2">
                {CLEANING.map((c) => (
                  <div key={c} className="flex items-center gap-2 rounded-xl bg-ink-800/50 border border-white/5 p-2.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" />
                    <span className="text-xs text-ink-100">{c}</span>
                  </div>
                ))}
              </div>
            </Section>
            <Section title="AI Stabilizácia" icon={<Film className="h-5 w-5" />}>
              <div className="space-y-2">
                {['Stabilizácia obrazu', 'Odstránenie vibrácií', 'Vyrovnanie horizontu', 'Korekcia perspektívy', 'HDR', 'Zvýšenie ostrosti', 'Odstránenie šumu'].map((s) => (
                  <div key={s} className="flex items-center gap-2 text-sm text-ink-100">
                    <CheckCircle2 className="h-4 w-4 text-teal-400 shrink-0" /> {s}
                  </div>
                ))}
              </div>
            </Section>
          </div>

          {/* Audio studio */}
          <Section title="AI Audio Studio" icon={<Mic className="h-5 w-5" />}>
            <div className="grid lg:grid-cols-2 gap-6">
              <div>
                <p className="label">Odstráni</p>
                <div className="flex flex-wrap gap-2">
                  {AUDIO_FIXES.map((a) => <Pill key={a} tone="warning">{a}</Pill>)}
                </div>
              </div>
              <div>
                <p className="label">Zlepší</p>
                <div className="flex flex-wrap gap-2">
                  {AUDIO_IMPROVE.map((a) => <Pill key={a} tone="success">{a}</Pill>)}
                </div>
              </div>
            </div>
            <div className="divider my-4" />
            <p className="label">AI Voice Enhancement</p>
            <div className="rounded-xl bg-ink-800/60 border border-white/5 p-4 space-y-2">
              <p className="text-xs text-ink-400">Maklér povedal:</p>
              <p className="text-sm text-ink-300 italic">„Toto... ehm... je vlastne... kuchyňa..."</p>
              <p className="text-xs text-ink-400 mt-2">AI vytvorí:</p>
              <p className="text-sm text-white">„Moderná kuchyňa disponuje dostatočným pracovným priestorom a kvalitnými spotrebičmi."</p>
            </div>
          </Section>

          {/* Object recognition + Auto description */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI rozpoznanie objektov" subtitle="Auto-doplnenie do databázy" icon={<Eye className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {RECOGNIZED.map((r) => <Pill key={r} tone="success"><CheckCircle2 className="h-3 w-3" /> {r}</Pill>)}
              </div>
            </Section>
            <Section title="AI automatický popis" icon={<FileText className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {AUTO_DESC.map((d) => <Pill key={d}>{d}</Pill>)}
              </div>
            </Section>
          </div>

          {/* Captions + translations */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI automatické titulky" icon={<Captions className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((l) => <Pill key={l} tone="info">{l}</Pill>)}
              </div>
            </Section>
            <Section title="AI automatické preklady" subtitle="Vrátane hlasového komentára" icon={<Languages className="h-5 w-5" />}>
              <p className="text-sm text-ink-300">Okamžite pripravené v inom jazyku — ideálne pre zahraničných klientov.</p>
            </Section>
          </div>

          {/* Highlights */}
          {generated && (
            <Section title="AI Highlight Generator" subtitle="Maklér nemusí video strihať" icon={<Sparkles className="h-5 w-5" />}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {HIGHLIGHTS.map((h) => (
                  <div key={h.name} className="rounded-xl bg-ink-800/50 border border-white/5 p-4">
                    <p className="text-sm font-semibold text-white">{h.name}</p>
                    <p className="text-xs text-ink-400 mt-0.5">{h.dur}</p>
                    <button className="btn-ghost w-full mt-2 !py-1.5 !text-xs"><Download className="h-3.5 w-3.5" /> Stiahnuť</button>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Quality score */}
          <Section title="AI skóre kvality" icon={<BarChart3 className="h-5 w-5" />}>
            <div className="grid lg:grid-cols-[auto_1fr] gap-6 items-center">
              <div className="flex justify-center">
                <ScoreRing value={93} label="Celkové" size={100} />
              </div>
              <div className="space-y-2.5">
                {SCORE_AREAS.map((s) => (
                  <div key={s.area} className="flex items-center gap-3">
                    <span className="text-sm text-ink-200 w-48">{s.area}</span>
                    <div className="flex-1"><ProgressBar value={s.score} /></div>
                    <span className="text-sm font-bold text-white w-10 text-right">{s.score}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Section>

          {/* CRM record */}
          <Section title="AI CRM záznam" subtitle="Interné poznámky pre makléra — nie na zverejnenie" icon={<ClipboardList className="h-5 w-5" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {CRM_RECORD.map((c) => (
                <div key={c} className="flex items-center gap-2 rounded-xl bg-ink-800/50 border border-white/5 p-3">
                  <ClipboardList className="h-4 w-4 text-teal-400 shrink-0" />
                  <span className="text-sm text-ink-100">{c}</span>
                </div>
              ))}
            </div>
          </Section>

          {/* Virtual director */}
          <Section title="AI virtuálny režisér" subtitle="Radi v reálnom čase počas natáčania" icon={<Radio className="h-5 w-5" />}>
            <div className="space-y-2">
              {DIRECTOR_TIPS.map((t) => (
                <div key={t} className="flex items-center gap-2.5 rounded-xl bg-teal-500/10 border border-teal-500/20 p-3">
                  <MessageSquare className="h-4 w-4 text-teal-300 shrink-0" />
                  <span className="text-sm text-teal-100">{t}</span>
                </div>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}
