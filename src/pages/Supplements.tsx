import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Card, Segmented } from '../components/ui'
import { SUPPLEMENTS } from '../data/supplements'
import { GOAL_LABELS } from '../lib/nutrition'
import { EVIDENCE_LABEL } from '../lib/labels'
import { cx } from '../lib/utils'
import { ArrowLeft, ChevronDown, Clock, Pill, AlertTriangle } from 'lucide-react'

export default function Supplements() {
  const nav = useNavigate()
  const profile = useStore((s) => s.profile)!
  const [filter, setFilter] = useState<'recommended' | 'all'>('recommended')
  const [open, setOpen] = useState<string | null>(null)

  const recommended = SUPPLEMENTS.filter((s) => s.goals.includes(profile.goal))
  const list = filter === 'recommended' ? recommended : SUPPLEMENTS
  const sorted = [...list].sort((a, b) => {
    const order = { strong: 0, moderate: 1, emerging: 2 }
    return order[a.evidence] - order[b.evidence]
  })

  return (
    <div className="animate-fade-up">
      <div className="flex items-center gap-1 pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
      </div>
      <div className="mb-4 mt-3 flex items-center gap-2">
        <Pill className="text-brand-400" />
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Supplements</h1>
      </div>

      <p className="mb-4 text-sm text-soft">
        Tailored to your goal: <span className="font-semibold text-brand-400">{GOAL_LABELS[profile.goal]}</span>. Food
        first — supplements only fill gaps.
      </p>

      <Segmented
        className="mb-4"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'recommended', label: `For You (${recommended.length})` },
          { value: 'all', label: `All (${SUPPLEMENTS.length})` },
        ]}
      />

      <div className="space-y-2.5">
        {sorted.map((s) => {
          const isOpen = open === s.id
          return (
            <Card key={s.id} className="p-0">
              <button
                onClick={() => setOpen(isOpen ? null : s.id)}
                className="flex w-full items-start justify-between gap-3 p-4 text-left"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-ink">{s.name}</span>
                    <EvidenceBadge evidence={s.evidence} />
                  </div>
                  <div className="mt-0.5 text-sm text-soft">{s.purpose}</div>
                </div>
                <ChevronDown size={18} className={cx('mt-1 shrink-0 text-faint transition', isOpen && 'rotate-180')} />
              </button>
              {isOpen && (
                <div className="space-y-2 border-t border-line px-4 py-3 text-sm">
                  <InfoRow icon={<Pill size={14} />} label="Dose" value={s.dose} />
                  <InfoRow icon={<Clock size={14} />} label="Timing" value={s.timing} />
                  <div className="rounded-xl bg-card2 p-3 text-soft">{s.notes}</div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {s.tags.map((t) => (
                      <span key={t} className="rounded-full bg-brand-500/10 px-2 py-0.5 text-xs text-brand-300">
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )
        })}
      </div>

      {/* Disclaimer */}
      <div className="mt-5 flex gap-2 rounded-2xl border border-warn/30 bg-warn/10 p-3 text-xs text-soft">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-warn" />
        <span>
          Educational information only — not medical advice. Consult a doctor before starting any supplement,
          especially if you have a health condition, are pregnant, or take medication.
        </span>
      </div>
      <div className="h-4" />
    </div>
  )
}

function EvidenceBadge({ evidence }: { evidence: 'strong' | 'moderate' | 'emerging' }) {
  const styles = {
    strong: 'bg-brand-500/15 text-brand-300',
    moderate: 'bg-info/15 text-info',
    emerging: 'bg-warn/15 text-warn',
  }
  return (
    <span className={cx('rounded-full px-2 py-0.5 text-[10px] font-semibold', styles[evidence])}>
      {EVIDENCE_LABEL[evidence]}
    </span>
  )
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-brand-400">{icon}</span>
      <div>
        <span className="font-semibold text-ink">{label}: </span>
        <span className="text-soft">{value}</span>
      </div>
    </div>
  )
}
