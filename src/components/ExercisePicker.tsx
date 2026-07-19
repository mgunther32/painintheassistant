import { useMemo, useState } from 'react'
import { Sheet, Chip } from './ui'
import { EXERCISES } from '../data/exercises'
import { MUSCLE_OPTIONS, MUSCLE_LABEL } from '../lib/labels'
import type { MuscleGroup } from '../types'
import { Search, Plus } from 'lucide-react'
import { inputClass } from './ui'

export default function ExercisePicker({
  open,
  onClose,
  onPick,
  excludeIds = [],
}: {
  open: boolean
  onClose: () => void
  onPick: (exerciseId: string) => void
  excludeIds?: string[]
}) {
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all')

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    return EXERCISES.filter((e) => {
      if (muscle !== 'all' && !e.primary.includes(muscle) && !e.secondary.includes(muscle))
        return false
      if (query && !e.name.toLowerCase().includes(query)) return false
      return true
    })
  }, [q, muscle])

  return (
    <Sheet open={open} onClose={onClose} title="Add Exercise" full>
      <div className="sticky top-0 -mx-5 mb-3 bg-card px-5 pb-2 pt-1">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            className={inputClass + ' pl-10'}
            placeholder="Search exercises…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
          <Chip active={muscle === 'all'} onClick={() => setMuscle('all')}>
            All
          </Chip>
          {MUSCLE_OPTIONS.map((m) => (
            <Chip key={m.value} active={muscle === m.value} onClick={() => setMuscle(m.value)}>
              {m.label}
            </Chip>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {results.map((e) => {
          const added = excludeIds.includes(e.id)
          return (
            <button
              key={e.id}
              disabled={added}
              onClick={() => onPick(e.id)}
              className="flex w-full items-center justify-between rounded-2xl border border-line bg-card2 p-3 text-left active:scale-[0.98] disabled:opacity-40"
            >
              <div className="min-w-0">
                <div className="font-semibold text-ink">{e.name}</div>
                <div className="truncate text-xs text-soft">
                  {e.primary.map((m) => MUSCLE_LABEL[m]).join(', ')} · {e.category}
                </div>
              </div>
              <span className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                <Plus size={16} />
              </span>
            </button>
          )
        })}
        {results.length === 0 && (
          <div className="py-10 text-center text-sm text-faint">No exercises match.</div>
        )}
      </div>
    </Sheet>
  )
}
