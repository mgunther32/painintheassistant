import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { PageHeader } from '../components/Layout'
import { Card, Button, EmptyState, Sheet } from '../components/ui'
import { exerciseMap } from '../data/exercises'
import { GOAL_LABELS } from '../lib/nutrition'
import { Plus, Play, RefreshCw, Dumbbell, Library, Zap, ChevronRight } from 'lucide-react'

export default function Workouts() {
  const nav = useNavigate()
  const program = useStore((s) => s.program)
  const templates = useStore((s) => s.templates)
  const regenerate = useStore((s) => s.regenerateProgram)
  const startEmpty = useStore((s) => s.startEmptySession)
  const [confirmRegen, setConfirmRegen] = useState(false)

  const programTemplates = (program?.templateIds ?? [])
    .map((id) => templates.find((t) => t.id === id))
    .filter(Boolean) as typeof templates
  const customTemplates = templates.filter((t) => !t.generated)

  return (
    <div className="animate-fade-up">
      <PageHeader title="Train" subtitle="Your program & workouts" />

      {/* Quick actions */}
      <div className="mb-5 grid grid-cols-3 gap-3">
        <ActionTile
          icon={<Plus size={20} />}
          label="Build"
          onClick={() => nav('/workouts/build')}
        />
        <ActionTile
          icon={<Zap size={20} />}
          label="Quick Start"
          onClick={() => {
            startEmpty()
            nav('/active')
          }}
        />
        <ActionTile icon={<Library size={20} />} label="Exercises" onClick={() => nav('/exercises')} />
      </div>

      {/* Program */}
      {program && (
        <Card className="mb-5 bg-brand-gradient text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide opacity-80">
                Current Program
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold">{program.name}</h2>
              <div className="mt-1 text-sm opacity-90">
                {GOAL_LABELS[program.goal]} · {program.daysPerWeek} days/week
              </div>
            </div>
            <button
              onClick={() => setConfirmRegen(true)}
              className="rounded-xl bg-white/20 p-2 active:scale-90"
              aria-label="Regenerate program"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </Card>
      )}

      {/* Program days */}
      {programTemplates.length > 0 && (
        <>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-soft">Program Days</h3>
          <div className="mb-6 space-y-2.5">
            {programTemplates.map((t) => (
              <TemplateRow key={t.id} template={t} onOpen={() => nav(`/workouts/${t.id}`)} />
            ))}
          </div>
        </>
      )}

      {/* Custom */}
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-soft">My Workouts</h3>
      {customTemplates.length === 0 ? (
        <EmptyState
          icon={<Dumbbell size={32} />}
          title="No custom workouts yet"
          message="Build your own routine or quick-start an empty session and log as you go."
          action={
            <Button onClick={() => nav('/workouts/build')}>
              <Plus size={18} /> Build a Workout
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {customTemplates.map((t) => (
            <TemplateRow key={t.id} template={t} onOpen={() => nav(`/workouts/${t.id}`)} />
          ))}
        </div>
      )}

      <div className="h-4" />

      <Sheet open={confirmRegen} onClose={() => setConfirmRegen(false)} title="Regenerate program?">
        <p className="text-sm text-soft">
          This creates a fresh program based on your current profile (goal, equipment, days). Your
          custom workouts and history are kept.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" full onClick={() => setConfirmRegen(false)}>
            Cancel
          </Button>
          <Button
            full
            onClick={() => {
              regenerate()
              setConfirmRegen(false)
            }}
          >
            <RefreshCw size={18} /> Regenerate
          </Button>
        </div>
      </Sheet>
    </div>
  )
}

function ActionTile({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="card flex flex-col items-center gap-2 py-4 active:scale-95 transition"
    >
      <span className="text-brand-400">{icon}</span>
      <span className="text-xs font-semibold text-ink">{label}</span>
    </button>
  )
}

function TemplateRow({
  template,
  onOpen,
}: {
  template: { id: string; name: string; focus: string; estMinutes: number; exercises: { exerciseId: string }[] }
  onOpen: () => void
}) {
  const start = useStore((s) => s.startSession)
  const nav = useNavigate()
  return (
    <Card className="flex items-center justify-between py-3.5" onClick={onOpen}>
      <div className="min-w-0 flex-1">
        <div className="font-bold text-ink">{template.name}</div>
        <div className="truncate text-xs text-soft">
          {template.exercises.length} exercises · ~{template.estMinutes} min
        </div>
        <div className="mt-1 truncate text-xs text-faint">
          {template.exercises
            .slice(0, 3)
            .map((e) => exerciseMap[e.exerciseId]?.name)
            .filter(Boolean)
            .join(' · ')}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            start(template as never)
            nav('/active')
          }}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gradient active:scale-90"
          aria-label="Start workout"
        >
          <Play className="text-white" size={18} />
        </button>
        <ChevronRight className="text-faint" size={18} />
      </div>
    </Card>
  )
}
