import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Card, Button, Stepper, EmptyState, inputClass } from '../components/ui'
import ExercisePicker from '../components/ExercisePicker'
import { exerciseMap } from '../data/exercises'
import type { PlannedExercise, WorkoutTemplate } from '../types'
import { uid } from '../lib/utils'
import { ArrowLeft, Plus, GripVertical, X, Dumbbell } from 'lucide-react'

export default function WorkoutBuilder() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const editId = params.get('edit')
  const existing = useStore((s) => (editId ? s.templates.find((t) => t.id === editId) : undefined))
  const addTemplate = useStore((s) => s.addTemplate)
  const updateTemplate = useStore((s) => s.updateTemplate)

  const [name, setName] = useState(existing?.name ?? '')
  const [exercises, setExercises] = useState<PlannedExercise[]>(existing?.exercises ?? [])
  const [picking, setPicking] = useState(false)

  const addExercise = (exerciseId: string) => {
    const ex = exerciseMap[exerciseId]
    setExercises((prev) => [
      ...prev,
      {
        exerciseId,
        sets: 3,
        reps: ex?.isTimed ? 40 : 10,
        restSec: ex?.category === 'compound' ? 90 : 60,
      },
    ])
    setPicking(false)
  }

  const update = (i: number, patch: Partial<PlannedExercise>) =>
    setExercises((prev) => prev.map((e, idx) => (idx === i ? { ...e, ...patch } : e)))
  const remove = (i: number) => setExercises((prev) => prev.filter((_, idx) => idx !== i))
  const move = (i: number, dir: -1 | 1) => {
    setExercises((prev) => {
      const j = i + dir
      if (j < 0 || j >= prev.length) return prev
      const copy = [...prev]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })
  }

  const save = () => {
    const estMinutes = Math.round(
      exercises.reduce((m, pe) => m + (pe.sets * (pe.restSec + 40)) / 60, 0),
    )
    const tpl: WorkoutTemplate = {
      id: existing?.id ?? uid(),
      name: name.trim() || 'My Workout',
      focus: existing?.focus ?? 'Custom',
      estMinutes,
      exercises,
      createdAt: existing?.createdAt ?? Date.now(),
      generated: false,
    }
    if (existing) updateTemplate(tpl)
    else addTemplate(tpl)
    nav(`/workouts/${tpl.id}`)
  }

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
        <Button size="sm" onClick={save} disabled={exercises.length === 0}>
          Save
        </Button>
      </div>

      <h1 className="mb-4 mt-3 text-2xl font-extrabold tracking-tight text-ink">
        {existing ? 'Edit Workout' : 'Build Workout'}
      </h1>

      <input
        className={inputClass + ' mb-4 text-lg font-semibold'}
        placeholder="Workout name (e.g. Push Day)"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />

      {exercises.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={32} />}
          title="Add your first exercise"
          message="Pick from the library and set your sets, reps, and rest."
          action={
            <Button onClick={() => setPicking(true)}>
              <Plus size={18} /> Add Exercise
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {exercises.map((pe, i) => {
            const ex = exerciseMap[pe.exerciseId]
            return (
              <Card key={i} className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col">
                      <button onClick={() => move(i, -1)} className="text-faint active:text-ink" aria-label="Move up">
                        <GripVertical size={16} />
                      </button>
                    </div>
                    <div className="font-semibold text-ink">{ex?.name ?? 'Exercise'}</div>
                  </div>
                  <button onClick={() => remove(i)} className="text-faint active:text-danger" aria-label="Remove">
                    <X size={18} />
                  </button>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <BuilderStat label="Sets">
                    <Stepper value={pe.sets} onChange={(v) => update(i, { sets: Math.max(1, v) })} min={1} />
                  </BuilderStat>
                  <BuilderStat label={ex?.isTimed ? 'Seconds' : 'Reps'}>
                    <Stepper value={pe.reps} onChange={(v) => update(i, { reps: Math.max(1, v) })} min={1} />
                  </BuilderStat>
                  <BuilderStat label="Rest (s)">
                    <Stepper
                      value={pe.restSec}
                      step={15}
                      onChange={(v) => update(i, { restSec: Math.max(0, v) })}
                    />
                  </BuilderStat>
                </div>
              </Card>
            )
          })}
          <Button variant="secondary" full onClick={() => setPicking(true)}>
            <Plus size={18} /> Add Exercise
          </Button>
        </div>
      )}

      <div className="h-6" />

      <ExercisePicker
        open={picking}
        onClose={() => setPicking(false)}
        onPick={addExercise}
        excludeIds={exercises.map((e) => e.exerciseId)}
      />
    </div>
  )
}

function BuilderStat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-faint">{label}</div>
      <div className="flex justify-center">{children}</div>
    </div>
  )
}
