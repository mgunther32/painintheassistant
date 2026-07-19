import type {
  Profile,
  WorkoutTemplate,
  Program,
  PlannedExercise,
  Exercise,
  MuscleGroup,
  ExerciseCategory,
  Experience,
  Goal,
} from '../types'
import { EXERCISES } from '../data/exercises'
import { uid } from './utils'

const EXP_RANK: Record<Experience, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
}

interface Slot {
  muscle: MuscleGroup
  category?: ExerciseCategory
}

// Day blueprints — an ordered list of muscle/category slots to fill.
const DAY_BLUEPRINTS: Record<string, Slot[]> = {
  Push: [
    { muscle: 'chest', category: 'compound' },
    { muscle: 'shoulders', category: 'compound' },
    { muscle: 'chest', category: 'isolation' },
    { muscle: 'shoulders', category: 'isolation' },
    { muscle: 'triceps', category: 'isolation' },
    { muscle: 'triceps', category: 'isolation' },
  ],
  Pull: [
    { muscle: 'back', category: 'compound' },
    { muscle: 'back', category: 'compound' },
    { muscle: 'back', category: 'isolation' },
    { muscle: 'biceps', category: 'isolation' },
    { muscle: 'biceps', category: 'isolation' },
    { muscle: 'core' },
  ],
  Legs: [
    { muscle: 'quads', category: 'compound' },
    { muscle: 'hamstrings', category: 'compound' },
    { muscle: 'quads', category: 'compound' },
    { muscle: 'glutes' },
    { muscle: 'hamstrings', category: 'isolation' },
    { muscle: 'calves' },
    { muscle: 'core' },
  ],
  Upper: [
    { muscle: 'chest', category: 'compound' },
    { muscle: 'back', category: 'compound' },
    { muscle: 'shoulders', category: 'compound' },
    { muscle: 'back', category: 'compound' },
    { muscle: 'biceps', category: 'isolation' },
    { muscle: 'triceps', category: 'isolation' },
  ],
  Lower: [
    { muscle: 'quads', category: 'compound' },
    { muscle: 'hamstrings', category: 'compound' },
    { muscle: 'glutes' },
    { muscle: 'quads', category: 'isolation' },
    { muscle: 'calves' },
    { muscle: 'core' },
  ],
  'Full Body': [
    { muscle: 'quads', category: 'compound' },
    { muscle: 'chest', category: 'compound' },
    { muscle: 'back', category: 'compound' },
    { muscle: 'hamstrings', category: 'compound' },
    { muscle: 'shoulders', category: 'compound' },
    { muscle: 'core' },
  ],
}

function splitFor(days: number, exp: Experience): string[] {
  switch (days) {
    case 1:
      return ['Full Body']
    case 2:
      return ['Full Body', 'Full Body']
    case 3:
      return exp === 'beginner'
        ? ['Full Body', 'Full Body', 'Full Body']
        : ['Push', 'Pull', 'Legs']
    case 4:
      return ['Upper', 'Lower', 'Upper', 'Lower']
    case 5:
      return ['Push', 'Pull', 'Legs', 'Upper', 'Lower']
    case 6:
      return ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs']
    default:
      return ['Full Body', 'Full Body', 'Full Body']
  }
}

function isAvailable(ex: Exercise, profile: Profile): boolean {
  const eq = profile.equipment.length ? profile.equipment : ['bodyweight']
  return ex.equipment.some((e) => e === 'bodyweight' || eq.includes(e))
}

// Rotating pointer per muscle:category so A/B days pick different lifts.
type Rotation = Record<string, number>

function pickExercise(
  slot: Slot,
  profile: Profile,
  usedInDay: Set<string>,
  rotation: Rotation,
): Exercise | null {
  const level = EXP_RANK[profile.experience]

  const matches = (requireCategory: boolean, allowLevel: number) =>
    EXERCISES.filter(
      (ex) =>
        ex.primary.includes(slot.muscle) &&
        isAvailable(ex, profile) &&
        EXP_RANK[ex.difficulty] <= allowLevel &&
        (!requireCategory || !slot.category || ex.category === slot.category) &&
        !usedInDay.has(ex.id),
    )

  // Try: exact category at level → any category at level → any category, any level
  let candidates = matches(true, level)
  if (candidates.length === 0) candidates = matches(false, level)
  if (candidates.length === 0) candidates = matches(false, 3)
  if (candidates.length === 0) return null

  // Prefer focus muscles + compounds; keep a stable order then rotate.
  candidates.sort((a, b) => {
    const focusA = profile.focusMuscles.some((m) => a.primary.includes(m)) ? -1 : 0
    const focusB = profile.focusMuscles.some((m) => b.primary.includes(m)) ? -1 : 0
    if (focusA !== focusB) return focusA - focusB
    const compA = a.category === 'compound' ? -1 : 0
    const compB = b.category === 'compound' ? -1 : 0
    return compA - compB
  })

  const key = `${slot.muscle}:${slot.category ?? 'any'}`
  const idx = (rotation[key] ?? 0) % candidates.length
  rotation[key] = (rotation[key] ?? 0) + 1
  return candidates[idx]
}

function scheme(
  goal: Goal,
  ex: Exercise,
  exp: Experience,
): { sets: number; reps: number; restSec: number } {
  if (ex.isTimed || ex.category === 'cardio' || ex.category === 'mobility') {
    return { sets: 3, reps: ex.category === 'cardio' ? 30 : 40, restSec: 45 }
  }
  const isCompound = ex.category === 'compound'
  const sets = isCompound
    ? exp === 'beginner'
      ? 3
      : goal === 'gain'
        ? 4
        : 3
    : exp === 'beginner'
      ? 2
      : 3

  let reps: number
  switch (goal) {
    case 'gain':
      reps = isCompound ? 8 : 12
      break
    case 'lose':
      reps = isCompound ? 12 : 15
      break
    case 'recomp':
      reps = isCompound ? 10 : 12
      break
    default:
      reps = isCompound ? 8 : 12
  }

  const restSec = isCompound
    ? goal === 'lose'
      ? 75
      : 120
    : goal === 'lose'
      ? 45
      : 75

  return { sets, reps, restSec }
}

const CARDIO_FINISHERS = ['burpee', 'mountain-climber', 'jumping-jack', 'high-knees']

export function generateProgram(profile: Profile): {
  program: Program
  templates: WorkoutTemplate[]
} {
  const days = Math.min(6, Math.max(1, profile.daysPerWeek))
  const split = splitFor(days, profile.experience)
  const rotation: Rotation = {}
  const now = Date.now()

  const templates: WorkoutTemplate[] = split.map((focus, i) => {
    const blueprint = DAY_BLUEPRINTS[focus] ?? DAY_BLUEPRINTS['Full Body']
    const usedInDay = new Set<string>()
    const exercises: PlannedExercise[] = []

    for (const slot of blueprint) {
      const ex = pickExercise(slot, profile, usedInDay, rotation)
      if (!ex) continue
      usedInDay.add(ex.id)
      const s = scheme(profile.goal, ex, profile.experience)
      exercises.push({
        exerciseId: ex.id,
        sets: s.sets,
        reps: s.reps,
        restSec: s.restSec,
      })
    }

    // Fat-loss goal gets a cardio finisher on ~half the days.
    if (profile.goal === 'lose' && i % 2 === 0) {
      const fin = CARDIO_FINISHERS[i % CARDIO_FINISHERS.length]
      const finEx = EXERCISES.find((e) => e.id === fin)
      if (finEx && !usedInDay.has(fin)) {
        exercises.push({ exerciseId: fin, sets: 3, reps: 40, restSec: 30 })
      }
    }

    const estMinutes = Math.round(
      exercises.reduce((m, pe) => m + pe.sets * (pe.restSec + 40) / 60, 0),
    )

    // Number duplicate focuses (e.g., Push A / Push B)
    const sameFocusBefore = split.slice(0, i).filter((f) => f === focus).length
    const sameFocusTotal = split.filter((f) => f === focus).length
    const suffix =
      sameFocusTotal > 1 ? ` ${String.fromCharCode(65 + sameFocusBefore)}` : ''

    return {
      id: uid(),
      name: `${focus}${suffix}`,
      focus,
      estMinutes,
      exercises,
      createdAt: now,
      generated: true,
    }
  })

  const program: Program = {
    id: uid(),
    name: `${days}-Day ${describeSplit(split)}`,
    goal: profile.goal,
    daysPerWeek: days,
    split: describeSplit(split),
    templateIds: templates.map((t) => t.id),
    createdAt: now,
  }

  return { program, templates }
}

function describeSplit(split: string[]): string {
  const unique = Array.from(new Set(split))
  if (unique.length === 1) return unique[0]
  if (unique.join(',') === 'Push,Pull,Legs') return 'Push/Pull/Legs'
  if (unique.join(',') === 'Upper,Lower') return 'Upper/Lower'
  return unique.join(' · ')
}
