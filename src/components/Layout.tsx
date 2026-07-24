import { useState } from 'react'
import { Building2, ChevronLeft, ChevronRight, Sparkles, Search, Bell, Settings } from 'lucide-react'
import { MODULES, type ModuleId } from '@/lib/data'

export function Layout({
  active,
  onChange,
  children,
}: {
  active: ModuleId
  onChange: (id: ModuleId) => void
  children: React.ReactNode
}) {
  const [collapsed, setCollapsed] = useState(false)
  const activeMod = MODULES.find((m) => m.id === active)!

  return (
    <div className="flex h-screen w-full overflow-hidden bg-ink-950 text-ink-100">
      {/* Sidebar */}
      <aside
        className={`relative flex flex-col border-r border-white/5 bg-ink-900/60 backdrop-blur-xl transition-all duration-300 ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className="flex items-center gap-3 px-4 h-16 border-b border-white/5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 text-ink-950 shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="font-display font-bold text-white text-sm leading-tight truncate">Estate AI Studio</p>
              <p className="text-[11px] text-ink-400 truncate">Profesionálny editor médií</p>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1 no-scrollbar">
          {!collapsed && (
            <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-500">
              Moduly
            </p>
          )}
          {MODULES.map((m) => {
            const Icon = m.icon
            const isActive = m.id === active
            return (
              <button
                key={m.id}
                onClick={() => onChange(m.id)}
                title={m.name}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 w-full ${
                  isActive
                    ? 'bg-white/5 text-white'
                    : 'text-ink-300 hover:bg-white/5 hover:text-ink-100'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-7 w-1 rounded-r-full bg-gradient-to-b from-brand-400 to-brand-600" />
                )}
                <span
                  className={`grid h-9 w-9 place-items-center rounded-lg shrink-0 transition ${
                    isActive
                      ? `bg-gradient-to-br ${m.accent} text-ink-950`
                      : 'bg-white/5 text-ink-300 group-hover:text-ink-100'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                </span>
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{m.name}</p>
                    <p className="text-[11px] text-ink-500 truncate">{m.description}</p>
                  </div>
                )}
              </button>
            )
          })}
        </nav>

        {!collapsed && (
          <div className="p-3">
            <div className="rounded-xl bg-gradient-to-br from-brand-500/15 to-accent-500/10 border border-brand-400/20 p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="h-4 w-4 text-brand-300" />
                <p className="text-xs font-bold text-white">AI balík Pro</p>
              </div>
              <p className="text-[11px] text-ink-300 mb-3">Neobmedzené úpravy, 4K export, priorita</p>
              <button className="btn-primary w-full !py-2 !text-xs">Aktivovať</button>
            </div>
          </div>
        )}

        <button
          onClick={() => setCollapsed((c) => !c)}
          className="absolute -right-3 top-20 grid h-6 w-6 place-items-center rounded-full bg-ink-800 border border-white/10 text-ink-300 hover:text-white hover:border-white/20 transition z-10"
        >
          {collapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-white/5 bg-ink-900/40 backdrop-blur-xl flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br ${activeMod.accent} text-ink-950 shrink-0`}>
              <activeMod.icon className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
            </div>
            <div className="min-w-0">
              <h1 className="font-display font-bold text-white text-base leading-tight truncate">
                {activeMod.name}
              </h1>
              <p className="text-xs text-ink-400 truncate">{activeMod.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 rounded-xl bg-ink-800/60 border border-white/5 px-3 py-2 w-64">
              <Search className="h-4 w-4 text-ink-400" />
              <input
                placeholder="Hľadať v médiách..."
                className="bg-transparent outline-none text-sm text-ink-100 placeholder-ink-500 flex-1"
              />
            </div>
            <button className="btn-ghost !p-2.5 rounded-xl relative">
              <Bell className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-400" />
            </button>
            <button className="btn-ghost !p-2.5 rounded-xl">
              <Settings className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
            </button>
            <div className="flex items-center gap-2 pl-2 ml-1 border-l border-white/5">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-accent-500 text-ink-950 font-bold text-sm">
                M
              </div>
              <div className="hidden lg:block">
                <p className="text-sm font-semibold text-white leading-tight">Marek Maklér</p>
                <p className="text-[11px] text-ink-400">Premium Reality s.r.o.</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-6 space-y-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
