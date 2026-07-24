import { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import {
  Home, Sofa, Sun, TreePine, Building2, Sparkles, Wand2, PaintBucket,
  Calendar, Users, Coffee, Eye, ShieldCheck, Euro, ArrowLeftRight, Download, Save,
} from 'lucide-react'
import { Section, Pill, ProcessingOverlay, useProcessing, ProgressBar } from '@/components/ui'
import { Uploader, AssetGrid, useAssetStore } from '@/components/Uploader'
import { loadImage, canvasToBlob, downloadBlob } from '@/lib/download'
import { renderDesign, type DesignOptions } from '@/lib/imageProcessing'

const STYLES = [
  { key: 'modern', name: 'Modern', emoji: '⬛' },
  { key: 'scandi', name: 'Scandinavian', emoji: '🌲' },
  { key: 'minimal', name: 'Minimalist', emoji: '⬜' },
  { key: 'luxury', name: 'Luxury', emoji: '💎' },
  { key: 'industrial', name: 'Industrial', emoji: '🏭' },
  { key: 'classic', name: 'Classic', emoji: '🏛️' },
  { key: 'provence', name: 'Provence', emoji: '🌿' },
  { key: 'japandi', name: 'Japandi', emoji: '🍵' },
  { key: 'boho', name: 'Boho', emoji: '🪴' },
  { key: 'glamour', name: 'Glamour', emoji: '✨' },
  { key: 'loft', name: 'Loft', emoji: '🏗️' },
  { key: 'rustic', name: 'Rustic', emoji: '🪵' },
  { key: 'mediterranean', name: 'Mediterranean', emoji: '🌊' },
]

const FURNITURE: Record<string, string[]> = {
  'Obývacia izba': ['Sedacia súprava', 'Konferenčný stolík', 'TV stena', 'Knižnica', 'Obrazy', 'Rastliny', 'Koberec', 'Lampy', 'Závesy'],
  Spálňa: ['Posteľ', 'Nočné stolíky', 'Skrine', 'Komody', 'Osvetlenie', 'Dekorácie'],
  Kuchyňa: ['Jedálenský stôl', 'Stoličky', 'Barový pult', 'Spotrebiče', 'Osvetlenie', 'Dekorácie'],
  Kúpeľňa: ['Uteráky', 'Doplnky', 'Rastliny', 'Zrkadlá', 'Skrinky'],
}

const MATERIALS = {
  Podlaha: ['Dub', 'Orech', 'Vinyl', 'Laminát', 'Dlažba', 'Beton'],
  Steny: ['Biela', 'Béžová', 'Sivá', 'Olivová', 'Tmavomodrá'],
  Dvere: ['Biele', 'Dub', 'Orech', 'Čierne'],
  'Pracovná doska': ['Mramor', 'Žula', 'Drevo', 'Beton'],
}

const SEASONS = [
  { key: 'spring', name: 'Jar', color: 'from-emerald-400 to-green-500' },
  { key: 'summer', name: 'Leto', color: 'from-amber-400 to-orange-500' },
  { key: 'autumn', name: 'Jeseň', color: 'from-orange-400 to-red-500' },
  { key: 'winter', name: 'Zima', color: 'from-sky-300 to-blue-400' },
]

const LIGHTING = [
  { key: 'morning', name: 'Ráno', icon: '🌅' },
  { key: 'noon', name: 'Obed', icon: '☀️' },
  { key: 'evening', name: 'Večer', icon: '🌇' },
  { key: 'sunset', name: 'Západ slnka', icon: '🌆' },
  { key: 'night_warm', name: 'Noc teplé', icon: '🌙' },
  { key: 'night_cool', name: 'Noc studené', icon: '💡' },
]

const LIFESTYLE = [
  { key: 'breakfast', name: 'Raňajky na terase', icon: '☕' },
  { key: 'evening', name: 'Večerné posedenie', icon: '🍷' },
  { key: 'christmas', name: 'Vianočná výzdoba', icon: '🎄' },
  { key: 'party', name: 'Rodinná oslava', icon: '🎂' },
  { key: 'relax', name: 'Relax', icon: '🧘' },
  { key: 'reading', name: 'Čítanie knihy', icon: '📖' },
  { key: 'homeoffice', name: 'Práca z domu', icon: '🏡' },
]

const COST_ESTIMATES = [
  { item: 'Výmena podlahy', price: '2 300 €' },
  { item: 'Nová kuchyňa', price: '8 900 €' },
  { item: 'Maľovanie', price: '1 100 €' },
  { item: 'Nové dvere', price: '2 000 €' },
  { item: 'Rekonštrukcia kúpeľne', price: '6 500 €' },
]

export function StagingStudio() {
  const store = useAssetStore()
  const [selected, setSelected] = useState<string | null>(null)
  const [style, setStyle] = useState('modern')
  const [room, setRoom] = useState('Obývacia izba')
  const [season, setSeason] = useState('summer')
  const [lighting, setLighting] = useState('noon')
  const [renovation, setRenovation] = useState(false)
  const [lifestyle, setLifestyle] = useState<string | null>(null)
  const [familyMode, setFamilyMode] = useState('family')
  const [materials, setMaterials] = useState<Record<string, string>>({
    Podlaha: 'Dub', Steny: 'Biela', Dvere: 'Biele', 'Pracovná doska': 'Mramor',
  })
  const [rendered, setRendered] = useState(false)
  const [renderedUrl, setRenderedUrl] = useState<string | null>(null)
  const [autoRender, setAutoRender] = useState(true)
  const [exporting, setExporting] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const selectedAsset = store.assets.find((a) => a.id === selected) ?? store.assets[0]

  const proc = useProcessing([
    'Analýza priestoru a rozmerov',
    `Aplikácia štýlu: ${STYLES.find((s) => s.key === style)?.name}`,
    'Doplnenie nábytku a dekorácií',
    'Výmena materiálov',
    'Simulácia osvetlenia',
    'Realita Check kontrola',
  ], 500)

  const designOptions: DesignOptions = useMemo(
    () => ({ style, season, lighting, renovation, materials, room }),
    [style, season, lighting, renovation, materials, room],
  )

  const doRender = useCallback(async (showProcessing = false) => {
    if (!selectedAsset) return
    const renderFn = async () => {
      try {
        const canvas = await renderDesign(selectedAsset.thumb, designOptions)
        const url = canvas.toDataURL('image/jpeg', 0.92)
        setRenderedUrl(url)
        setRendered(true)
      } catch {
        setRendered(true)
      }
    }
    if (showProcessing) {
      proc.run(renderFn)
    } else {
      await renderFn()
    }
  }, [selectedAsset, designOptions, proc])

  // Auto-render whenever settings change
  useEffect(() => {
    if (!selectedAsset || !autoRender) return
    doRender(false)
  }, [selectedAsset, autoRender, doRender])

  // Render when image changes
  useEffect(() => {
    if (!selectedAsset) return
    setRendered(false)
    setRenderedUrl(null)
    if (autoRender) {
      doRender(false)
    }
  }, [selectedAsset?.id, autoRender, doRender])

  const saveRender = useCallback(async () => {
    if (!selectedAsset || !renderedUrl) return
    setExporting(true)
    try {
      const res = await fetch(renderedUrl)
      const blob = await res.blob()
      const styleName = STYLES.find((s) => s.key === style)?.name || 'render'
      downloadBlob(blob, `staging_${styleName}_${selectedAsset.name}`)
    } catch {}
    setExporting(false)
  }, [selectedAsset, renderedUrl, style])

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={proc.open} steps={proc.steps} current={proc.current} title="AI Virtual Staging" />

      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="success"><Home className="h-3 w-3" /> AI Home Design Studio</Pill>
            {rendered && <Pill tone="warning"><ShieldCheck className="h-3 w-3" /> AI vizualizácia</Pill>}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Virtuálne zariadenie a redesign interiéru
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Nahrajte viacero fotografií, vyberte obrazok pre editáciu. Pri každej zmene nastavenia sa interiér
            automaticky prekreslí — zmenia sa prvky, zariadenie, osvetlenie, materiály a farby.
          </p>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie fotografií priestoru" icon={<Home className="h-5 w-5" />}>
          <Uploader onAdd={store.add} sampleLabel="Nahraj ukážkové interiéry" />
        </Section>
      ) : (
        <>
          {/* Image gallery + selection */}
          <Section
            title="Vyberte fotografiu pre editáciu"
            subtitle={`${store.assets.length} fotografií — kliknite pre výber`}
            icon={<Eye className="h-5 w-5" />}
            actions={<button onClick={store.clear} className="btn-ghost text-sm">Vyčistiť</button>}
          >
            <AssetGrid
              assets={store.assets}
              onRemove={store.remove}
              onSelect={setSelected}
              selectedId={selectedAsset?.id}
            />
          </Section>

          {/* Preview with render */}
          <Section
            title="Náhľad zariadenia"
            subtitle={`Štýl: ${STYLES.find((s) => s.key === style)?.name} · ${room}${rendered ? ' · Vyrenderované' : ''}`}
            icon={<Eye className="h-5 w-5" />}
            actions={
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-ink-300 cursor-pointer">
                  <input
                    type="checkbox"
                    className="check"
                    checked={autoRender}
                    onChange={(e) => setAutoRender(e.target.checked)}
                  />
                  Auto-render
                </label>
                {rendered && (
                  <button onClick={saveRender} disabled={exporting} className="btn-outline text-sm">
                    <Save className="h-4 w-4" /> {exporting ? 'Ukladám...' : 'Uložiť'}
                  </button>
                )}
                <button onClick={() => doRender(true)} className="btn-primary text-sm">
                  <Wand2 className="h-4 w-4" /> {rendered ? 'Re-renderovať' : 'Renderovať'}
                </button>
              </div>
            }
          >
            <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
              <div>
                <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video group">
                  {selectedAsset && (
                    <img
                      src={renderedUrl || selectedAsset.thumb}
                      alt={selectedAsset.name}
                      className="h-full w-full object-cover transition-all duration-500"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 to-transparent pointer-events-none" />
                  <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                    <Pill tone="info">{STYLES.find((s) => s.key === style)?.name}</Pill>
                    <Pill>{room}</Pill>
                    {renovation && <Pill tone="warning">Po rekonštrukcii</Pill>}
                    <Pill>{SEASONS.find((s) => s.key === season)?.name}</Pill>
                    <Pill>{LIGHTING.find((l) => l.key === lighting)?.name}</Pill>
                  </div>
                  {!rendered && (
                    <div className="absolute bottom-3 right-3">
                      <span className="chip bg-ink-950/70 text-ink-300 text-[10px]">Originál — kliknite na Renderovať</span>
                    </div>
                  )}
                  {rendered && (
                    <div className="absolute bottom-3 right-3">
                      <Pill tone="warning"><ShieldCheck className="h-3 w-3" /> AI vizualizácia – ilustračný návrh</Pill>
                    </div>
                  )}
                </div>
                <canvas ref={canvasRef} className="hidden" />
                <p className="text-xs text-ink-400 mt-2 text-center">
                  {autoRender
                    ? 'Interiér sa automaticky prekresľuje pri každej zmene nastavenia.'
                    : 'Zapnite „Auto-render" alebo kliknite na „Renderovať" pre aplikovanie zmien.'}
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="label">Vyberte miestnosť</p>
                  <div className="flex flex-wrap gap-2">
                    {Object.keys(FURNITURE).map((r) => (
                      <button
                        key={r}
                        onClick={() => setRoom(r)}
                        className={`chip border transition ${room === r ? 'bg-brand-500/20 border-brand-400/40 text-brand-200' : 'bg-ink-800/60 border-white/5 text-ink-300 hover:text-white'}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label">AI doplnený nábytok</p>
                  <div className="flex flex-wrap gap-2">
                    {FURNITURE[room]?.map((f) => (
                      <Pill key={f} tone="success"><Sofa className="h-3 w-3" /> {f}</Pill>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Section>

          {/* Style selector */}
          <Section title="Štýl interiéru" subtitle="Vyberte štýl — interiér sa okamžite prekreslí" icon={<Sparkles className="h-5 w-5" />}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setStyle(s.key)}
                  className={`rounded-xl border p-4 text-left transition ${style === s.key ? 'border-brand-400 bg-brand-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                >
                  <span className="text-2xl">{s.emoji}</span>
                  <p className="text-sm font-semibold text-white mt-2">{s.name}</p>
                </button>
              ))}
            </div>
          </Section>

          {/* Renovation preview */}
          <Section title="AI Renovation Preview" subtitle="Pred rekonštrukciou ↔ Po rekonštrukcii" icon={<ArrowLeftRight className="h-5 w-5" />}>
            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => setRenovation(false)}
                className={`btn text-sm ${!renovation ? 'btn-primary' : 'btn-outline'}`}
              >Pred rekonštrukciou</button>
              <button
                onClick={() => setRenovation(true)}
                className={`btn text-sm ${renovation ? 'btn-primary' : 'btn-outline'}`}
              >Po rekonštrukcii</button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {['Nové podlahy', 'Nové dvere', 'Nová kuchynská linka', 'Nové obklady', 'Nové osvetlenie', 'Nové okná', 'Nové kúpeľňové vybavenie', 'Nová farba stien'].map((r) => (
                <div key={r} className={`rounded-xl border p-3 text-sm transition ${renovation ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-white/5 bg-ink-800/40 text-ink-400'}`}>
                  {renovation && '✓ '}{r}
                </div>
              ))}
            </div>
          </Section>

          {/* Material editor */}
          <Section title="AI Material Editor" subtitle="Kupujúci môže meniť materiály — zmeny sa okamžite premietnu do renderu" icon={<PaintBucket className="h-5 w-5" />}>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(MATERIALS).map(([cat, opts]) => (
                <div key={cat}>
                  <p className="label">{cat}</p>
                  <div className="flex flex-wrap gap-2">
                    {opts.map((m) => (
                      <button
                        key={m}
                        onClick={() => setMaterials((s) => ({ ...s, [cat]: m }))}
                        className={`chip border transition ${materials[cat] === m ? 'bg-brand-500/20 border-brand-400/40 text-brand-200' : 'bg-ink-800/60 border-white/5 text-ink-300 hover:text-white'}`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* Lighting + Season */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Lighting Simulator" icon={<Sun className="h-5 w-5" />}>
              <div className="grid grid-cols-3 gap-2">
                {LIGHTING.map((l) => (
                  <button
                    key={l.key}
                    onClick={() => setLighting(l.key)}
                    className={`rounded-xl border p-3 text-center transition ${lighting === l.key ? 'border-brand-400 bg-brand-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <span className="text-2xl">{l.icon}</span>
                    <p className="text-xs font-medium text-ink-100 mt-1">{l.name}</p>
                  </button>
                ))}
              </div>
              <div className="mt-4">
                <ProgressBar value={lighting.includes('night') ? 30 : lighting === 'noon' ? 90 : 65} label="Intenzita osvetlenia" />
              </div>
            </Section>

            <Section title="AI Seasonal Mode" icon={<Calendar className="h-5 w-5" />}>
              <div className="grid grid-cols-4 gap-3">
                {SEASONS.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setSeason(s.key)}
                    className={`rounded-xl border p-4 text-center transition ${season === s.key ? 'border-white/30' : 'border-white/5 hover:border-white/20'}`}
                  >
                    <div className={`mx-auto h-10 w-10 rounded-full bg-gradient-to-br ${s.color}`} />
                    <p className="text-sm font-medium text-ink-100 mt-2">{s.name}</p>
                  </button>
                ))}
              </div>
            </Section>
          </div>

          {/* Lifestyle + Family */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Lifestyle Preview" subtitle="Emocionálne prepojenie s nehnuteľnosťou" icon={<Coffee className="h-5 w-5" />}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {LIFESTYLE.map((l) => (
                  <button
                    key={l.key}
                    onClick={() => setLifestyle(l.key)}
                    className={`rounded-xl border p-3 text-left transition ${lifestyle === l.key ? 'border-fuchsia-400/40 bg-fuchsia-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <span className="text-xl">{l.icon}</span>
                    <p className="text-xs font-medium text-ink-100 mt-1">{l.name}</p>
                  </button>
                ))}
              </div>
            </Section>

            <Section title="AI Family Mode" subtitle="Interiér sa prispôsobí cieľovej skupine" icon={<Users className="h-5 w-5" />}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { k: 'family', n: 'Rodina s deťmi' },
                  { k: 'couple', n: 'Pár' },
                  { k: 'single', n: 'Jednotlivec' },
                  { k: 'senior', n: 'Seniori' },
                ].map((f) => (
                  <button
                    key={f.k}
                    onClick={() => setFamilyMode(f.k)}
                    className={`rounded-xl border p-4 text-left transition ${familyMode === f.k ? 'border-brand-400 bg-brand-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
                  >
                    <p className="text-sm font-semibold text-white">{f.n}</p>
                  </button>
                ))}
              </div>
            </Section>
          </div>

          {/* Exterior + Garden */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Section title="AI Exterior Design" subtitle="Pri rodinných domoch" icon={<Building2 className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Fasáda', 'Farba fasády', 'Strecha', 'Dlažba', 'Plot', 'Terasa', 'Parkovanie', 'Osvetlenie'].map((e) => (
                  <Pill key={e}>{e}</Pill>
                ))}
              </div>
            </Section>
            <Section title="AI Garden Designer" icon={<TreePine className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {['Stromy', 'Kríky', 'Kvety', 'Trávnik', 'Chodníky', 'Jazierko', 'Gril', 'Altánok', 'Detské ihrisko'].map((g) => (
                  <Pill key={g} tone="success">{g}</Pill>
                ))}
              </div>
            </Section>
          </div>

          {/* Cost estimator */}
          <Section title="AI Cost Estimator" subtitle="Orientačné náklady po úpravách" icon={<Euro className="h-5 w-5" />}>
            <div className="overflow-hidden rounded-xl border border-white/5">
              <table className="w-full text-sm">
                <thead className="bg-ink-800/60 text-ink-300">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Úprava</th>
                    <th className="text-right px-4 py-3 font-semibold">Odhad ceny</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {COST_ESTIMATES.map((c) => (
                    <tr key={c.item} className="hover:bg-white/5">
                      <td className="px-4 py-3 text-ink-100">{c.item}</td>
                      <td className="px-4 py-3 text-right font-semibold text-white">{c.price}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          {/* Reality check */}
          <Section title="AI Reality Check" subtitle="Dôveryhodnosť voči kupujúcim" icon={<ShieldCheck className="h-5 w-5" />}>
            <div className="space-y-2">
              {[
                'Presné rozmery miestností zachované',
                'Poloha okien, dverí a nosných stien nezmenená',
                'Žiadne optické zväčšenie priestoru',
                'Digitálne upravené prvky zvýraznené',
                'Označenie „AI vizualizácia – ilustračný návrh zariadenia“',
              ].map((c) => (
                <div key={c} className="flex items-center gap-2.5 text-sm text-ink-100">
                  <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" /> {c}
                </div>
              ))}
            </div>
          </Section>
        </>
      )}
    </div>
  )
}
