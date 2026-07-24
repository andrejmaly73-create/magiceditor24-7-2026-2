import { type ReactNode, useEffect, useState } from 'react'
import { Check, ChevronRight, AlertTriangle, Loader2, X } from 'lucide-react'

export function Section({
  title,
  subtitle,
  icon,
  actions,
  children,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="card p-5 animate-fadeIn">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/5 text-brand-400">
              {icon}
            </div>
          )}
          <div>
            <h3 className="section-title">{title}</h3>
            {subtitle && <p className="text-sm text-ink-300 mt-0.5">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  )
}

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
  warning,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (v: boolean) => void
  warning?: boolean
}) {
  return (
    <label className="flex items-start gap-3 py-2.5 cursor-pointer group">
      <input
        type="checkbox"
        className="check mt-0.5"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-ink-50 group-hover:text-white transition">
            {label}
          </span>
          {warning && (
            <span className="chip bg-amber-500/15 text-amber-300">
              <AlertTriangle className="h-3 w-3" /> marketing
            </span>
          )}
        </div>
        {description && <p className="text-xs text-ink-400 mt-0.5">{description}</p>}
      </div>
    </label>
  )
}

export function ScoreRing({ value, label, size = 64 }: { value: number; label?: string; size?: number }) {
  const r = (size - 8) / 2
  const c = 2 * Math.PI * r
  const offset = c - (value / 100) * c
  const color = value >= 85 ? '#34d399' : value >= 70 ? '#fbbf24' : '#f87171'
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} stroke="#1c2840" strokeWidth="4" fill="none" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth="4"
            fill="none"
            strokeDasharray={c}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        <span
          className="absolute inset-0 grid place-items-center text-sm font-bold"
          style={{ color }}
        >
          {value}
        </span>
      </div>
      {label && <span className="text-xs text-ink-300">{label}</span>}
    </div>
  )
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs mb-1">
          <span className="text-ink-300">{label}</span>
          <span className="text-ink-100 font-semibold">{value}%</span>
        </div>
      )}
      <div className="h-2 rounded-full bg-ink-700 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-700"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  )
}

export function StepFlow({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span className="chip bg-white/5 text-ink-200 border border-white/5">{s}</span>
          {i < steps.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-ink-500" />}
        </div>
      ))}
    </div>
  )
}

export function Pill({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'success' | 'warning' | 'info' }) {
  const tones = {
    default: 'bg-white/5 text-ink-200',
    success: 'bg-emerald-500/15 text-emerald-300',
    warning: 'bg-amber-500/15 text-amber-300',
    info: 'bg-brand-500/15 text-brand-300',
  }
  return <span className={`chip ${tones[tone]}`}>{children}</span>
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 animate-fadeIn">
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative card p-6 w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} max-h-[85vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">{title}</h3>
          <button onClick={onClose} className="btn-ghost !p-2 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function ProcessingOverlay({
  open,
  steps,
  current,
  title,
}: {
  open: boolean
  steps: string[]
  current: number
  title: string
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 animate-fadeIn">
      <div className="absolute inset-0 bg-ink-950/85 backdrop-blur-sm" />
      <div className="relative card p-8 w-full max-w-md text-center">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/10 animate-pulseRing">
          <Loader2 className="h-8 w-8 text-brand-400 animate-spin" />
        </div>
        <h3 className="font-display text-xl font-bold text-white mb-1">{title}</h3>
        <p className="text-sm text-ink-300 mb-6">AI spracováva vaše médiá</p>
        <div className="space-y-2 text-left">
          {steps.map((s, i) => (
            <div key={i} className="flex items-center gap-2.5 text-sm">
              {i < current ? (
                <Check className="h-4 w-4 text-emerald-400" />
              ) : i === current ? (
                <Loader2 className="h-4 w-4 text-brand-400 animate-spin" />
              ) : (
                <div className="h-4 w-4 rounded-full border border-ink-600" />
              )}
              <span className={i <= current ? 'text-ink-100' : 'text-ink-400'}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-white/5 text-ink-400">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold text-white mb-1">{title}</h3>
      <p className="text-sm text-ink-400 max-w-sm mb-5">{description}</p>
      {action}
    </div>
  )
}

export function useProcessing(steps: string[], duration = 700) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)

  const run = (onDone?: () => void) => {
    setOpen(true)
    setCurrent(0)
    let i = 0
    const tick = () => {
      i++
      setCurrent(i)
      if (i < steps.length) {
        setTimeout(tick, duration)
      } else {
        setTimeout(() => {
          setOpen(false)
          onDone?.()
        }, 400)
      }
    }
    setTimeout(tick, duration)
  }

  return { open, current, run, steps }
}
