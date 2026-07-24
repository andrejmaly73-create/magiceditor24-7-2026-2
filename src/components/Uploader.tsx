import { useRef, useState, type DragEvent } from 'react'
import { UploadCloud, ImagePlus } from 'lucide-react'
import { STOCK_IMAGES, type MediaAsset } from '@/lib/data'

let idCounter = 0
const uid = () => `m${Date.now()}_${idCounter++}`

export function useAssetStore() {
  const [assets, setAssets] = useState<MediaAsset[]>([])
  const add = (newAssets: MediaAsset[]) => setAssets((a) => [...a, ...newAssets])
  const remove = (id: string) => setAssets((a) => a.filter((x) => x.id !== id))
  const update = (id: string, patch: Partial<MediaAsset>) =>
    setAssets((a) => a.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const clear = () => setAssets([])
  return { assets, add, remove, update, clear }
}

export function Uploader({
  onAdd,
  label = 'Nahrať fotografie',
  hint = 'Ťuknite alebo pretiahnite súbory — JPG, PNG, RAW, MP4',
  multiple = true,
  sampleLabel = 'Alebo nahraj ukážkové fotografie',
}: {
  onAdd: (assets: MediaAsset[]) => void
  label?: string
  hint?: string
  multiple?: boolean
  sampleLabel?: string
}) {
  const [drag, setDrag] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const arr = Array.from(files).map((f) => ({
      id: uid(),
      name: f.name,
      type: f.type.startsWith('video') ? 'video' : 'photo',
      url: URL.createObjectURL(f),
      thumb: URL.createObjectURL(f),
      optimized: false,
    })) as MediaAsset[]
    onAdd(arr)
  }

  const loadSample = (count = 6) => {
    const shuffled = [...STOCK_IMAGES].sort(() => Math.random() - 0.5).slice(0, count)
    onAdd(
      shuffled.map((url, i) => ({
        id: uid(),
        name: `sample_${i + 1}.jpg`,
        type: 'photo' as const,
        url,
        thumb: url,
        optimized: false,
      })),
    )
  }

  return (
    <div>
      <div
        onDragOver={(e: DragEvent) => {
          e.preventDefault()
          setDrag(true)
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e: DragEvent) => {
          e.preventDefault()
          setDrag(false)
          handleFiles(e.dataTransfer.files)
        }}
        onClick={() => inputRef.current?.click()}
        className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-200 ${
          drag
            ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
            : 'border-white/10 bg-ink-850/50 hover:border-white/20 hover:bg-ink-850'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-400">
          <UploadCloud className="h-7 w-7" />
        </div>
        <p className="font-display font-bold text-white text-lg">{label}</p>
        <p className="text-sm text-ink-400 mt-1">{hint}</p>
      </div>
      <button onClick={() => loadSample()} className="btn-ghost mt-3 text-sm">
        <ImagePlus className="h-4 w-4" /> {sampleLabel}
      </button>
    </div>
  )
}

export function AssetGrid({
  assets,
  onRemove,
  onSelect,
  selectedId,
  badge,
}: {
  assets: MediaAsset[]
  onRemove?: (id: string) => void
  onSelect?: (id: string) => void
  selectedId?: string
  badge?: (a: MediaAsset) => React.ReactNode
}) {
  if (assets.length === 0) return null
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {assets.map((a) => (
        <div
          key={a.id}
          onClick={() => onSelect?.(a.id)}
          className={`group relative aspect-[4/3] overflow-hidden rounded-xl border cursor-pointer transition ${
            selectedId === a.id
              ? 'border-brand-400 ring-2 ring-brand-400/40'
              : 'border-white/10 hover:border-white/25'
          }`}
        >
          <img src={a.thumb} alt={a.name} className="h-full w-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
          {badge?.(a)}
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onRemove(a.id)
              }}
              className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-lg bg-ink-950/70 text-ink-200 opacity-0 group-hover:opacity-100 transition hover:bg-red-500/80 hover:text-white"
            >
              ×
            </button>
          )}
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between gap-1">
            <span className="text-xs text-ink-100 truncate font-medium">{a.name}</span>
            {a.room && <span className="chip bg-ink-950/70 text-ink-100 text-[10px]">{a.room}</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
