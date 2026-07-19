import { useNavigate } from 'react-router-dom'
import { useStore, todayKey } from '../store/useStore'
import { PageHeader } from '../components/Layout'
import { Card, Button, ProgressRing } from '../components/ui'
import { exerciseMap } from '../data/exercises'
import { calcTargets, recommendedWaterMl } from '../lib/nutrition'
import { computeStreak, weekVolume } from '../lib/calculations'
import { displayWeight, fromKg, formatDuration, relativeDay, cx } from '../lib/utils'
import { Flame, Dumbbell, Play, ChevronRight, Droplets, Trophy, Zap } from 'lucide-react'

export default function Dashboard() {
  const nav = useNavigate()
  const profile = useStore((s) => s.profile)!
  const program = useStore((s) => s.program)
  const templates = useStore((s) => s.templates)
  const sessions = useStore((s) => s.sessions)
  const nutrition = useStore((s) => s.nutrition)
  const active = useStore((s) => s.active)

  const streak = computeStreak(sessions)
  const weekVol = weekVolume(sessions)
  const targets = calcTargets(profile)

  // Suggested workout: rotate through the program
  const programTemplates = (program?.templateIds ?? [])
    .map((id) => templates.find((t) => t.id === id))
    .filter(Boolean) as typeof templates
  const suggested =
    programTemplates.length > 0
      ? programTemplates[sessions.length % programTemplates.length]
      : templates[0]

  const today = nutrition[todayKey()]
  const consumed = (today?.entries ?? []).reduce(
    (a, e) => ({
      cal: a.cal + e.calories * e.qty,
      p: a.p + e.protein * e.qty,
    }),
    { cal: 0, p: 0 },
  )
  const waterGoal = recommendedWaterMl(profile)
  const water = today?.waterMl ?? 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="animate-fade-up">
      <PageHeader
        title={`${greeting}, ${profile.name.split(' ')[0]}`}
        subtitle="Let's forge some progress today 💪"
      />

      {/* Resume active session banner */}
      {active && (
        <Card className="mb-4 border-brand-500/40 bg-brand-500/10" onClick={() => nav('/active')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gradient">
                <Play className="text-white" size={20} />
              </div>
              <div>
                <div className="font-bold text-ink">Workout in progress</div>
                <div className="text-xs text-soft">{active.name} · tap to resume</div>
              </div>
            </div>
            <ChevronRight className="text-brand-400" />
          </div>
        </Card>
      )}

      {/* Quick stats */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <MiniStat icon={<Flame size={18} />} value={streak} label="day streak" accent="text-warn" />
        <MiniStat icon={<Dumbbell size={18} />} value={sessions.length} label="workouts" accent="text-brand-400" />
        <MiniStat
          icon={<Zap size={18} />}
          value={`${Math.round(fromKg(weekVol, profile.units, 0) / 1000)}k`}
          label={`${profile.units === 'imperial' ? 'lb' : 'kg'} / wk`}
          accent="text-info"
        />
      </div>

      {/* Today's workout */}
      <h2 className="mb-2 mt-6 text-lg font-bold tracking-tight text-ink">Today's Workout</h2>
      {suggested ? (
        <Card className="mb-4 overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-brand-400">
                {program?.split ?? 'Custom'}
              </div>
              <h3 className="mt-0.5 text-xl font-extrabold text-ink">{suggested.name}</h3>
              <div className="mt-1 text-sm text-soft">
                {suggested.exercises.length} exercises · ~{suggested.estMinutes} min
              </div>
            </div>
            <div className="text-3xl">🔥</div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {suggested.exercises.slice(0, 4).map((pe, i) => (
              <span key={i} className="rounded-full bg-card2 px-2.5 py-1 text-xs text-soft">
                {exerciseMap[pe.exerciseId]?.name ?? 'Exercise'}
              </span>
            ))}
            {suggested.exercises.length > 4 && (
              <span className="rounded-full bg-card2 px-2.5 py-1 text-xs text-faint">
                +{suggested.exercises.length - 4} more
              </span>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <Button full onClick={() => nav(`/workouts/${suggested.id}`)} variant="secondary">
              View
            </Button>
            <Button
              full
              onClick={() => {
                useStore.getState().startSession(suggested)
                nav('/active')
              }}
            >
              <Play size={18} /> Start
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="mb-4" onClick={() => nav('/workouts')}>
          <div className="text-center text-soft">No program yet — tap to set one up.</div>
        </Card>
      )}

      {/* Nutrition + water rings */}
      <h2 className="mb-2 mt-6 text-lg font-bold tracking-tight text-ink">Today's Fuel</h2>
      <Card className="mb-4" onClick={() => nav('/nutrition')}>
        <div className="flex items-center justify-around">
          <div className="text-center">
            <ProgressRing
              value={consumed.cal / targets.calories}
              size={104}
              label={<span className="text-lg">{Math.round(consumed.cal)}</span>}
              sublabel={`/ ${targets.calories} kcal`}
            />
          </div>
          <div className="space-y-3">
            <RingRow
              label="Protein"
              value={Math.round(consumed.p)}
              goal={targets.protein}
              unit="g"
              color="#34d399"
            />
            <RingRow
              label="Water"
              value={water}
              goal={waterGoal}
              unit="ml"
              color="#22d3ee"
              icon={<Droplets size={14} />}
            />
          </div>
        </div>
      </Card>

      {/* Recent activity */}
      <div className="mb-2 mt-6 flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-ink">Recent Activity</h2>
        {sessions.length > 0 && (
          <button onClick={() => nav('/progress')} className="text-sm font-semibold text-brand-400">
            See all
          </button>
        )}
      </div>
      {sessions.length === 0 ? (
        <Card>
          <div className="flex items-center gap-3 text-soft">
            <Trophy className="text-brand-400" />
            <span className="text-sm">Complete your first workout to start tracking progress.</span>
          </div>
        </Card>
      ) : (
        <div className="space-y-2">
          {sessions.slice(0, 3).map((s) => (
            <Card key={s.id} className="flex items-center justify-between py-3">
              <div>
                <div className="font-semibold text-ink">{s.name}</div>
                <div className="text-xs text-soft">
                  {relativeDay(s.date)} · {formatDuration(s.durationSec)} · {s.exercises.length} exercises
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-brand-400">
                  {displayWeight(s.totalVolumeKg, profile.units, 0)}
                </div>
                <div className="text-xs text-faint">volume</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="h-4" />
    </div>
  )
}

function MiniStat({
  icon,
  value,
  label,
  accent,
}: {
  icon: React.ReactNode
  value: React.ReactNode
  label: string
  accent: string
}) {
  return (
    <div className="card flex flex-col items-center justify-center p-3 text-center">
      <div className={cx('mb-1', accent)}>{icon}</div>
      <div className="text-xl font-extrabold text-ink">{value}</div>
      <div className="text-[10px] leading-tight text-soft">{label}</div>
    </div>
  )
}

function RingRow({
  label,
  value,
  goal,
  unit,
  color,
  icon,
}: {
  label: string
  value: number
  goal: number
  unit: string
  color: string
  icon?: React.ReactNode
}) {
  const pct = Math.min(100, Math.round((value / goal) * 100))
  return (
    <div className="w-40">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1 font-medium text-soft">
          {icon}
          {label}
        </span>
        <span className="text-faint">
          {value}/{goal}
          {unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-card2">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}
