import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Button, Sheet } from '../components/ui'
import ExercisePicker from '../components/ExercisePicker'
import { exerciseMap } from '../data/exercises'
import { ACHIEVEMENTS } from '../lib/achievements'
import { MUSCLE_LABEL } from '../lib/labels'
import { fromKg, toKg, formatDuration, weightUnit, cx } from '../lib/utils'
import type { WorkoutSession } from '../types'
import { X, Plus, Check, Timer, Trash2, Flame } from 'lucide-react'

function defaultRest(exerciseId: string): number {
  const ex = exerciseMap[exerciseId]
  if (!ex) return 60
  if (ex.isTimed || ex.category === 'cardio' || ex.category === 'mobility') return 45
  return ex.category === 'compound' ? 90 : 60
}

export default function ActiveWorkout() {
  const nav = useNavigate()
  const active = useStore((s) => s.active)
  const profile = useStore((s) => s.profile)!
  const sessions = useStore((s) => s.sessions)
  const store = useStore

  const [now, setNow] = useState(Date.now())
  const [picking, setPicking] = useState(false)
  const [finishing, setFinishing] = useState(false)
  const [confirmClose, setConfirmClose] = useState(false)
  const [rpe, setRpe] = useState(7)
  const [notes, setNotes] = useState('')
  const [unlocked, setUnlocked] = useState<string[] | null>(null)
  const [finished, setFinished] = useState<WorkoutSession | null>(null)

  // rest timer
  const [restLeft, setRestLeft] = useState(0)
  const [restTotal, setRestTotal] = useState(0)
  const restRef = useRef(0)

  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now())
      if (restRef.current > 0) {
        restRef.current -= 1
        setRestLeft(restRef.current)
        if (restRef.current === 0 && 'vibrate' in navigator) navigator.vibrate?.(200)
      }
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const lastPerf = useMemo(() => {
    const map: Record<string, { reps: number; weightKg: number }[]> = {}
    for (const s of sessions) {
      for (const ex of s.exercises) {
        if (!map[ex.exerciseId]) map[ex.exerciseId] = ex.sets.map((x) => ({ reps: x.reps, weightKg: x.weightKg }))
      }
    }
    return map
  }, [sessions])

  // Show the celebration overlay after finishing (active is now null).
  if (finished) {
    return (
      <FinishCelebration
        session={finished}
        unlocked={unlocked ?? []}
        units={profile.units}
        onClose={() => nav('/')}
      />
    )
  }

  if (!active) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-4xl">💤</div>
        <p className="text-soft">No active workout.</p>
        <Button onClick={() => nav('/workouts')}>Go to Train</Button>
      </div>
    )
  }

  const elapsed = Math.floor((now - active.startedAt) / 1000)
  const completedSets = active.exercises.reduce(
    (a, ex) => a + ex.sets.filter((s) => s.done).length,
    0,
  )
  const volume = active.exercises.reduce(
    (a, ex) => a + ex.sets.reduce((s, set) => s + (set.done ? set.reps * set.weightKg : 0), 0),
    0,
  )

  const startRest = (sec: number) => {
    restRef.current = sec
    setRestLeft(sec)
    setRestTotal(sec)
  }
  const stopRest = () => {
    restRef.current = 0
    setRestLeft(0)
  }

  const onToggleDone = (exIdx: number, setIdx: number, exerciseId: string) => {
    const wasDone = active.exercises[exIdx].sets[setIdx].done
    store.getState().toggleSetDone(exIdx, setIdx)
    if (!wasDone) {
      if ('vibrate' in navigator) navigator.vibrate?.(30)
      startRest(defaultRest(exerciseId))
    }
  }

  const doFinish = () => {
    const dur = Math.floor((Date.now() - active.startedAt) / 1000)
    const snapshot = { ...active }
    const newly = store.getState().finishSession(dur, { rpe, notes: notes.trim() || undefined })
    // build a summary from the snapshot
    const exercises = snapshot.exercises
      .map((ex) => ({ ...ex, sets: ex.sets.filter((s) => s.done) }))
      .filter((ex) => ex.sets.length > 0)
    const vol = exercises.reduce(
      (a, ex) => a + ex.sets.reduce((s, set) => s + set.reps * set.weightKg, 0),
      0,
    )
    setFinished({
      id: 'tmp',
      name: snapshot.name,
      date: snapshot.startedAt,
      durationSec: dur,
      exercises,
      totalVolumeKg: Math.round(vol),
    })
    setUnlocked(newly)
    setFinishing(false)
  }

  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col bg-canvas">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 px-4 pb-3 pt-safe backdrop-blur-xl">
        <div className="flex items-center justify-between pt-3">
          <button
            onClick={() => setConfirmClose(true)}
            className="rounded-xl bg-card2 p-2 text-soft active:scale-90"
            aria-label="Close"
          >
            <X size={20} />
          </button>
          <div className="text-center">
            <div className="text-sm font-bold text-ink">{active.name}</div>
            <div className="font-mono text-xs text-brand-400">{formatDuration(elapsed)}</div>
          </div>
          <Button size="sm" onClick={() => setFinishing(true)}>
            Finish
          </Button>
        </div>
        <div className="mt-2 flex justify-around text-center text-xs">
          <div>
            <div className="font-bold text-ink">{completedSets}</div>
            <div className="text-faint">sets</div>
          </div>
          <div>
            <div className="font-bold text-ink">{fromKg(volume, profile.units, 0)}</div>
            <div className="text-faint">{weightUnit(profile.units)} volume</div>
          </div>
          <div>
            <div className="font-bold text-ink">{active.exercises.length}</div>
            <div className="text-faint">exercises</div>
          </div>
        </div>
      </header>

      {/* Exercises */}
      <div className="flex-1 space-y-4 px-4 pb-40 pt-4">
        {active.exercises.length === 0 && (
          <div className="rounded-3xl border border-dashed border-line py-12 text-center text-soft">
            <p>Empty session.</p>
            <p className="text-sm text-faint">Add an exercise to begin logging.</p>
          </div>
        )}

        {active.exercises.map((ex, exIdx) => {
          const meta = exerciseMap[ex.exerciseId]
          const timed = meta?.isTimed
          const prev = lastPerf[ex.exerciseId]
          return (
            <div key={exIdx} className="card overflow-hidden p-0">
              <div className="flex items-center justify-between border-b border-line p-4">
                <div>
                  <div className="font-bold text-ink">{meta?.name ?? 'Exercise'}</div>
                  <div className="text-xs text-soft">
                    {meta?.primary.map((m) => MUSCLE_LABEL[m]).join(', ')}
                  </div>
                </div>
                <button
                  onClick={() => store.getState().removeExerciseFromActive(exIdx)}
                  className="text-faint active:text-danger"
                  aria-label="Remove exercise"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* set header */}
              <div className="grid grid-cols-[2rem_1fr_1fr_2.75rem] items-center gap-2 px-4 pt-3 text-[11px] font-semibold uppercase tracking-wide text-faint">
                <span>Set</span>
                <span className="text-center">{weightUnit(profile.units)}</span>
                <span className="text-center">{timed ? 'Sec' : 'Reps'}</span>
                <span />
              </div>

              <div className="space-y-1.5 p-3 pt-1.5">
                {ex.sets.map((set, setIdx) => {
                  const prevSet = prev?.[setIdx]
                  return (
                    <div
                      key={setIdx}
                      className={cx(
                        'grid grid-cols-[2rem_1fr_1fr_2.75rem] items-center gap-2 rounded-xl px-1 py-1 transition',
                        set.done && 'bg-brand-500/10',
                      )}
                    >
                      <span className="text-center text-sm font-semibold text-soft">{setIdx + 1}</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={fromKg(set.weightKg, profile.units) || ''}
                        placeholder={prevSet ? String(fromKg(prevSet.weightKg, profile.units)) : '0'}
                        onChange={(e) =>
                          store.getState().updateSet(exIdx, setIdx, {
                            weightKg: toKg(parseFloat(e.target.value) || 0, profile.units),
                          })
                        }
                        className="w-full rounded-lg border border-line bg-card2 py-2 text-center text-ink focus:border-brand-500 focus:outline-none"
                      />
                      <input
                        type="number"
                        inputMode="numeric"
                        value={set.reps || ''}
                        placeholder={prevSet ? String(prevSet.reps) : '0'}
                        onChange={(e) =>
                          store.getState().updateSet(exIdx, setIdx, {
                            reps: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-lg border border-line bg-card2 py-2 text-center text-ink focus:border-brand-500 focus:outline-none"
                      />
                      <button
                        onClick={() => onToggleDone(exIdx, setIdx, ex.exerciseId)}
                        className={cx(
                          'flex h-9 w-9 items-center justify-center rounded-lg border-2 transition active:scale-90',
                          set.done
                            ? 'border-brand-500 bg-brand-500 text-white'
                            : 'border-line text-faint',
                        )}
                        aria-label="Complete set"
                      >
                        <Check size={18} />
                      </button>
                    </div>
                  )
                })}
              </div>

              <div className="flex gap-2 px-3 pb-3">
                <button
                  onClick={() => store.getState().addSet(exIdx)}
                  className="flex-1 rounded-xl bg-card2 py-2 text-sm font-semibold text-soft active:scale-95"
                >
                  + Add Set
                </button>
                {ex.sets.length > 1 && (
                  <button
                    onClick={() => store.getState().removeSet(exIdx, ex.sets.length - 1)}
                    className="rounded-xl bg-card2 px-4 py-2 text-sm font-semibold text-faint active:scale-95"
                  >
                    −
                  </button>
                )}
              </div>
            </div>
          )
        })}

        <Button variant="secondary" full onClick={() => setPicking(true)}>
          <Plus size={18} /> Add Exercise
        </Button>
      </div>

      {/* Rest timer bar */}
      {restLeft > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-lg px-4 pb-safe">
          <div className="mb-4 overflow-hidden rounded-2xl border border-brand-500/40 bg-card shadow-xl">
            <div className="h-1 bg-brand-gradient transition-all" style={{ width: `${(restLeft / restTotal) * 100}%` }} />
            <div className="flex items-center justify-between p-3">
              <div className="flex items-center gap-2">
                <Timer size={18} className="text-brand-400" />
                <span className="font-mono text-lg font-bold text-ink">{formatDuration(restLeft)}</span>
                <span className="text-xs text-soft">rest</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    restRef.current += 15
                    setRestLeft(restRef.current)
                    setRestTotal((t) => t + 15)
                  }}
                  className="rounded-xl bg-card2 px-3 py-1.5 text-sm font-semibold text-soft active:scale-95"
                >
                  +15s
                </button>
                <button
                  onClick={stopRest}
                  className="rounded-xl bg-brand-gradient px-4 py-1.5 text-sm font-semibold text-white active:scale-95"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ExercisePicker
        open={picking}
        onClose={() => setPicking(false)}
        onPick={(id) => {
          store.getState().addExerciseToActive(id)
          setPicking(false)
        }}
      />

      {/* Finish sheet */}
      <Sheet open={finishing} onClose={() => setFinishing(false)} title="Finish workout">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <Stat label="Time" value={formatDuration(elapsed)} />
            <Stat label="Sets" value={completedSets} />
            <Stat label={`Vol (${weightUnit(profile.units)})`} value={fromKg(volume, profile.units, 0)} />
          </div>
          <div>
            <div className="mb-2 text-sm font-medium text-soft">How hard was it? (RPE {rpe})</div>
            <input
              type="range"
              min={1}
              max={10}
              value={rpe}
              onChange={(e) => setRpe(+e.target.value)}
              className="w-full accent-[#10b981]"
            />
            <div className="flex justify-between text-[10px] text-faint">
              <span>Easy</span>
              <span>Max effort</span>
            </div>
          </div>
          <textarea
            className="w-full rounded-2xl border border-line bg-card2 p-3 text-ink placeholder:text-faint focus:border-brand-500 focus:outline-none"
            placeholder="Notes (optional)"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button full size="lg" onClick={doFinish} disabled={completedSets === 0}>
            <Check size={20} /> Save Workout
          </Button>
          {completedSets === 0 && (
            <p className="text-center text-xs text-faint">Complete at least one set to save.</p>
          )}
        </div>
      </Sheet>

      {/* Confirm close */}
      <Sheet open={confirmClose} onClose={() => setConfirmClose(false)} title="Leave workout?">
        <p className="text-sm text-soft">Your progress is kept if you just leave. Discard to delete it.</p>
        <div className="mt-5 flex gap-3">
          <Button
            variant="secondary"
            full
            onClick={() => {
              setConfirmClose(false)
              nav('/')
            }}
          >
            Keep & Leave
          </Button>
          <Button
            variant="danger"
            full
            onClick={() => {
              store.getState().discardSession()
              nav('/')
            }}
          >
            Discard
          </Button>
        </div>
      </Sheet>

    </div>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-card2 p-3">
      <div className="text-xl font-extrabold text-ink">{value}</div>
      <div className="text-xs text-soft">{label}</div>
    </div>
  )
}

function FinishCelebration({
  session,
  unlocked,
  units,
  onClose,
}: {
  session: WorkoutSession
  unlocked: string[]
  units: 'metric' | 'imperial'
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur">
      <div className="animate-pop w-full max-w-sm rounded-3xl border border-line bg-card p-6 text-center">
        <div className="text-6xl">🎉</div>
        <h2 className="mt-3 text-2xl font-extrabold text-ink">Workout Complete!</h2>
        <p className="text-sm text-soft">Great work — that's another one in the books.</p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat label="Time" value={formatDuration(session.durationSec)} />
          <Stat label="Sets" value={session.exercises.reduce((a, e) => a + e.sets.length, 0)} />
          <Stat label={weightUnit(units)} value={fromKg(session.totalVolumeKg, units, 0)} />
        </div>

        {unlocked.length > 0 && (
          <div className="mt-5 rounded-2xl border border-brand-500/40 bg-brand-500/10 p-3">
            <div className="mb-2 flex items-center justify-center gap-1 text-sm font-bold text-brand-300">
              <Flame size={16} /> New Achievement{unlocked.length > 1 ? 's' : ''}!
            </div>
            <div className="space-y-1">
              {unlocked.map((id) => {
                const a = ACHIEVEMENTS.find((x) => x.id === id)
                if (!a) return null
                return (
                  <div key={id} className="text-sm text-ink">
                    {a.icon} {a.name}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <Button full size="lg" className="mt-6" onClick={onClose}>
          Done
        </Button>
      </div>
    </div>
  )
}
