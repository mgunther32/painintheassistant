import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Chip, Sheet, inputClass } from '../components/ui'
import { EXERCISES } from '../data/exercises'
import { MUSCLE_OPTIONS, MUSCLE_LABEL, EQUIPMENT_LABEL } from '../lib/labels'
import type { Exercise, MuscleGroup } from '../types'
import { cx } from '../lib/utils'
import { ArrowLeft, Search, Info } from 'lucide-react'

export default function ExerciseLibrary() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [muscle, setMuscle] = useState<MuscleGroup | 'all'>('all')
  const [detail, setDetail] = useState<Exercise | null>(null)

  const results = useMemo(() => {
    const query = q.trim().toLowerCase()
    return EXERCISES.filter((e) => {
      if (muscle !== 'all' && !e.primary.includes(muscle) && !e.secondary.includes(muscle)) return false
      if (query && !e.name.toLowerCase().includes(query)) return false
      return true
    })
  }, [q, muscle])

  return (
    <div className="animate-fade-up">
      <div className="flex items-center gap-1 pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
      </div>
      <h1 className="mb-3 mt-3 text-2xl font-extrabold tracking-tight text-ink">Exercise Library</h1>

      <div className="relative mb-3">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
        <input className={inputClass + ' pl-10'} placeholder="Search exercises…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4">
        <Chip active={muscle === 'all'} onClick={() => setMuscle('all')}>All</Chip>
        {MUSCLE_OPTIONS.map((m) => (
          <Chip key={m.value} active={muscle === m.value} onClick={() => setMuscle(m.value)}>{m.label}</Chip>
        ))}
      </div>

      <div className="mb-2 text-xs text-faint">{results.length} exercises</div>
      <div className="space-y-2">
        {results.map((e) => (
          <Card key={e.id} className="flex items-center justify-between py-3" onClick={() => setDetail(e)}>
            <div className="min-w-0">
              <div className="font-semibold text-ink">{e.name}</div>
              <div className="truncate text-xs text-soft">
                {e.primary.map((m) => MUSCLE_LABEL[m]).join(', ')}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-medium capitalize',
                e.category === 'compound' ? 'bg-brand-500/15 text-brand-300' : 'bg-card2 text-soft')}>
                {e.category}
              </span>
              <Info size={16} className="text-faint" />
            </div>
          </Card>
        ))}
      </div>

      <Sheet open={!!detail} onClose={() => setDetail(null)} title={detail?.name}>
        {detail && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {detail.primary.map((m) => (
                <span key={m} className="rounded-full bg-brand-500/15 px-2.5 py-1 text-xs font-medium text-brand-300">
                  {MUSCLE_LABEL[m]}
                </span>
              ))}
              {detail.secondary.map((m) => (
                <span key={m} className="rounded-full bg-card2 px-2.5 py-1 text-xs text-soft">
                  {MUSCLE_LABEL[m]}
                </span>
              ))}
            </div>
            <div className="flex gap-4 text-sm">
              <div>
                <div className="text-xs text-faint">Type</div>
                <div className="font-semibold capitalize text-ink">{detail.category}</div>
              </div>
              <div>
                <div className="text-xs text-faint">Level</div>
                <div className="font-semibold capitalize text-ink">{detail.difficulty}</div>
              </div>
              <div>
                <div className="text-xs text-faint">Equipment</div>
                <div className="font-semibold text-ink">{detail.equipment.map((e) => EQUIPMENT_LABEL[e]).join(', ')}</div>
              </div>
            </div>
            <div>
              <div className="mb-2 font-bold text-ink">How to do it</div>
              <ol className="ml-4 list-decimal space-y-1.5 text-sm text-soft">
                {detail.instructions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            {detail.tips && (
              <div className="flex gap-2 rounded-2xl bg-card2 p-3 text-sm text-soft">
                <Info size={16} className="mt-0.5 shrink-0 text-brand-400" />
                <span>{detail.tips}</span>
              </div>
            )}
          </div>
        )}
      </Sheet>
      <div className="h-4" />
    </div>
  )
}
