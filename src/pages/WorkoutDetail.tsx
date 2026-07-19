import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Card, Button, Sheet } from '../components/ui'
import { exerciseMap } from '../data/exercises'
import { MUSCLE_LABEL } from '../lib/labels'
import { displayWeight, cx } from '../lib/utils'
import { ArrowLeft, Play, Trash2, Clock, ChevronDown, Info, Pencil } from 'lucide-react'

export default function WorkoutDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const template = useStore((s) => s.templates.find((t) => t.id === id))
  const profile = useStore((s) => s.profile)!
  const startSession = useStore((s) => s.startSession)
  const deleteTemplate = useStore((s) => s.deleteTemplate)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  if (!template) {
    return (
      <div className="py-20 text-center text-soft">
        <p>Workout not found.</p>
        <Button className="mt-4" variant="secondary" onClick={() => nav('/workouts')}>
          Back to Train
        </Button>
      </div>
    )
  }

  const totalSets = template.exercises.reduce((a, e) => a + e.sets, 0)

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
        <div className="flex gap-2">
          {template.generated ? null : (
            <button
              onClick={() => nav(`/workouts/build?edit=${template.id}`)}
              className="rounded-xl bg-card2 p-2 text-soft active:scale-90"
              aria-label="Edit"
            >
              <Pencil size={18} />
            </button>
          )}
          <button
            onClick={() => setConfirmDelete(true)}
            className="rounded-xl bg-card2 p-2 text-danger active:scale-90"
            aria-label="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>

      <div className="mb-4 mt-3">
        <div className="text-xs font-semibold uppercase tracking-wide text-brand-400">
          {template.focus}
        </div>
        <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight text-ink">{template.name}</h1>
        <div className="mt-2 flex gap-3 text-sm text-soft">
          <span>{template.exercises.length} exercises</span>
          <span>·</span>
          <span>{totalSets} sets</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Clock size={14} /> ~{template.estMinutes} min
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        {template.exercises.map((pe, i) => {
          const ex = exerciseMap[pe.exerciseId]
          if (!ex) return null
          const open = expanded === pe.exerciseId + i
          return (
            <Card key={i} className="overflow-hidden p-0">
              <button
                onClick={() => setExpanded(open ? null : pe.exerciseId + i)}
                className="flex w-full items-center gap-3 p-4 text-left"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card2 font-bold text-brand-400">
                  {i + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-ink">{ex.name}</div>
                  <div className="text-xs text-soft">
                    {pe.sets} × {ex.isTimed ? `${pe.reps}s` : `${pe.reps} reps`}
                    {pe.targetWeightKg ? ` · ${displayWeight(pe.targetWeightKg, profile.units, 0)}` : ''}
                    {' · '}
                    {pe.restSec}s rest
                  </div>
                </div>
                <ChevronDown
                  size={18}
                  className={cx('shrink-0 text-faint transition', open && 'rotate-180')}
                />
              </button>
              {open && (
                <div className="border-t border-line px-4 py-3 text-sm">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {ex.primary.map((m) => (
                      <span key={m} className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-300">
                        {MUSCLE_LABEL[m]}
                      </span>
                    ))}
                    {ex.secondary.map((m) => (
                      <span key={m} className="rounded-full bg-card2 px-2 py-0.5 text-xs text-soft">
                        {MUSCLE_LABEL[m]}
                      </span>
                    ))}
                  </div>
                  <ol className="ml-4 list-decimal space-y-1 text-soft">
                    {ex.instructions.map((step, k) => (
                      <li key={k}>{step}</li>
                    ))}
                  </ol>
                  {ex.tips && (
                    <div className="mt-2 flex gap-2 rounded-xl bg-card2 p-2.5 text-xs text-soft">
                      <Info size={14} className="mt-0.5 shrink-0 text-brand-400" />
                      <span>{ex.tips}</span>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <div className="sticky bottom-24 mt-6">
        <Button
          full
          size="lg"
          onClick={() => {
            startSession(template)
            nav('/active')
          }}
        >
          <Play size={20} /> Start Workout
        </Button>
      </div>

      <div className="h-4" />

      <Sheet open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete workout?">
        <p className="text-sm text-soft">
          This removes “{template.name}” from your list. Your logged history stays intact.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" full onClick={() => setConfirmDelete(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            full
            onClick={() => {
              deleteTemplate(template.id)
              nav('/workouts')
            }}
          >
            <Trash2 size={18} /> Delete
          </Button>
        </div>
      </Sheet>
    </div>
  )
}
