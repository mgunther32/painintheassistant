import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { PageHeader } from '../components/Layout'
import { Card, Button, Segmented, Sheet, StatTile, EmptyState, inputClass, Field } from '../components/ui'
import { LineChart, BarChart } from '../components/Charts'
import { exerciseMap } from '../data/exercises'
import { computePRs, computeStreak } from '../lib/calculations'
import {
  fromKg,
  toKg,
  displayWeight,
  weightUnit,
  smallDistUnit,
  cmToIn,
  inToCm,
  formatDate,
  formatDateFull,
  formatDuration,
  round,
} from '../lib/utils'
import type { BodyMetric } from '../types'
import { Plus, Scale, Trophy, TrendingUp, Dumbbell, Calendar, Trash2 } from 'lucide-react'

type Tab = 'overview' | 'body' | 'records' | 'history'

export default function Progress() {
  const [tab, setTab] = useState<Tab>('overview')
  return (
    <div className="animate-fade-up">
      <PageHeader title="Progress" subtitle="Your trends & records" />
      <Segmented
        className="mb-5"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'overview', label: 'Overview' },
          { value: 'body', label: 'Body' },
          { value: 'records', label: 'Records' },
          { value: 'history', label: 'History' },
        ]}
      />
      {tab === 'overview' && <Overview />}
      {tab === 'body' && <Body />}
      {tab === 'records' && <Records />}
      {tab === 'history' && <History />}
      <div className="h-4" />
    </div>
  )
}

function weekLabel(ts: number) {
  return formatDate(ts)
}

function Overview() {
  const sessions = useStore((s) => s.sessions)
  const metrics = useStore((s) => s.metrics)
  const profile = useStore((s) => s.profile)!

  const weeklyVolume = useMemo(() => {
    const weeks: { label: string; value: number }[] = []
    const midnight = new Date()
    midnight.setHours(0, 0, 0, 0)
    const todayEnd = midnight.getTime() + 86400000 // include all of today
    for (let i = 7; i >= 0; i--) {
      const end = todayEnd - i * 7 * 86400000
      const start = end - 7 * 86400000
      const vol = sessions
        .filter((s) => s.date > start && s.date <= end)
        .reduce((a, s) => a + s.totalVolumeKg, 0)
      weeks.push({ label: weekLabel(end - 86400000), value: Math.round(fromKg(vol, profile.units, 0)) })
    }
    return weeks
  }, [sessions, profile.units])

  const weightSeries = useMemo(
    () =>
      metrics
        .filter((m) => m.weightKg != null)
        .slice()
        .reverse()
        .map((m) => ({ label: formatDate(m.date), value: round(fromKg(m.weightKg!, profile.units, 1)) })),
    [metrics, profile.units],
  )

  const streak = computeStreak(sessions)
  const totalVol = sessions.reduce((a, s) => a + s.totalVolumeKg, 0)
  const avgDur = sessions.length
    ? sessions.reduce((a, s) => a + s.durationSec, 0) / sessions.length
    : 0

  if (sessions.length === 0 && metrics.length === 0) {
    return (
      <EmptyState
        icon={<TrendingUp size={32} />}
        title="No data yet"
        message="Finish a workout or log your body stats to see your trends here."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <StatTile label="Total Workouts" value={sessions.length} icon={<Dumbbell size={18} />} />
        <StatTile label="Current Streak" value={`${streak} d`} icon={<TrendingUp size={18} />} accent="warn" />
        <StatTile
          label="Total Volume"
          value={displayWeight(totalVol, profile.units, 0)}
          icon={<Scale size={18} />}
          accent="info"
        />
        <StatTile label="Avg Session" value={formatDuration(avgDur)} icon={<Calendar size={18} />} accent="violet" />
      </div>

      <Card>
        <h3 className="mb-2 font-bold text-ink">Weekly Volume</h3>
        <p className="mb-2 text-xs text-soft">Total weight moved per week ({weightUnit(profile.units)})</p>
        <BarChart data={weeklyVolume} />
      </Card>

      {weightSeries.length > 0 && (
        <Card>
          <h3 className="mb-2 font-bold text-ink">Body Weight</h3>
          <LineChart data={weightSeries} unit={weightUnit(profile.units)} />
        </Card>
      )}
    </div>
  )
}

function Body() {
  const metrics = useStore((s) => s.metrics)
  const profile = useStore((s) => s.profile)!
  const addMetric = useStore((s) => s.addMetric)
  const deleteMetric = useStore((s) => s.deleteMetric)
  const [open, setOpen] = useState(false)

  const latest = metrics[0]
  const weightSeries = metrics
    .filter((m) => m.weightKg != null)
    .slice()
    .reverse()
    .map((m) => ({ label: formatDate(m.date), value: round(fromKg(m.weightKg!, profile.units, 1)) }))

  return (
    <div className="space-y-4">
      <Button full onClick={() => setOpen(true)}>
        <Plus size={18} /> Log Body Stats
      </Button>

      {metrics.length === 0 ? (
        <EmptyState icon={<Scale size={32} />} title="No measurements yet" message="Track weight and body measurements to watch them change over time." />
      ) : (
        <>
          {weightSeries.length > 1 && (
            <Card>
              <h3 className="mb-2 font-bold text-ink">Weight Trend</h3>
              <LineChart data={weightSeries} unit={weightUnit(profile.units)} />
            </Card>
          )}

          {latest && (
            <Card>
              <h3 className="mb-3 font-bold text-ink">Latest — {formatDateFull(latest.date)}</h3>
              <div className="grid grid-cols-3 gap-3 text-center">
                {latest.weightKg != null && (
                  <Measure label="Weight" value={`${fromKg(latest.weightKg, profile.units)} ${weightUnit(profile.units)}`} />
                )}
                {latest.bodyFatPct != null && <Measure label="Body Fat" value={`${latest.bodyFatPct}%`} />}
                {latest.chest != null && <Measure label="Chest" value={dist(latest.chest, profile.units)} />}
                {latest.waist != null && <Measure label="Waist" value={dist(latest.waist, profile.units)} />}
                {latest.hips != null && <Measure label="Hips" value={dist(latest.hips, profile.units)} />}
                {latest.arms != null && <Measure label="Arms" value={dist(latest.arms, profile.units)} />}
                {latest.thighs != null && <Measure label="Thighs" value={dist(latest.thighs, profile.units)} />}
              </div>
            </Card>
          )}

          <div>
            <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-soft">History</h3>
            <div className="space-y-2">
              {metrics.map((m) => (
                <Card key={m.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold text-ink">{formatDateFull(m.date)}</div>
                    <div className="text-xs text-soft">
                      {m.weightKg != null && `${fromKg(m.weightKg, profile.units)} ${weightUnit(profile.units)}`}
                      {m.bodyFatPct != null && ` · ${m.bodyFatPct}% BF`}
                    </div>
                  </div>
                  <button onClick={() => deleteMetric(m.id)} className="text-faint active:text-danger">
                    <Trash2 size={16} />
                  </button>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}

      <LogMetricSheet
        open={open}
        onClose={() => setOpen(false)}
        units={profile.units}
        onSave={(m) => {
          addMetric(m)
          setOpen(false)
        }}
      />
    </div>
  )
}

function dist(cm: number, units: 'metric' | 'imperial') {
  return units === 'imperial' ? `${round(cmToIn(cm), 1)} in` : `${round(cm, 1)} cm`
}

function Measure({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-card2 p-3">
      <div className="text-base font-bold text-ink">{value}</div>
      <div className="text-xs text-soft">{label}</div>
    </div>
  )
}

function LogMetricSheet({
  open,
  onClose,
  units,
  onSave,
}: {
  open: boolean
  onClose: () => void
  units: 'metric' | 'imperial'
  onSave: (m: Omit<BodyMetric, 'id'>) => void
}) {
  const [w, setW] = useState('')
  const [bf, setBf] = useState('')
  const [chest, setChest] = useState('')
  const [waist, setWaist] = useState('')
  const [hips, setHips] = useState('')
  const [arms, setArms] = useState('')
  const [thighs, setThighs] = useState('')

  const num = (v: string) => (v.trim() === '' ? undefined : parseFloat(v))
  const distIn = (v: string) => {
    const n = num(v)
    if (n == null) return undefined
    return units === 'imperial' ? inToCm(n) : n
  }

  const save = () => {
    onSave({
      date: Date.now(),
      weightKg: (() => {
        const n = num(w)
        return n == null ? undefined : toKg(n, units)
      })(),
      bodyFatPct: num(bf),
      chest: distIn(chest),
      waist: distIn(waist),
      hips: distIn(hips),
      arms: distIn(arms),
      thighs: distIn(thighs),
    })
    setW(''); setBf(''); setChest(''); setWaist(''); setHips(''); setArms(''); setThighs('')
  }

  const u = smallDistUnit(units)
  return (
    <Sheet open={open} onClose={onClose} title="Log Body Stats">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Weight (${weightUnit(units)})`}>
            <input className={inputClass} type="number" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} />
          </Field>
          <Field label="Body Fat %">
            <input className={inputClass} type="number" inputMode="decimal" value={bf} onChange={(e) => setBf(e.target.value)} />
          </Field>
        </div>
        <div className="text-sm font-semibold text-soft">Measurements ({u}) — optional</div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Chest"><input className={inputClass} type="number" inputMode="decimal" value={chest} onChange={(e) => setChest(e.target.value)} /></Field>
          <Field label="Waist"><input className={inputClass} type="number" inputMode="decimal" value={waist} onChange={(e) => setWaist(e.target.value)} /></Field>
          <Field label="Hips"><input className={inputClass} type="number" inputMode="decimal" value={hips} onChange={(e) => setHips(e.target.value)} /></Field>
          <Field label="Arms"><input className={inputClass} type="number" inputMode="decimal" value={arms} onChange={(e) => setArms(e.target.value)} /></Field>
          <Field label="Thighs"><input className={inputClass} type="number" inputMode="decimal" value={thighs} onChange={(e) => setThighs(e.target.value)} /></Field>
        </div>
        <Button full size="lg" onClick={save}>
          <Plus size={18} /> Save Entry
        </Button>
      </div>
    </Sheet>
  )
}

function Records() {
  const sessions = useStore((s) => s.sessions)
  const profile = useStore((s) => s.profile)!
  const prs = useMemo(() => computePRs(sessions), [sessions])
  const entries = Object.values(prs).sort((a, b) => b.estimated1RM - a.estimated1RM)

  if (entries.length === 0) {
    return <EmptyState icon={<Trophy size={32} />} title="No records yet" message="Log some weighted sets and your PRs will appear here." />
  }

  return (
    <div className="space-y-2.5">
      {entries.map((pr) => {
        const ex = exerciseMap[pr.exerciseId]
        return (
          <Card key={pr.exerciseId} className="flex items-center justify-between py-3.5">
            <div>
              <div className="font-bold text-ink">{ex?.name ?? pr.exerciseId}</div>
              <div className="text-xs text-soft">
                Best: {displayWeight(pr.bestWeightKg, profile.units, 0)} × {pr.bestReps} · {formatDate(pr.date)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-extrabold text-gradient">
                {displayWeight(pr.estimated1RM, profile.units, 0)}
              </div>
              <div className="text-[10px] text-faint">est. 1RM</div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function History() {
  const sessions = useStore((s) => s.sessions)
  const profile = useStore((s) => s.profile)!
  const [openId, setOpenId] = useState<string | null>(null)
  const open = sessions.find((s) => s.id === openId)

  if (sessions.length === 0) {
    return <EmptyState icon={<Calendar size={32} />} title="No history yet" message="Completed workouts will be listed here." />
  }

  return (
    <>
      <div className="space-y-2.5">
        {sessions.map((s) => (
          <Card key={s.id} className="flex items-center justify-between py-3.5" onClick={() => setOpenId(s.id)}>
            <div>
              <div className="font-bold text-ink">{s.name}</div>
              <div className="text-xs text-soft">
                {formatDateFull(s.date)} · {formatDuration(s.durationSec)} · {s.exercises.length} exercises
                {s.rpe ? ` · RPE ${s.rpe}` : ''}
              </div>
            </div>
            <div className="text-right">
              <div className="font-bold text-brand-400">{displayWeight(s.totalVolumeKg, profile.units, 0)}</div>
              <div className="text-[10px] text-faint">volume</div>
            </div>
          </Card>
        ))}
      </div>

      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.name}>
        {open && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <Measure label="Duration" value={formatDuration(open.durationSec)} />
              <Measure label="Volume" value={displayWeight(open.totalVolumeKg, profile.units, 0)} />
              <Measure label="Exercises" value={String(open.exercises.length)} />
            </div>
            {open.notes && <div className="rounded-2xl bg-card2 p-3 text-sm text-soft">📝 {open.notes}</div>}
            {open.exercises.map((ex, i) => (
              <div key={i} className="rounded-2xl border border-line p-3">
                <div className="mb-1 font-semibold text-ink">{exerciseMap[ex.exerciseId]?.name ?? ex.exerciseId}</div>
                <div className="flex flex-wrap gap-1.5">
                  {ex.sets.map((set, j) => (
                    <span key={j} className="rounded-lg bg-card2 px-2 py-1 text-xs text-soft">
                      {fromKg(set.weightKg, profile.units)}
                      {weightUnit(profile.units)} × {set.reps}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </>
  )
}
