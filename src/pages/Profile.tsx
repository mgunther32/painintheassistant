import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { Card, Button, Segmented, Chip, Field, inputClass, Sheet, StatTile } from '../components/ui'
import {
  GOAL_OPTIONS,
  EXPERIENCE_OPTIONS,
  ACTIVITY_OPTIONS,
  EQUIPMENT_OPTIONS,
  MUSCLE_OPTIONS,
} from '../lib/labels'
import { calcBMR, calcTDEE, calcTargets } from '../lib/nutrition'
import { fromKg, toKg, cmToIn, inToCm, round } from '../lib/utils'
import type { Profile as ProfileT, Goal, Experience, ActivityLevel, Equipment, MuscleGroup, Units } from '../types'
import { ArrowLeft, Save, RefreshCw, Flame } from 'lucide-react'

export default function Profile() {
  const nav = useNavigate()
  const profile = useStore((s) => s.profile)!
  const updateProfile = useStore((s) => s.updateProfile)
  const regenerate = useStore((s) => s.regenerateProgram)

  const [draft, setDraft] = useState<ProfileT>(profile)
  const [saved, setSaved] = useState(false)
  const [regenSheet, setRegenSheet] = useState(false)

  const set = <K extends keyof ProfileT>(k: K, v: ProfileT[K]) =>
    setDraft((d) => ({ ...d, [k]: v }))

  const toggleEquip = (e: Equipment) =>
    set('equipment', draft.equipment.includes(e) ? draft.equipment.filter((x) => x !== e) : [...draft.equipment, e])
  const toggleFocus = (m: MuscleGroup) =>
    set('focusMuscles', draft.focusMuscles.includes(m) ? draft.focusMuscles.filter((x) => x !== m) : [...draft.focusMuscles, m])

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile)
  const trainingChanged =
    draft.goal !== profile.goal ||
    draft.daysPerWeek !== profile.daysPerWeek ||
    draft.experience !== profile.experience ||
    JSON.stringify(draft.equipment) !== JSON.stringify(profile.equipment) ||
    JSON.stringify(draft.focusMuscles) !== JSON.stringify(profile.focusMuscles)

  const save = () => {
    updateProfile(draft)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
    if (trainingChanged) setRegenSheet(true)
  }

  const bmr = calcBMR(draft)
  const tdee = calcTDEE(draft)
  const targets = calcTargets(draft)

  const heightDisplay = draft.units === 'imperial' ? round(cmToIn(draft.heightCm), 1) : round(draft.heightCm)
  const weightDisplay = fromKg(draft.weightKg, draft.units)

  return (
    <div className="animate-fade-up">
      <div className="flex items-center justify-between pt-2">
        <button onClick={() => nav(-1)} className="flex items-center gap-1 text-soft active:text-ink">
          <ArrowLeft size={20} /> Back
        </button>
        <Button size="sm" onClick={save} disabled={!dirty}>
          <Save size={16} /> {saved ? 'Saved!' : 'Save'}
        </Button>
      </div>

      <h1 className="mb-4 mt-3 text-2xl font-extrabold tracking-tight text-ink">Profile & Goals</h1>

      {/* Energy summary */}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <StatTile label="BMR" value={bmr} sub="kcal at rest" icon={<Flame size={16} />} />
        <StatTile label="TDEE" value={tdee} sub="maintenance" accent="info" />
        <StatTile label="Target" value={targets.calories} sub="daily goal" accent="warn" />
      </div>

      <Card className="mb-4 space-y-4">
        <Field label="Name">
          <input className={inputClass} value={draft.name} onChange={(e) => set('name', e.target.value)} />
        </Field>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-soft">Units</span>
          <Segmented
            value={draft.units}
            onChange={(u: Units) => set('units', u)}
            options={[
              { value: 'imperial', label: 'lb / in' },
              { value: 'metric', label: 'kg / cm' },
            ]}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <span className="mb-1.5 block text-sm font-medium text-soft">Sex</span>
            <Segmented
              value={draft.sex}
              onChange={(v) => set('sex', v)}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
            />
          </div>
          <Field label="Age">
            <input className={inputClass} type="number" inputMode="numeric" value={draft.age}
              onChange={(e) => set('age', Math.max(13, Math.min(100, +e.target.value)))} />
          </Field>
          <Field label={`Height (${draft.units === 'imperial' ? 'in' : 'cm'})`}>
            <input className={inputClass} type="number" inputMode="decimal" value={heightDisplay}
              onChange={(e) => set('heightCm', draft.units === 'imperial' ? inToCm(+e.target.value) : +e.target.value)} />
          </Field>
          <Field label={`Weight (${draft.units === 'imperial' ? 'lb' : 'kg'})`}>
            <input className={inputClass} type="number" inputMode="decimal" value={weightDisplay}
              onChange={(e) => set('weightKg', toKg(+e.target.value, draft.units))} />
          </Field>
        </div>
      </Card>

      <SectionCard title="Goal">
        <div className="grid grid-cols-2 gap-2">
          {GOAL_OPTIONS.map((g) => (
            <button
              key={g.value}
              onClick={() => set('goal', g.value as Goal)}
              className={`rounded-2xl border p-3 text-left transition active:scale-95 ${
                draft.goal === g.value ? 'border-brand-500 bg-brand-500/10' : 'border-line bg-card2'
              }`}
            >
              <div className="text-2xl">{g.emoji}</div>
              <div className="mt-1 text-sm font-bold text-ink">{g.label}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title={`Training Days: ${draft.daysPerWeek}/week`}>
        <input type="range" min={1} max={6} value={draft.daysPerWeek}
          onChange={(e) => set('daysPerWeek', +e.target.value)} className="w-full accent-[#10b981]" />
      </SectionCard>

      <SectionCard title="Experience">
        <Segmented
          value={draft.experience}
          onChange={(v: Experience) => set('experience', v)}
          options={EXPERIENCE_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        />
      </SectionCard>

      <SectionCard title="Daily Activity">
        <div className="space-y-2">
          {ACTIVITY_OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => set('activity', o.value as ActivityLevel)}
              className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left ${
                draft.activity === o.value ? 'border-brand-500 bg-brand-500/10' : 'border-line'
              }`}
            >
              <span className="text-sm font-medium text-ink">{o.label}</span>
              <span className="text-xs text-faint">{o.desc}</span>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Equipment">
        <div className="flex flex-wrap gap-2">
          {EQUIPMENT_OPTIONS.map((e) => (
            <Chip key={e.value} active={draft.equipment.includes(e.value)} onClick={() => toggleEquip(e.value)}>
              {e.emoji} {e.label}
            </Chip>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Priority Muscles">
        <div className="flex flex-wrap gap-2">
          {MUSCLE_OPTIONS.map((m) => (
            <Chip key={m.value} active={draft.focusMuscles.includes(m.value)} onClick={() => toggleFocus(m.value)}>
              {m.label}
            </Chip>
          ))}
        </div>
      </SectionCard>

      <Button full size="lg" onClick={save} disabled={!dirty} className="mt-2">
        <Save size={18} /> {saved ? 'Saved!' : 'Save Changes'}
      </Button>
      <div className="h-4" />

      <Sheet open={regenSheet} onClose={() => setRegenSheet(false)} title="Update your program?">
        <p className="text-sm text-soft">
          You changed something that affects training. Want to regenerate your program to match? Your history and
          custom workouts are kept.
        </p>
        <div className="mt-5 flex gap-3">
          <Button variant="secondary" full onClick={() => setRegenSheet(false)}>
            Keep Current
          </Button>
          <Button
            full
            onClick={() => {
              regenerate()
              setRegenSheet(false)
              nav('/workouts')
            }}
          >
            <RefreshCw size={18} /> Regenerate
          </Button>
        </div>
      </Sheet>
    </div>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-soft">{title}</h3>
      <Card>{children}</Card>
    </div>
  )
}
