import type {
  Equipment,
  MuscleGroup,
  Experience,
  ActivityLevel,
  Goal,
} from '../types'

export const EQUIPMENT_OPTIONS: { value: Equipment; label: string; emoji: string }[] = [
  { value: 'bodyweight', label: 'Bodyweight', emoji: '🤸' },
  { value: 'dumbbells', label: 'Dumbbells', emoji: '🏋️' },
  { value: 'barbell', label: 'Barbell', emoji: '🏋️‍♂️' },
  { value: 'kettlebell', label: 'Kettlebell', emoji: '🔔' },
  { value: 'bench', label: 'Bench', emoji: '🪑' },
  { value: 'pullup_bar', label: 'Pull-up Bar', emoji: '➖' },
  { value: 'bands', label: 'Bands', emoji: '➰' },
  { value: 'cable', label: 'Cable', emoji: '🔌' },
  { value: 'machine', label: 'Machines', emoji: '⚙️' },
]

export const MUSCLE_OPTIONS: { value: MuscleGroup; label: string }[] = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'biceps', label: 'Biceps' },
  { value: 'triceps', label: 'Triceps' },
  { value: 'quads', label: 'Quads' },
  { value: 'hamstrings', label: 'Hamstrings' },
  { value: 'glutes', label: 'Glutes' },
  { value: 'calves', label: 'Calves' },
  { value: 'core', label: 'Core' },
  { value: 'traps', label: 'Traps' },
  { value: 'forearms', label: 'Forearms' },
]

export const MUSCLE_LABEL: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  glutes: 'Glutes',
  calves: 'Calves',
  core: 'Core',
  forearms: 'Forearms',
  traps: 'Traps',
  full_body: 'Full Body',
  cardio: 'Cardio',
}

export const EQUIPMENT_LABEL: Record<Equipment, string> = {
  bodyweight: 'Bodyweight',
  dumbbells: 'Dumbbells',
  barbell: 'Barbell',
  kettlebell: 'Kettlebell',
  bands: 'Bands',
  machine: 'Machine',
  cable: 'Cable',
  pullup_bar: 'Pull-up Bar',
  bench: 'Bench',
}

export const EXPERIENCE_OPTIONS: { value: Experience; label: string; desc: string }[] = [
  { value: 'beginner', label: 'Beginner', desc: 'New or returning (< 1 year)' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Consistent for 1–3 years' },
  { value: 'advanced', label: 'Advanced', desc: '3+ years of training' },
]

export const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string; desc: string }[] = [
  { value: 'sedentary', label: 'Sedentary', desc: 'Desk job, little movement' },
  { value: 'light', label: 'Lightly Active', desc: 'Light activity / walks' },
  { value: 'moderate', label: 'Moderate', desc: 'On your feet often' },
  { value: 'active', label: 'Very Active', desc: 'Physical job or lots of steps' },
  { value: 'athlete', label: 'Athlete', desc: 'Intense daily training' },
]

export const GOAL_OPTIONS: { value: Goal; label: string; emoji: string; desc: string }[] = [
  { value: 'lose', label: 'Lose Fat', emoji: '🔥', desc: 'Cut fat, keep muscle' },
  { value: 'gain', label: 'Build Muscle', emoji: '💪', desc: 'Add lean size & strength' },
  { value: 'recomp', label: 'Recomp', emoji: '⚖️', desc: 'Lose fat + build muscle' },
  { value: 'maintain', label: 'Maintain', emoji: '🎯', desc: 'Stay fit & perform' },
]

export const EVIDENCE_LABEL = {
  strong: 'Strong evidence',
  moderate: 'Moderate evidence',
  emerging: 'Emerging evidence',
} as const
