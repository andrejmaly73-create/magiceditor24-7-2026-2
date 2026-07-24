import { useState } from 'react'
import {
  LayoutGrid, Camera, Film, Plane, Sofa, Sun, Clapperboard, Mic, Globe, Box, Image as ImageIcon,
  Smartphone, Wand2, Download, Filter, Star, Clock, CheckCircle2, Layers, Play, FileVideo, Move3d,
} from 'lucide-react'
import { Section, Pill, ProgressBar, EmptyState } from '@/components/ui'
import { Uploader, AssetGrid, useAssetStore } from '@/components/Uploader'

const MEDIA_CATEGORIES = [
  { key: 'photo', name: 'Fotografie', icon: Camera, color: 'from-brand-400 to-brand-600', count: 24 },
  { key: 'video', name: 'Video', icon: Film, color: 'from-rose-400 to-rose-600', count: 6 },
  { key: 'drone', name: 'Dron', icon: Plane, color: 'from-sky-400 to-sky-600', count: 8 },
  { key: 'staging', name: 'Virtual Staging', icon: Sofa, color: 'from-emerald-400 to-emerald-600', count: 12 },
  { key: 'interior', name: 'AI Interiér', icon: LayoutGrid, color: 'from-amber-400 to-amber-600', count: 9 },
  { key: 'hdr', name: 'HDR', icon: Sun, color: 'from-orange-400 to-orange-600', count: 18 },
  { key: 'reel', name: 'Reel Creator', icon: Clapperboard, color: 'from-fuchsia-400 to-fuchsia-600', count: 5 },
  { key: 'voice', name: 'AI Voice', icon: Mic, color: 'from-violet-400 to-violet-600', count: 3 },
  { key: '360', name: '360°', icon: Globe, color: 'from-teal-400 to-teal-600', count: 7 },
  { key: '3d', name: '3D', icon: Box, color: 'from-indigo-400 to-indigo-600', count: 4 },
  { key: 'banner', name: 'Banner', icon: ImageIcon, color: 'from-pink-400 to-pink-600', count: 6 },
  { key: 'social', name: 'Sociálne siete', icon: Smartphone, color: 'from-cyan-400 to-cyan-600', count: 15 },
]

const RECENT_PROJECTS = [
  { name: '4-izbový rodinný dom · Bratislava', type: 'Rodinný dom', assets: 42, status: 'Pripravené', progress: 100 },
  { name: 'Luxusná vila · Ivanka pri Dunaji', type: 'Vila', assets: 68, status: 'Spracováva sa', progress: 65 },
  { name: 'Moderný apartmán · Košice', type: 'Apartmán', assets: 24, status: 'Koncept', progress: 30 },
  { name: 'Pozemok · Martin', type: 'Pozemok', assets: 12, status: 'Pripravené', progress: 100 },
]

const QUICK_ACTIONS = [
  { name: 'Optimalizovať fotografie', icon: Wand2, module: 'photo' },
  { name: 'Vytvoriť video', icon: Film, module: 'video' },
  { name: 'Virtual Staging', icon: Sofa, module: 'staging' },
  { name: '3D prehliadka', icon: Box, module: 'reality3d' },
  { name: 'Letecké zábery', icon: Plane, module: 'aerial' },
  { name: 'Marketingová kampaň', icon: Clapperboard, module: 'marketing' },
]

export function MediaStudio({ onNavigate }: { onNavigate: (id: string) => void }) {
  const store = useAssetStore()
  const [filter, setFilter] = useState<string | null>(null)

  const filtered = filter ? store.assets.filter((a) => a.type === filter) : store.assets

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-ink-850 to-ink-900 p-6 sm:p-8">
        <div className="absolute -top-20 -right-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <Pill tone="info"><LayoutGrid className="h-3 w-3" /> AI Media Studio</Pill>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            Centrálny hub pre všetky médiá nehnuteľnosti
          </h2>
          <p className="text-ink-300 max-w-2xl">
            Všetky AI nástroje na jednom mieste — fotografie, video, dron, virtual staging, interiér, HDR,
            reel creator, AI voice, 360°, 3D, banner a sociálne siete.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Médiá celkom', value: '117', icon: Layers, color: 'text-brand-400' },
          { label: 'Optimalizované', value: '89', icon: CheckCircle2, color: 'text-emerald-400' },
          { label: 'Videá', value: '14', icon: FileVideo, color: 'text-rose-400' },
          { label: 'Pripravené projekty', value: '4', icon: Star, color: 'text-amber-400' },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.label} className="card p-4">
              <Icon className={`h-5 w-5 ${s.color} mb-2`} />
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-xs text-ink-400">{s.label}</p>
            </div>
          )
        })}
      </div>

      {/* Quick actions */}
      <Section title="Rýchle akcie" subtitle="Skočte priamo do modulu" icon={<Wand2 className="h-5 w-5" />}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon
            return (
              <button
                key={a.name}
                onClick={() => onNavigate(a.module)}
                className="group rounded-xl bg-ink-800/50 border border-white/5 p-4 text-center hover:border-white/20 hover:bg-white/5 transition"
              >
                <div className="mx-auto grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-indigo-400 group-hover:scale-110 transition">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-xs font-medium text-ink-100 mt-2">{a.name}</p>
              </button>
            )
          })}
        </div>
      </Section>

      {/* Media categories */}
      <Section title="Kategórie médií" subtitle="Filtrujte podľa typu" icon={<Filter className="h-5 w-5" />}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {MEDIA_CATEGORIES.map((c) => {
            const Icon = c.icon
            const isActive = filter === c.key
            return (
              <button
                key={c.key}
                onClick={() => setFilter(isActive ? null : c.key)}
                className={`group flex items-center gap-3 rounded-xl border p-4 text-left transition ${isActive ? 'border-indigo-400/50 bg-indigo-500/10' : 'border-white/5 bg-ink-800/40 hover:border-white/20'}`}
              >
                <div className={`grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br ${c.color} text-ink-950 shrink-0`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">{c.name}</p>
                  <p className="text-xs text-ink-400">{c.count} položiek</p>
                </div>
              </button>
            )
          })}
        </div>
      </Section>

      {/* Media library */}
      <Section
        title="Knižnica médií"
        subtitle={filter ? `Filtr: ${MEDIA_CATEGORIES.find((c) => c.key === filter)?.name}` : 'Všetky médiá'}
        icon={<ImageIcon className="h-5 w-5" />}
        actions={store.assets.length > 0 ? <button onClick={store.clear} className="btn-ghost text-sm">Vyčistiť</button> : undefined}
      >
        {store.assets.length === 0 ? (
          <>
            <Uploader onAdd={store.add} />
            <EmptyState
              icon={<ImageIcon className="h-7 w-7" />}
              title="Knižnica je prázdna"
              description="Nahrajte médiá alebo vyberte kategóriu pre filtrovanie existujúcich projektov."
            />
          </>
        ) : (
          <AssetGrid assets={filtered} onRemove={store.remove} badge={(a) => a.optimized ? (
            <span className="absolute top-2 left-2 chip bg-emerald-500/80 text-ink-950 text-[10px]"><CheckCircle2 className="h-3 w-3" /> Opt.</span>
          ) : null} />
        )}
      </Section>

      {/* Recent projects */}
      <Section title="Nedávne projekty" subtitle="Prehľad nehnuteľností v spracovaní" icon={<Clock className="h-5 w-5" />}>
        <div className="space-y-3">
          {RECENT_PROJECTS.map((p) => (
            <div key={p.name} className="flex items-center gap-4 rounded-xl bg-ink-800/50 border border-white/5 p-4">
              <div className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-indigo-400 shrink-0">
                <LayoutGrid className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{p.name}</p>
                <div className="flex items-center gap-3 mt-1">
                  <Pill>{p.type}</Pill>
                  <span className="text-xs text-ink-400">{p.assets} médií</span>
                </div>
              </div>
              <div className="hidden sm:block w-40">
                <ProgressBar value={p.progress} />
              </div>
              <Pill tone={p.status === 'Pripravené' ? 'success' : p.status === 'Spracováva sa' ? 'warning' : 'default'}>
                {p.status}
              </Pill>
              <button className="btn-ghost !p-2 rounded-lg"><Play className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </Section>

      {/* Tool overview */}
      <Section title="Prehľad nástrojov" subtitle="Všetky AI nástroje v systéme" icon={<Move3d className="h-5 w-5" />}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { name: 'AI Photo Studio', desc: 'Odšumovanie, HDR, perspektíva, upratanie', icon: Camera, module: 'photo' },
            { name: 'AI Home Design Studio', desc: 'Virtual staging, materiály, osvetlenie', icon: Sofa, module: 'staging' },
            { name: 'AI Video Studio', desc: 'Scenár, pohyb kamery, hlas, hudba', icon: Film, module: 'video' },
            { name: 'AI Motion Studio', desc: 'Cinematic motion, depth mapping, reels', icon: Move3d, module: 'motion' },
            { name: 'AI Aerial Studio', desc: 'Stabilizácia, hranice pozemku, story flight', icon: Plane, module: 'aerial' },
            { name: 'AI 3D Reality Studio', desc: '3D model, VR, AR, virtuálna prehliadka', icon: Box, module: 'reality3d' },
            { name: 'AI Marketing Scenario', desc: 'Kompletná kampaň jedným kliknutím', icon: Clapperboard, module: 'marketing' },
            { name: 'AI Smart Inspection', desc: 'Obhliadky, cleaning, CRM záznam', icon: Camera, module: 'inspection' },
          ].map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.name}
                onClick={() => onNavigate(t.module)}
                className="group flex items-start gap-3 rounded-xl bg-ink-800/50 border border-white/5 p-4 text-left hover:border-white/20 hover:bg-white/5 transition"
              >
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-white/5 text-indigo-400 group-hover:scale-110 transition shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-ink-400 mt-0.5">{t.desc}</p>
                </div>
              </button>
            )
          })}
        </div>
      </Section>
    </div>
  )
}
