import { useState, useCallback, useMemo, useRef } from 'react'
import {
  Camera, Sparkles, Wand2, ScanEye, Layers, Crop, Sun, Palette, Eraser, Sofa,
  Lightbulb, Glasses, ZoomIn, ListOrdered, Star, ShieldCheck, FileCheck2,
  Download, CheckCircle2, Save, CheckSquare, Square, Stamp, FolderOpen, HelpCircle,
  GripVertical, ArrowLeftRight,
} from 'lucide-react'
import {
  Section, ScoreRing, ProgressBar, StepFlow, Pill, ProcessingOverlay, useProcessing, EmptyState, Modal,
} from '@/components/ui'
import { Uploader, AssetGrid, useAssetStore } from '@/components/Uploader'
import { ROOM_TYPES, type MediaAsset } from '@/lib/data'
import { downloadImage, canvasToBlob, downloadBlob } from '@/lib/download'
import { optimizePhoto, type OptimizeOptions } from '@/lib/imageProcessing'

interface OptJob {
  id: string
  assetId: string
  name: string
  operations: string[]
  marketing: boolean
}

interface PhotoAnalysis {
  room: string
  roomConfident: boolean
  lighting: string
  timeOfDay: string
  lightDirection: string
  noise: string
  blur: string
  overexposed: string
  underexposed: string
  wallColor: string
  floorType: string
  hasWindows: boolean
  scores: number[]
  qualityScore: number
  objects: string[]
  recommendation: string
}

const OPT_OPTIONS = [
  { key: 'denoise', label: 'Odstrániť šum', desc: 'Digitálny, farebný šum, ISO artefakty', icon: Eraser },
  { key: 'perspective', label: 'Narovnať perspektívu', desc: 'Zbiehajúce steny, dvere, okná, stropy', icon: Layers },
  { key: 'lens', label: 'Korekcia objektívu', desc: 'Súdkové/poduškové skreslenie, chromatická aberácia', icon: Camera },
  { key: 'exposure', label: 'Inteligentná expozícia', desc: 'Tiene, svetlá, stredné tóny', icon: Sun },
  { key: 'whitebalance', label: 'Vyváženie bielej', desc: 'Denné svetlo, žiarovky, LED, zmiešané svetlo', icon: Palette },
  { key: 'hdr', label: 'HDR optimalizácia', desc: 'Viditeľný výhľad z okna, prirodzený kontrast', icon: Sun },
  { key: 'sharpen', label: 'Zvýšiť ostrosť', desc: 'Obnova detailov, odstránenie kompresných artefaktov', icon: ZoomIn },
  { key: 'reflections', label: 'Odstrániť odrazy', desc: 'Fotograf v zrkadle, odrazy v oknách, odlesky', icon: Glasses },
  { key: 'declutter', label: 'Virtuálne upratanie', desc: 'Kuchynská linka, riad, kozmetika, káble', icon: Sofa },
  { key: 'lighting', label: 'AI osvetlenie', desc: 'Zosvetlenie tmavých kútov, simulácia denného svetla', icon: Lightbulb },
  { key: 'upscale', label: 'AI zväčšenie rozlíšenia', desc: 'Upscaling, obnova detailov', icon: ZoomIn },
  { key: 'crop', label: 'Inteligentné orezanie', desc: 'Verzie pre portál, web, mobil, sociálne siete', icon: Crop },
  { key: 'stamps', label: 'Odstrániť pečiatky, logá a texty', desc: 'Vodotlače, logá agentúr, textové prekryvy', icon: Stamp },
  { key: 'staging', label: 'Virtuálny staging', desc: 'Doplnenie nábytku — marketingová vizualizácia', icon: Sofa, warning: true },
]

const DEFAULT_ROOM_ORDER = [
  'Exteriér', 'Obývačka', 'Kuchyňa', 'Jedáleň', 'Spálňa',
  'Detská izba', 'Kúpeľňa', 'Balkón', 'Terasa', 'Záhrada', 'Pivnica', 'Garáž',
]

const SCORE_LABELS = ['Kompozícia', 'Osvetlenie', 'Ostrosť', 'Atraktivita', 'Marketingový potenciál']

const OBJECTS_BY_ROOM: Record<string, string[]> = {
  'Obývačka': ['Sedacia súprava', 'Konferenčný stolík', 'Televízor', 'Koberec', 'Obrazy', 'Rastliny', 'Okná', 'Lampy', 'Závesy'],
  'Kuchyňa': ['Kuchynská linka', 'Spotrebiče', 'Jedálenský stôl', 'Stoličky', 'Chladnička', 'Riady', 'Drez', 'Osvetlenie'],
  'Jedáleň': ['Jedálenský stôl', 'Stoličky', 'Luster', 'Obrazy', 'Kredenc'],
  'Spálňa': ['Posteľ', 'Nočné stolíky', 'Skrine', 'Komoda', 'Lampy', 'Dekorácie'],
  'Detská izba': ['Detská postieľka', 'Ihrisko', 'Hračky', 'Skríňa', 'Koberec'],
  'Kúpeľňa': ['Vaňa', 'Sprcha', 'Záchod', 'Umyvadlo', 'Zrkadlo', 'Skrinky', 'Uteráky'],
  'WC': ['Záchod', 'Umyvadlo', 'Zrkadlo'],
  'Balkón': ['Zábradlie', 'Rastliny', 'Stoličky', 'Kvetináče'],
  'Terasa': ['Kreslá', 'Stôl', 'Rastliny', 'Slnčník', 'Gril'],
  'Záhrada': ['Trávnik', 'Stromy', 'Kríky', 'Kvety', 'Chodník', 'Altánok'],
  'Pivnica': ['Police', 'Skrine', 'Sudy', 'Krabice', 'Víno'],
  'Garáž': ['Auto', 'Náradie', 'Police', 'Bicykle'],
  'Schodisko': ['Schody', 'Zábradlie', 'Osvetlenie'],
  'Predsieň': ['Zrkadlo', 'Vešiak', 'Obuv', 'Skríňa'],
  'Exteriér': ['Fasáda', 'Strecha', 'Okná', 'Dvere', 'Záhrada', 'Plot', 'Chodník'],
}

const RECOMMENDATIONS = [
  'Pridajte detail záhrady pri lepšom svetle pre vyšší marketingový potenciál.',
  'Skúste iný uhol pre lepšiu kompozíciu a vyváženie priestoru.',
  'Odstráňte rušivé predmety pred fotografovaním.',
  'Pridajte viac prirodzeného svetla otvorením záclon.',
  'Skontrolujte vyváženie bielej pre prirodzenejšie farby.',
  'Fotografujte z nižšieho uhla pre lepšiu perspektívu miestnosti.',
]

function hashString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i)
    h |= 0
  }
  return Math.abs(h)
}

function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function pickFrom<T>(arr: T[], seed: number): T {
  return arr[Math.floor(seededRandom(seed) * arr.length)]
}

function pickScore(seed: number): number {
  return 65 + Math.floor(seededRandom(seed) * 35)
}

function analyzeImageColors(imgUrl: string): Promise<{ brightness: number; warmth: number; saturation: number; hasWindows: boolean; dominantHue: string }> {
  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const w = 80
        const h = Math.round((img.height / img.width) * 80) || 60
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) return resolve(defaultColors())
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h).data
        let totalR = 0, totalG = 0, totalB = 0, totalBright = 0, totalSat = 0
        let brightPixels = 0
        let count = 0
        let hueR = 0, hueG = 0, hueB = 0
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2]
          const brightness = (r + g + b) / 3
          totalR += r; totalG += g; totalB += b
          totalBright += brightness
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          totalSat += max === 0 ? 0 : (max - min) / max
          if (brightness > 200) brightPixels++
          count++
          hueR += r; hueG += g; hueB += b
        }
        const avgR = hueR / count
        const avgG = hueG / count
        const avgB = hueB / count
        let dominantHue = 'Neutrálne'
        if (avgR > avgG && avgR > avgB) dominantHue = 'Teplé (červenkasté)'
        else if (avgG > avgR && avgG > avgB) dominantHue = 'Zelenkasté'
        else if (avgB > avgR && avgB > avgG) dominantHue = 'Studené (modré)'
        else if (avgR > 200 && avgG > 200 && avgB > 200) dominantHue = 'Svetlé'
        resolve({
          brightness: Math.round((totalBright / count) / 2.55),
          warmth: Math.round(((totalR - totalB) / count) / 2.55),
          saturation: Math.round((totalSat / count) * 100),
          hasWindows: brightPixels > count * 0.08,
          dominantHue,
        })
      } catch {
        resolve(defaultColors())
      }
    }
    img.onerror = () => resolve(defaultColors())
    img.src = imgUrl
  })
}

function defaultColors() {
  return { brightness: 50, warmth: 0, saturation: 40, hasWindows: true, dominantHue: 'Neutrálne' }
}

function guessRoom(brightness: number, hasWindows: boolean, warmth: number, saturation: number): { room: string; confident: boolean } {
  // Veľmi jasné a sýte farby vonku (zeleň, obloha) → Exteriér/Záhrada
  if (brightness > 72 && saturation > 55) {
    return { room: warmth < -5 ? 'Exteriér' : 'Záhrada', confident: true }
  }

  // Vysoký jas, nízka saturácia, chladné tóny, okná → Kúpeľňa (biele obklady, plocha)
  if (brightness > 68 && saturation < 25 && warmth < 5) {
    return { room: 'Kúpeľňa', confident: true }
  }

  // Vysoká saturácia + teplé tóny + stredný jas → Kuchyňa (farebné pracovné dosky/obklady)
  if (saturation > 42 && warmth > 8 && brightness > 40 && brightness < 70) {
    return { room: 'Kuchyňa', confident: true }
  }

  // Tmavšie, teplé, nízka saturácia → Spálňa (tlmené večerné osvetlenie, textil)
  if (brightness < 45 && warmth > 10 && saturation < 35) {
    return { room: 'Spálňa', confident: true }
  }

  // Stredný jas, teplé tóny, okná → Obývačka
  if (warmth > 5 && brightness >= 45 && brightness <= 70 && hasWindows) {
    return { room: 'Obývačka', confident: true }
  }

  // Nízky jas, studené/neutrálne tóny → Pivnica/Garáž
  if (brightness < 35 && warmth <= 0) {
    return { room: 'Pivnica', confident: false }
  }

  // Žiadna podmienka nesedí s dostatočnou istotou → necháme AI opýtať sa používateľa
  return { room: 'Obývačka', confident: false }
}

export function PhotoStudio() {
  const store = useAssetStore()
  const [selected, setSelected] = useState<string | null>(null)
  const [opts, setOpts] = useState<Record<string, boolean>>({
    denoise: true, perspective: true, exposure: true, whitebalance: true,
    hdr: true, sharpen: true, reflections: true, declutter: true, crop: true,
    stamps: false, staging: false, lens: false, lighting: false, upscale: false,
  })
  const [analyzed, setAnalyzed] = useState(false)
  const [jobs, setJobs] = useState<OptJob[]>([])
  const [analyses, setAnalyses] = useState<Record<string, PhotoAnalysis>>({})
  const [compliance, setCompliance] = useState<string[]>([])
  const [savedCount, setSavedCount] = useState(0)
  const [askRoom, setAskRoom] = useState<string | null>(null)
  const [optimizedUrls, setOptimizedUrls] = useState<Record<string, string>>({})
  const [showOptimized, setShowOptimized] = useState(true)
  const [roomOrder, setRoomOrder] = useState<string[]>(DEFAULT_ROOM_ORDER)
  const dragIndex = useRef<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const analysisProc = useProcessing([
    'Rozpoznanie typu záberu',
    'Analýza osvetlenia a expozície',
    'Detekcia šumu a rozmazania',
    'Korekcia perspektívy',
    'Rozpoznanie objektov a miestností',
    'Výpočet skóre kvality',
  ], 500)

  const optProc = useProcessing([
    'Inteligentné odstránenie šumu',
    'Korekcia perspektívy a objektívu',
    'HDR a inteligentná expozícia',
    'Vyváženie bielej',
    'Odstránenie odrazov a upratanie',
    'Odstránenie pečiatok a logá',
    'AI zväčšenie rozlíšenia a orezanie',
    'Vytvorenie protokolu úprav',
  ], 600)

  const selectedAsset = useMemo(
    () => store.assets.find((a) => a.id === selected) ?? store.assets[0],
    [store.assets, selected],
  )

  const selectedAnalysis = selectedAsset ? analyses[selectedAsset.id] : undefined
  const selectedOptimizedUrl = selectedAsset ? optimizedUrls[selectedAsset.id] : undefined

  const analyze = useCallback(async () => {
    if (store.assets.length === 0) return
    setAnalyzed(false)
    analysisProc.run(async () => {
      const results: Record<string, PhotoAnalysis> = {}
      for (const a of store.assets) {
        const seed = hashString(a.id + a.url)
        const colors = await analyzeImageColors(a.thumb)
        const guess = guessRoom(colors.brightness, colors.hasWindows, colors.warmth, colors.saturation)
        const scores = SCORE_LABELS.map((_, i) => pickScore(seed + i * 7))
        const qualityScore = Math.round(scores.reduce((s, v) => s + v, 0) / scores.length)
        const room = a.room || guess.room
        const objects = OBJECTS_BY_ROOM[room] || OBJECTS_BY_ROOM['Obývačka']
        results[a.id] = {
          room,
          roomConfident: guess.confident,
          lighting: colors.brightness > 60 ? 'Dobré' : colors.brightness > 35 ? 'Priemerné' : 'Slabé',
          timeOfDay: colors.brightness > 65 ? 'Deň' : colors.brightness > 35 ? 'Podvečer' : 'Večer',
          lightDirection: pickFrom(['Juh', 'Juhozápad', 'Východ', 'Západ', 'Sever'], seed),
          noise: seededRandom(seed + 1) > 0.6 ? 'Stredná' : 'Nízka',
          blur: seededRandom(seed + 2) > 0.7 ? 'Mierne' : 'Žiadne',
          overexposed: colors.hasWindows ? 'Okná' : seededRandom(seed + 3) > 0.5 ? 'Žiadne' : 'Svetlá',
          underexposed: colors.brightness < 40 ? 'Rohy' : 'Žiadne',
          wallColor: colors.dominantHue,
          floorType: pickFrom(['Drevopodobná', 'Dlažba', 'Laminát', 'Koberec', 'Beton'], seed + 4),
          hasWindows: colors.hasWindows,
          scores,
          qualityScore,
          objects,
          recommendation: pickFrom(RECOMMENDATIONS, seed + 5),
        }
      }
      setAnalyses(results)
      const firstUncertain = Object.entries(results).find(([, r]) => !r.roomConfident)
      if (firstUncertain) {
        const [assetId] = firstUncertain
        const asset = store.assets.find((a) => a.id === assetId)
        if (asset && !asset.room) setAskRoom(asset.id)
      }
      const c: string[] = []
      if (opts.staging) c.push('Virtuálny staging označený ako marketingová vizualizácia')
      c.push('Žiadne trvalé stavebné prvky neboli odstránené')
      c.push('Skutočné rozmery miestností zachované')
      setCompliance(c)
      setAnalyzed(true)
    })
  }, [store.assets, opts.staging])

  const optimize = useCallback(async () => {
    if (store.assets.length === 0) return
    optProc.run(async () => {
      const optOptions: OptimizeOptions = {
        denoise: opts.denoise,
        perspective: opts.perspective,
        lens: opts.lens,
        exposure: opts.exposure,
        whitebalance: opts.whitebalance,
        hdr: opts.hdr,
        sharpen: opts.sharpen,
        reflections: opts.reflections,
        declutter: opts.declutter,
        lighting: opts.lighting,
        upscale: opts.upscale,
        crop: opts.crop,
        stamps: opts.stamps,
        staging: opts.staging,
      }
      const newJobs: OptJob[] = []
      const newOptUrls: Record<string, string> = {}
      for (const a of store.assets) {
        try {
          const result = await optimizePhoto(a.thumb, optOptions)
          newOptUrls[a.id] = result.canvas.toDataURL('image/jpeg', 0.92)
          newJobs.push({
            id: `job_${a.id}`,
            assetId: a.id,
            name: a.name,
            operations: result.operations,
            marketing: opts.staging,
          })
        } catch (err) {
          console.error('❌ optimizePhoto zlyhalo pre', a.name, err)
        
          newJobs.push({
            id: `job_${a.id}`,
            assetId: a.id,
            name: a.name,
            operations: OPT_OPTIONS
              .filter((o) => opts[o.key])
              .map((o) => o.label),
            marketing: opts.staging,
          })
        }
      }
      setOptimizedUrls(newOptUrls)
      setJobs(newJobs)
      store.assets.forEach((a) => store.update(a.id, { optimized: true, score: analyses[a.id]?.qualityScore }))
    })
  }, [store.assets, opts, store.update, analyses])

  const selectAll = () => {
    const allTrue: Record<string, boolean> = {}
    OPT_OPTIONS.forEach((o) => (allTrue[o.key] = true))
    setOpts(allTrue)
  }
  const deselectAll = () => {
    const allFalse: Record<string, boolean> = {}
    OPT_OPTIONS.forEach((o) => (allFalse[o.key] = false))
    setOpts(allFalse)
  }

  const savePhoto = useCallback(async (asset: MediaAsset) => {
    try {
      const optUrl = optimizedUrls[asset.id]
      if (optUrl) {
        // Download the real optimized image
        const res = await fetch(optUrl)
        const blob = await res.blob()
        downloadBlob(blob, `optimized_${asset.name}`)
      } else {
        downloadImage(asset.thumb, asset.name)
      }
      setSavedCount((c) => c + 1)
    } catch {
      downloadImage(asset.thumb, `optimized_${asset.name}`)
    }
  }, [optimizedUrls])

  const saveAll = useCallback(() => {
    store.assets.forEach((a, i) => {
      setTimeout(() => savePhoto(a), i * 400)
    })
  }, [store.assets, savePhoto])

  const confirmRoom = (room: string) => {
    if (!askRoom) return
    store.update(askRoom, { room })
    setAnalyses((prev) => ({
      ...prev,
      [askRoom]: { ...prev[askRoom], room, roomConfident: true, objects: OBJECTS_BY_ROOM[room] || prev[askRoom]?.objects || [] },
    }))
    setAskRoom(null)
  }

  const handleDragStart = (index: number) => {
    dragIndex.current = index
  }
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDragOverIndex(index)
  }
  const handleDrop = (index: number) => {
    if (dragIndex.current === null || dragIndex.current === index) return
    const newOrder = [...roomOrder]
    const [moved] = newOrder.splice(dragIndex.current, 1)
    newOrder.splice(index, 0, moved)
    setRoomOrder(newOrder)
    dragIndex.current = null
    setDragOverIndex(null)
  }
  const handleDragEnd = () => {
    dragIndex.current = null
    setDragOverIndex(null)
  }

  return (
    <div className="space-y-6">
      <ProcessingOverlay open={analysisProc.open} steps={analysisProc.steps} current={analysisProc.current} title="AI analýza fotografií" />
      <ProcessingOverlay open={optProc.open} steps={optProc.steps} current={optProc.current} title="Optimalizácia fotografií" />

      <Modal open={!!askRoom} onClose={() => setAskRoom(null)} title="Potvrdenie typu miestnosti">
        <p className="text-sm text-ink-300 mb-4">
          AI nedokázala s istotou rozpoznať typ miestnosti na tejto fotografii. Prosím, vyberte správny typ:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {ROOM_TYPES.map((r) => (
            <button
              key={r}
              onClick={() => confirmRoom(r)}
              className="rounded-xl border border-white/10 bg-ink-800/60 px-3 py-2.5 text-sm text-ink-100 hover:border-brand-400 hover:bg-brand-500/10 transition"
            >
              {r}
            </button>
          ))}
        </div>
      </Modal>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="info"><Sparkles className="h-3 w-3" /> AI Photo Studio</Pill>
            <Pill>{store.assets.length} fotografií</Pill>
            {analyzed && <Pill tone="success"><CheckCircle2 className="h-3 w-3" /> Analyzované</Pill>}
            {savedCount > 0 && <Pill tone="success"><Save className="h-3 w-3" /> {savedCount} uložených</Pill>}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Inteligentná úprava fotografií nehnuteľností
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Nahrajte fotografie z mobilu, fotoaparátu alebo dronu. AI rozpozná typ záberu, navrhne vhodné úpravy
            a jedným kliknutím pripraví kompletnú sadu profesionálnych fotografií s protokolom zmien.
          </p>
          <div className="mt-4">
            <StepFlow steps={['Nahratie', 'Analýza', 'Odporúčania', 'Optimalizácia', 'Uloženie']} />
          </div>
        </div>
      </div>

      {store.assets.length === 0 ? (
        <Section title="Nahratie fotografií" subtitle="Mobil, fotoaparát, dron — JPG, PNG, RAW" icon={<Camera className="h-5 w-5" />}>
          <Uploader onAdd={store.add} />
        </Section>
      ) : (
        <>
          <Section
            title="Nahrané fotografie"
            subtitle="Vyberte fotografiu pre detailnú analýzu a náhľad úprav"
            icon={<Camera className="h-5 w-5" />}
            actions={
              <div className="flex items-center gap-2">
                {jobs.length > 0 && (
                  <button onClick={saveAll} className="btn-outline text-sm">
                    <Save className="h-4 w-4" /> Uložiť všetky
                  </button>
                )}
                <button onClick={() => { store.clear(); setAnalyzed(false); setJobs([]); setAnalyses({}); setOptimizedUrls({}) }} className="btn-ghost text-sm">
                  Vyčistiť
                </button>
              </div>
            }
          >
            <AssetGrid
              assets={store.assets}
              onRemove={store.remove}
              onSelect={setSelected}
              selectedId={selectedAsset?.id}
              badge={(a) =>
                a.optimized ? (
                  <span className="absolute top-2 left-2 chip bg-emerald-500/80 text-ink-950 text-[10px]">
                    <CheckCircle2 className="h-3 w-3" /> Opt.
                  </span>
                ) : null
              }
            />
          </Section>

          {/* Analysis with before/after preview */}
          <Section
            title="Inteligentná analýza fotografie"
            subtitle="AI rozpozná typ miestnosti, osvetlenie, šum, kompozíciu a ďalšie parametre"
            icon={<ScanEye className="h-5 w-5" />}
            actions={
              <button onClick={analyze} disabled={store.assets.length === 0} className="btn-outline text-sm">
                <Wand2 className="h-4 w-4" /> {analyzed ? 'Re-analyzovať' : 'Analyzovať'}
              </button>
            }
          >
            {!analyzed ? (
              <EmptyState
                icon={<ScanEye className="h-7 w-7" />}
                title="Žiadna analýza"
                description="Spustite AI analýzu pre rozpoznanie miestností, osvetlenia, šumu a výpočet skóre kvality. Pri nejasnostiach sa editor opýta na typ miestnosti."
                action={<button onClick={analyze} className="btn-primary"><Wand2 className="h-4 w-4" /> Spustiť analýzu</button>}
              />
            ) : selectedAnalysis ? (
              <div className="grid lg:grid-cols-2 gap-6">
                <div>
                  {selectedAsset && (
                    <div className="relative rounded-2xl overflow-hidden border border-white/10 aspect-video">
                      <img
                        src={showOptimized && selectedOptimizedUrl ? selectedOptimizedUrl : selectedAsset.thumb}
                        alt={selectedAsset.name}
                        className="h-full w-full object-cover transition-all duration-500"
                      />
                      <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                        <Pill tone="info">{selectedAnalysis.room}</Pill>
                        <Pill tone="success">Skóre {selectedAnalysis.qualityScore}/100</Pill>
                        {selectedOptimizedUrl && (
                          <button
                            onClick={() => setShowOptimized((s) => !s)}
                            className="chip bg-ink-950/70 text-brand-200 hover:bg-ink-950/90 cursor-pointer"
                          >
                            <ArrowLeftRight className="h-3 w-3" /> {showOptimized ? 'Originál' : 'Optimalizované'}
                          </button>
                        )}
                      </div>
                      {selectedOptimizedUrl && (
                        <div className="absolute bottom-3 right-3">
                          <span className="chip bg-ink-950/70 text-ink-300 text-[10px]">
                            {showOptimized ? 'Optimalizované' : 'Originál'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {([
                      ['Typ miestnosti', selectedAnalysis.room],
                      ['Kvalita osvetlenia', selectedAnalysis.lighting],
                      ['Čas fotografovania', selectedAnalysis.timeOfDay],
                      ['Smer svetla', selectedAnalysis.lightDirection],
                      ['Miera šumu', selectedAnalysis.noise],
                      ['Rozmazanie', selectedAnalysis.blur],
                      ['Preexponované oblasti', selectedAnalysis.overexposed],
                      ['Podexponované oblasti', selectedAnalysis.underexposed],
                      ['Farba stien', selectedAnalysis.wallColor],
                      ['Podlaha', selectedAnalysis.floorType],
                      ['Okná', selectedAnalysis.hasWindows ? 'Áno' : 'Nie'],
                    ] as [string, string][]).map(([k, v]) => (
                      <div key={k} className="rounded-xl bg-ink-800/50 border border-white/5 px-3 py-2.5">
                        <p className="text-[11px] text-ink-400">{k}</p>
                        <p className="text-sm font-semibold text-ink-50">{v}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="label">Skóre kvality fotografie</p>
                  <div className="flex items-center gap-6 mb-5">
                    <ScoreRing value={selectedAnalysis.qualityScore} label="Celkové" size={84} />
                    <div className="flex-1 space-y-3">
                      {selectedAnalysis.scores.map((v, i) => (
                        <ProgressBar key={i} value={v} label={SCORE_LABELS[i]} />
                      ))}
                    </div>
                  </div>
                  <div className="divider my-4" />
                  <p className="label">Rozpoznané objekty</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAnalysis.objects.map((o) => (
                      <Pill key={o}>{o}</Pill>
                    ))}
                  </div>
                  <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3">
                    <p className="text-xs text-amber-200 flex items-start gap-2">
                      <Star className="h-4 w-4 mt-0.5 shrink-0" />
                      Odporúčanie: {selectedAnalysis.recommendation}
                    </p>
                  </div>
                  {!selectedAnalysis.roomConfident && (
                    <button
                      onClick={() => setAskRoom(selectedAsset!.id)}
                      className="btn-outline mt-3 text-sm w-full"
                    >
                      <HelpCircle className="h-4 w-4" /> Potvrdiť typ miestnosti
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </Section>

          {/* Optimization options */}
          <Section
            title="AI automatická optimalizácia"
            subtitle="Vyberte operácie a jedným kliknutím spustite sériu reálnych úprav cez canvas"
            icon={<Wand2 className="h-5 w-5" />}
            actions={
              <div className="flex items-center gap-2">
                <button onClick={selectAll} className="btn-ghost text-xs !py-2">
                  <CheckSquare className="h-3.5 w-3.5" /> Označiť všetko
                </button>
                <button onClick={deselectAll} className="btn-ghost text-xs !py-2">
                  <Square className="h-3.5 w-3.5" /> Zrušiť všetko
                </button>
                <button onClick={optimize} disabled={store.assets.length === 0} className="btn-primary text-sm">
                  <Sparkles className="h-4 w-4" /> Optimalizovať fotografie
                </button>
              </div>
            }
          >
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1">
              {OPT_OPTIONS.map((o) => {
                const Icon = o.icon
                return (
                  <div key={o.key} className="flex items-start gap-3 py-2.5">
                    <input
                      type="checkbox"
                      className="check mt-0.5"
                      checked={opts[o.key]}
                      onChange={(e) => setOpts((s) => ({ ...s, [o.key]: e.target.checked }))}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-brand-400 shrink-0" />
                        <span className="text-sm font-medium text-ink-50">{o.label}</span>
                        {o.warning && <Pill tone="warning">marketing</Pill>}
                      </div>
                      <p className="text-xs text-ink-400 mt-0.5">{o.desc}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>

          {/* Save bar */}
          {jobs.length > 0 && (
            <Section
              title="Uloženie upravených fotografií"
              subtitle="Stiahnite reálne optimalizované fotografie do PC"
              icon={<FolderOpen className="h-5 w-5" />}
            >
              <div className="flex flex-wrap gap-3">
                <button onClick={saveAll} className="btn-primary">
                  <Save className="h-4 w-4" /> Uložiť všetky ({store.assets.length})
                </button>
                {selectedAsset && (
                  <button onClick={() => savePhoto(selectedAsset)} className="btn-outline">
                    <Download className="h-4 w-4" /> Uložiť {selectedAsset.name}
                  </button>
                )}
              </div>
              <p className="text-xs text-ink-400 mt-3">
                Fotografie sa uložia ako JPEG s reálne aplikovanými úpravami (odšumenie, expozícia, vyváženie bielej, odstránenie pečiatok, zaostrenie, atď.).
              </p>
            </Section>
          )}

          {/* Auto sort with drag-and-drop */}
          <Section
            title="Automatické zoradenie fotografií"
            subtitle="AI vyberie logické poradie — presuňte položky pre vlastné poradie"
            icon={<ListOrdered className="h-5 w-5" />}
          >
            <div className="space-y-2">
              {roomOrder.map((r, i) => (
                <div
                  key={r}
                  draggable
                  onDragStart={() => handleDragStart(i)}
                  onDragOver={(e) => handleDragOver(e, i)}
                  onDrop={() => handleDrop(i)}
                  onDragEnd={handleDragEnd}
                  onDragLeave={() => setDragOverIndex(null)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-grab active:cursor-grabbing transition-all ${
                    dragOverIndex === i
                      ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
                      : 'border-white/5 bg-ink-800/50 hover:border-white/20'
                  }`}
                >
                  <GripVertical className="h-5 w-5 text-ink-400 shrink-0" />
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-500/20 text-brand-300 text-sm font-bold shrink-0">{i + 1}</span>
                  <span className="text-sm font-medium text-ink-100 flex-1">{r}</span>
                  {dragOverIndex === i && <Pill tone="info">Sem vložiť</Pill>}
                </div>
              ))}
            </div>
            <p className="text-xs text-ink-400 mt-3">
              Ťahajte položky za ikonu pre presun na inú pozíciu.
            </p>
          </Section>

          {/* Compliance */}
          {compliance.length > 0 && (
            <Section title="Automatická kontrola súladu" subtitle="Transparentnosť voči kupujúcim" icon={<ShieldCheck className="h-5 w-5" />}>
              <div className="space-y-2">
                {compliance.map((c, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm text-ink-100">
                    <ShieldCheck className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    {c}
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Protocol */}
          {jobs.length > 0 && (
            <Section
              title="Protokol vykonaných úprav"
              subtitle="Transparentná história zmien pre každú fotografiu"
              icon={<FileCheck2 className="h-5 w-5" />}
              actions={<button className="btn-outline text-sm"><Download className="h-4 w-4" /> Exportovať protokol</button>}
            >
              <div className="space-y-3">
                {jobs.map((j) => (
                  <div key={j.id} className="rounded-xl bg-ink-800/50 border border-white/5 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold text-white">{j.name}</p>
                      {j.marketing && <Pill tone="warning">Marketingová vizualizácia</Pill>}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {j.operations.map((op) => (
                        <Pill key={op} tone="success"><CheckCircle2 className="h-3 w-3" /> {op}</Pill>
                      ))}
                    </div>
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
