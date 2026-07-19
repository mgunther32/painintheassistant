import type { Units } from '../types'

export const uid = (): string =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

export const KG_PER_LB = 0.45359237
export const CM_PER_IN = 2.54

export const kgToLb = (kg: number) => kg / KG_PER_LB
export const lbToKg = (lb: number) => lb * KG_PER_LB
export const cmToIn = (cm: number) => cm / CM_PER_IN
export const inToCm = (inch: number) => inch * CM_PER_IN

export const round = (n: number, dp = 0) => {
  const f = 10 ** dp
  return Math.round(n * f) / f
}

// Display a weight stored in kg in the user's preferred units.
export const displayWeight = (kg: number, units: Units, dp = 1): string => {
  if (units === 'imperial') return `${round(kgToLb(kg), dp)} lb`
  return `${round(kg, dp)} kg`
}

export const weightUnit = (units: Units) => (units === 'imperial' ? 'lb' : 'kg')
export const heightUnit = (units: Units) => (units === 'imperial' ? 'in' : 'cm')
export const smallDistUnit = (units: Units) => (units === 'imperial' ? 'in' : 'cm')

export const toKg = (value: number, units: Units) =>
  units === 'imperial' ? lbToKg(value) : value
export const fromKg = (kg: number, units: Units, dp = 1) =>
  round(units === 'imperial' ? kgToLb(kg) : kg, dp)

export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n))

// ----- date helpers -----
export const startOfDay = (ts: number): number => {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export const dayKey = (ts: number = Date.now()): string => {
  const d = new Date(ts)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const formatDate = (ts: number): string =>
  new Date(ts).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })

export const formatDateFull = (ts: number): string =>
  new Date(ts).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })

export const formatTime = (ts: number): string =>
  new Date(ts).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

export const formatDuration = (sec: number): string => {
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  if (m >= 60) {
    const h = Math.floor(m / 60)
    return `${h}h ${m % 60}m`
  }
  return `${m}:${String(s).padStart(2, '0')}`
}

export const relativeDay = (ts: number): string => {
  const today = startOfDay(Date.now())
  const day = startOfDay(ts)
  const diff = Math.round((today - day) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return formatDate(ts)
}

export const cx = (...parts: (string | false | null | undefined)[]) =>
  parts.filter(Boolean).join(' ')
