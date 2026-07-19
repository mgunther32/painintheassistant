import { type ReactNode, type ButtonHTMLAttributes, useEffect } from 'react'
import { cx } from '../lib/utils'

// ---------------- Card ----------------
export function Card({
  children,
  className,
  onClick,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={cx(
        'card p-4 shadow-sm',
        onClick && 'cursor-pointer active:scale-[0.99] transition-transform',
        className,
      )}
    >
      {children}
    </div>
  )
}

// ---------------- Button ----------------
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline'
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md' | 'lg'
  full?: boolean
  children: ReactNode
}
export function Button({
  variant = 'primary',
  size = 'md',
  full,
  className,
  children,
  ...rest
}: BtnProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition active:scale-95 disabled:opacity-40 disabled:active:scale-100 select-none'
  const variants: Record<Variant, string> = {
    primary: 'bg-brand-gradient text-white shadow-lg shadow-brand-500/20',
    secondary: 'bg-card2 text-ink border border-line',
    ghost: 'text-soft hover:text-ink',
    danger: 'bg-danger/15 text-danger border border-danger/30',
    outline: 'border border-brand-500 text-brand-400',
  }
  const sizes = {
    sm: 'text-sm px-3 py-2',
    md: 'px-4 py-3 text-[15px]',
    lg: 'px-5 py-4 text-base',
  }
  return (
    <button
      className={cx(base, variants[variant], sizes[size], full && 'w-full', className)}
      {...rest}
    >
      {children}
    </button>
  )
}

// ---------------- Segmented control ----------------
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  className,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  className?: string
}) {
  return (
    <div className={cx('flex gap-1 rounded-2xl bg-card2 p-1', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cx(
            'flex-1 rounded-xl px-2 py-2 text-sm font-semibold transition',
            value === o.value
              ? 'bg-brand-gradient text-white shadow'
              : 'text-soft active:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ---------------- Chip (multi-select pill) ----------------
export function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean
  onClick?: () => void
  children: ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={cx(
        'rounded-full px-3.5 py-2 text-sm font-medium border transition active:scale-95',
        active
          ? 'bg-brand-500/15 border-brand-500 text-brand-300'
          : 'bg-card2 border-line text-soft',
      )}
    >
      {children}
    </button>
  )
}

// ---------------- Stat tile ----------------
export function StatTile({
  label,
  value,
  sub,
  icon,
  accent = 'brand',
}: {
  label: string
  value: ReactNode
  sub?: string
  icon?: ReactNode
  accent?: 'brand' | 'warn' | 'info' | 'violet' | 'danger'
}) {
  const accents: Record<string, string> = {
    brand: 'text-brand-400',
    warn: 'text-warn',
    info: 'text-info',
    violet: 'text-violet',
    danger: 'text-danger',
  }
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-soft">{label}</span>
        {icon && <span className={accents[accent]}>{icon}</span>}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-faint">{sub}</div>}
    </div>
  )
}

// ---------------- Progress ring ----------------
export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  label,
  sublabel,
  color = '#34d399',
  track = 'var(--c-card2)',
}: {
  value: number // 0..1
  size?: number
  stroke?: number
  label?: ReactNode
  sublabel?: ReactNode
  color?: string
  track?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, value))
  const offset = c * (1 - clamped)
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && <div className="text-xl font-bold text-ink">{label}</div>}
        {sublabel && <div className="text-[11px] text-soft">{sublabel}</div>}
      </div>
    </div>
  )
}

// ---------------- Number stepper ----------------
export function Stepper({
  value,
  onChange,
  step = 1,
  min = 0,
  suffix,
}: {
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  suffix?: string
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
        className="h-9 w-9 rounded-xl bg-card2 border border-line text-lg font-bold text-soft active:scale-90"
      >
        −
      </button>
      <div className="min-w-[3rem] text-center font-semibold text-ink">
        {value}
        {suffix ? <span className="text-xs text-faint"> {suffix}</span> : null}
      </div>
      <button
        onClick={() => onChange(+(value + step).toFixed(2))}
        className="h-9 w-9 rounded-xl bg-card2 border border-line text-lg font-bold text-soft active:scale-90"
      >
        +
      </button>
    </div>
  )
}

// ---------------- Bottom sheet / modal ----------------
export function Sheet({
  open,
  onClose,
  title,
  children,
  full,
}: {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  full?: boolean
}) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [open])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-up" onClick={onClose} />
      <div
        className={cx(
          'relative w-full max-w-lg rounded-t-3xl border-t border-line bg-card pb-safe animate-fade-up',
          full ? 'h-[92vh]' : 'max-h-[88vh]',
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-3xl bg-card px-5 pb-3 pt-3">
          <div className="mx-auto absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-line" />
          <h3 className="mt-2 text-lg font-bold text-ink">{title}</h3>
          <button onClick={onClose} className="mt-2 text-sm font-semibold text-soft active:text-ink">
            Done
          </button>
        </div>
        <div className="no-scrollbar overflow-y-auto px-5 pb-8" style={{ maxHeight: full ? '82vh' : '76vh' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

// ---------------- Empty state ----------------
export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon?: ReactNode
  title: string
  message?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line px-6 py-12 text-center">
      {icon && <div className="mb-3 text-brand-400 opacity-80">{icon}</div>}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      {message && <p className="mt-1 max-w-xs text-sm text-soft">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// ---------------- Section header ----------------
export function SectionHeader({
  title,
  action,
}: {
  title: string
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
      {action}
    </div>
  )
}

// ---------------- Labeled input ----------------
export function Field({
  label,
  children,
  hint,
}: {
  label: string
  children: ReactNode
  hint?: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-soft">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-2xl border border-line bg-card2 px-4 py-3 text-ink placeholder:text-faint focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30'
