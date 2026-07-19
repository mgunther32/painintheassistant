import { useState } from 'react'
import type { Profile, Sex, Units, Goal, Experience, ActivityLevel, Equipment, MuscleGroup } from '../types'
import { useStore } from '../store/useStore'
import { Button, Chip, Segmented, Field, inputClass } from '../components/ui'
import {
  EQUIPMENT_OPTIONS,
  MUSCLE_OPTIONS,
  EXPERIENCE_OPTIONS,
  ACTIVITY_OPTIONS,
  GOAL_OPTIONS,
} from '../lib/labels'
import { calcTargets } from '../lib/nutrition'
import { cmToIn, inToCm, kgToLb, lbToKg, round } from '../lib/utils'
import { ChevronRight, ChevronLeft, Check } from 'lucide-react'

const STEPS = ['Welcome', 'About You', 'Your Goal', 'Experience', 'Training Setup', 'All Set']

export default function Onboarding() {
  const completeOnboarding = useStore((s) => s.completeOnboarding)
  const [step, setStep] = useState(0)

  const [name, setName] = useState('')
  const [sex, setSex] = useState<Sex>('male')
  const [units, setUnits] = useState<Units>('imperial')
  const [age, setAge] = useState(28)
  const [heightCm, setHeightCm] = useState(178)
  const [weightKg, setWeightKg] = useState(80)
  const [goal, setGoal] = useState<Goal>('gain')
  const [experience, setExperience] = useState<Experience>('beginner')
  const [activity, setActivity] = useState<ActivityLevel>('moderate')
  const [daysPerWeek, setDaysPerWeek] = useState(4)
  const [equipment, setEquipment] = useState<Equipment[]>(['bodyweight', 'dumbbells'])
  const [focusMuscles, setFocusMuscles] = useState<MuscleGroup[]>([])

  const toggleEquip = (e: Equipment) =>
    setEquipment((prev) => (prev.includes(e) ? prev.filter((x) => x !== e) : [...prev, e]))
  const toggleFocus = (m: MuscleGroup) =>
    setFocusMuscles((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1))
  const back = () => setStep((s) => Math.max(0, s - 1))

  const finish = () => {
    const profile: Profile = {
      name: name.trim() || 'Athlete',
      sex,
      age,
      heightCm,
      weightKg,
      goal,
      experience,
      activity,
      daysPerWeek,
      equipment: equipment.length ? equipment : ['bodyweight'],
      focusMuscles,
      units,
      createdAt: Date.now(),
    }
    completeOnboarding(profile)
  }

  const previewProfile: Profile = {
    name, sex, age, heightCm, weightKg, goal, experience, activity,
    daysPerWeek, equipment, focusMuscles, units, createdAt: Date.now(),
  }

  return (
    <div className="mx-auto flex min-h-full max-w-lg flex-col px-5 pt-safe">
      {/* progress */}
      <div className="flex items-center gap-1.5 pt-6">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full transition ${
              i <= step ? 'bg-brand-gradient' : 'bg-card2'
            }`}
          />
        ))}
      </div>

      <div className="flex-1 py-6 animate-fade-up" key={step}>
        {step === 0 && (
          <div className="flex flex-col">
            <div className="mb-6 mt-6 text-center">
              <div className="text-6xl">🏋️</div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
                Welcome to <span className="text-gradient">FitForge</span>
              </h1>
              <p className="mt-2 text-soft">
                Your personal trainer for workouts, nutrition, and progress — all in your pocket.
              </p>
            </div>
            <Field label="What should we call you?">
              <input
                className={inputClass}
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
            </Field>
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-medium text-soft">Preferred units</span>
              <Segmented
                value={units}
                onChange={setUnits}
                options={[
                  { value: 'imperial', label: 'lb / in' },
                  { value: 'metric', label: 'kg / cm' },
                ]}
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <StepTitle title="About you" subtitle="This personalizes your calorie & macro targets." />
            <div className="space-y-5">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-soft">Sex</span>
                <Segmented
                  value={sex}
                  onChange={setSex}
                  options={[
                    { value: 'male', label: 'Male' },
                    { value: 'female', label: 'Female' },
                  ]}
                />
              </div>
              <Field label="Age">
                <input
                  type="number"
                  className={inputClass}
                  value={age}
                  onChange={(e) => setAge(Math.max(13, Math.min(100, +e.target.value)))}
                />
              </Field>
              <HeightInput units={units} heightCm={heightCm} onChange={setHeightCm} />
              <WeightInput units={units} weightKg={weightKg} onChange={setWeightKg} label="Weight" />
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <StepTitle title="What's your goal?" subtitle="We'll shape your program & nutrition around it." />
            <div className="grid grid-cols-2 gap-3">
              {GOAL_OPTIONS.map((g) => (
                <button
                  key={g.value}
                  onClick={() => setGoal(g.value)}
                  className={`rounded-2xl border p-4 text-left transition active:scale-95 ${
                    goal === g.value
                      ? 'border-brand-500 bg-brand-500/10'
                      : 'border-line bg-card'
                  }`}
                >
                  <div className="text-3xl">{g.emoji}</div>
                  <div className="mt-2 font-bold text-ink">{g.label}</div>
                  <div className="text-xs text-soft">{g.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <StepTitle title="Experience & activity" subtitle="Sets your training volume and calorie needs." />
            <span className="mb-2 block text-sm font-medium text-soft">Training experience</span>
            <div className="space-y-2">
              {EXPERIENCE_OPTIONS.map((o) => (
                <SelectRow
                  key={o.value}
                  active={experience === o.value}
                  onClick={() => setExperience(o.value)}
                  title={o.label}
                  desc={o.desc}
                />
              ))}
            </div>
            <span className="mb-2 mt-5 block text-sm font-medium text-soft">Daily activity (outside training)</span>
            <div className="space-y-2">
              {ACTIVITY_OPTIONS.map((o) => (
                <SelectRow
                  key={o.value}
                  active={activity === o.value}
                  onClick={() => setActivity(o.value)}
                  title={o.label}
                  desc={o.desc}
                />
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            <StepTitle title="Training setup" subtitle="How and where you'll train." />
            <Field label={`Days per week: ${daysPerWeek}`}>
              <input
                type="range"
                min={1}
                max={6}
                value={daysPerWeek}
                onChange={(e) => setDaysPerWeek(+e.target.value)}
                className="w-full accent-[#10b981]"
              />
            </Field>
            <div className="mt-4">
              <span className="mb-2 block text-sm font-medium text-soft">Available equipment</span>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((e) => (
                  <Chip key={e.value} active={equipment.includes(e.value)} onClick={() => toggleEquip(e.value)}>
                    {e.emoji} {e.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <span className="mb-1 block text-sm font-medium text-soft">Priority muscles (optional)</span>
              <p className="mb-2 text-xs text-faint">We'll add extra volume for these.</p>
              <div className="flex flex-wrap gap-2">
                {MUSCLE_OPTIONS.map((m) => (
                  <Chip key={m.value} active={focusMuscles.includes(m.value)} onClick={() => toggleFocus(m.value)}>
                    {m.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 5 && <Summary profile={previewProfile} units={units} />}
      </div>

      {/* nav buttons */}
      <div className="sticky bottom-0 flex gap-3 bg-canvas/80 py-4 pb-safe backdrop-blur">
        {step > 0 && (
          <Button variant="secondary" onClick={back} className="px-5">
            <ChevronLeft size={18} /> Back
          </Button>
        )}
        {step < STEPS.length - 1 ? (
          <Button full onClick={next} disabled={step === 4 && equipment.length === 0}>
            Continue <ChevronRight size={18} />
          </Button>
        ) : (
          <Button full onClick={finish}>
            <Check size={18} /> Start Training
          </Button>
        )}
      </div>
    </div>
  )
}

function StepTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-soft">{subtitle}</p>}
    </div>
  )
}

function SelectRow({
  active,
  onClick,
  title,
  desc,
}: {
  active: boolean
  onClick: () => void
  title: string
  desc: string
}) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${
        active ? 'border-brand-500 bg-brand-500/10' : 'border-line bg-card'
      }`}
    >
      <div>
        <div className="font-semibold text-ink">{title}</div>
        <div className="text-xs text-soft">{desc}</div>
      </div>
      <div
        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 ${
          active ? 'border-brand-500 bg-brand-500' : 'border-line'
        }`}
      >
        {active && <Check size={14} className="text-white" />}
      </div>
    </button>
  )
}

function HeightInput({
  units,
  heightCm,
  onChange,
}: {
  units: Units
  heightCm: number
  onChange: (cm: number) => void
}) {
  if (units === 'metric') {
    return (
      <Field label="Height (cm)">
        <input
          type="number"
          className={inputClass}
          value={round(heightCm)}
          onChange={(e) => onChange(+e.target.value)}
        />
      </Field>
    )
  }
  const totalIn = cmToIn(heightCm)
  const ft = Math.floor(totalIn / 12)
  const inch = Math.round(totalIn - ft * 12)
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-soft">Height</span>
      <div className="flex gap-3">
        <div className="flex-1">
          <input
            type="number"
            className={inputClass}
            value={ft}
            onChange={(e) => onChange(inToCm(+e.target.value * 12 + inch))}
          />
          <span className="mt-1 block text-center text-xs text-faint">ft</span>
        </div>
        <div className="flex-1">
          <input
            type="number"
            className={inputClass}
            value={inch}
            onChange={(e) => onChange(inToCm(ft * 12 + +e.target.value))}
          />
          <span className="mt-1 block text-center text-xs text-faint">in</span>
        </div>
      </div>
    </div>
  )
}

function WeightInput({
  units,
  weightKg,
  onChange,
  label,
}: {
  units: Units
  weightKg: number
  onChange: (kg: number) => void
  label: string
}) {
  const display = units === 'imperial' ? round(kgToLb(weightKg), 1) : round(weightKg, 1)
  return (
    <Field label={`${label} (${units === 'imperial' ? 'lb' : 'kg'})`}>
      <input
        type="number"
        className={inputClass}
        value={display}
        onChange={(e) => onChange(units === 'imperial' ? lbToKg(+e.target.value) : +e.target.value)}
      />
    </Field>
  )
}

function Summary({ profile, units }: { profile: Profile; units: Units }) {
  const t = calcTargets(profile)
  return (
    <div className="text-center">
      <div className="text-5xl">🎉</div>
      <h2 className="mt-3 text-2xl font-extrabold">You're all set!</h2>
      <p className="mt-1 text-sm text-soft">
        Here's your starting plan. You can tweak everything later.
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3 text-left">
        <div className="card p-4">
          <div className="text-xs text-soft">Daily Calories</div>
          <div className="text-2xl font-bold text-gradient">{t.calories}</div>
          <div className="text-xs text-faint">kcal target</div>
        </div>
        <div className="card p-4">
          <div className="text-xs text-soft">Training</div>
          <div className="text-2xl font-bold text-ink">{profile.daysPerWeek}×</div>
          <div className="text-xs text-faint">days / week</div>
        </div>
        <div className="card col-span-2 p-4">
          <div className="mb-2 text-xs text-soft">Daily Macros</div>
          <div className="flex justify-between">
            <Macro label="Protein" value={`${t.protein}g`} color="text-brand-400" />
            <Macro label="Carbs" value={`${t.carbs}g`} color="text-info" />
            <Macro label="Fat" value={`${t.fat}g`} color="text-warn" />
          </div>
        </div>
      </div>
      <p className="mt-4 text-xs text-faint">
        A {profile.daysPerWeek}-day program tailored to your goal is ready. Units: {units === 'imperial' ? 'lb / in' : 'kg / cm'}.
      </p>
    </div>
  )
}

function Macro({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <div className={`text-xl font-bold ${color}`}>{value}</div>
      <div className="text-xs text-soft">{label}</div>
    </div>
  )
}
