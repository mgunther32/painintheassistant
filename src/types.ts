// ------------------------------------------------------------------
// Domain types for FitForge
// ------------------------------------------------------------------

export type Sex = 'male' | 'female'
export type Units = 'metric' | 'imperial'
export type Goal = 'lose' | 'maintain' | 'gain' | 'recomp'
export type Experience = 'beginner' | 'intermediate' | 'advanced'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete'

export type Equipment =
  | 'bodyweight'
  | 'dumbbells'
  | 'barbell'
  | 'kettlebell'
  | 'bands'
  | 'machine'
  | 'cable'
  | 'pullup_bar'
  | 'bench'

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'core'
  | 'forearms'
  | 'traps'
  | 'full_body'
  | 'cardio'

export type ExerciseCategory = 'compound' | 'isolation' | 'cardio' | 'mobility'

export interface Exercise {
  id: string
  name: string
  primary: MuscleGroup[]
  secondary: MuscleGroup[]
  equipment: Equipment[]
  category: ExerciseCategory
  difficulty: Experience
  instructions: string[]
  tips?: string
  isUnilateral?: boolean
  isTimed?: boolean // e.g. plank, cardio (reps become seconds)
}

export interface Profile {
  name: string
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  goal: Goal
  experience: Experience
  activity: ActivityLevel
  daysPerWeek: number
  equipment: Equipment[]
  focusMuscles: MuscleGroup[]
  units: Units
  createdAt: number
}

// A prescribed exercise inside a workout template
export interface PlannedExercise {
  exerciseId: string
  sets: number
  reps: number // for timed exercises this is seconds
  restSec: number
  targetWeightKg?: number
  notes?: string
}

export interface WorkoutTemplate {
  id: string
  name: string
  focus: string // e.g. "Push", "Legs", "Full Body"
  estMinutes: number
  exercises: PlannedExercise[]
  createdAt: number
  generated?: boolean
}

export interface Program {
  id: string
  name: string
  goal: Goal
  daysPerWeek: number
  split: string
  templateIds: string[]
  createdAt: number
}

// A single logged set during a session
export interface LoggedSet {
  reps: number
  weightKg: number
  done: boolean
}

export interface LoggedExercise {
  exerciseId: string
  sets: LoggedSet[]
}

export interface WorkoutSession {
  id: string
  templateId?: string
  name: string
  date: number // start timestamp
  durationSec: number
  exercises: LoggedExercise[]
  totalVolumeKg: number
  notes?: string
  rpe?: number // rate of perceived exertion 1-10
}

export interface BodyMetric {
  id: string
  date: number
  weightKg?: number
  bodyFatPct?: number
  // measurements in cm
  chest?: number
  waist?: number
  hips?: number
  arms?: number
  thighs?: number
  neck?: number
  notes?: string
}

export interface FoodEntry {
  id: string
  name: string
  qty: number // number of servings
  calories: number
  protein: number
  carbs: number
  fat: number
}

export interface DayNutrition {
  date: string // YYYY-MM-DD
  entries: FoodEntry[]
  waterMl: number
}

export interface FoodItem {
  name: string
  serving: string
  calories: number
  protein: number
  carbs: number
  fat: number
  category: string
}

export interface Supplement {
  id: string
  name: string
  purpose: string
  evidence: 'strong' | 'moderate' | 'emerging'
  dose: string
  timing: string
  goals: Goal[]
  notes: string
  tags: string[]
}

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlockedAt?: number
}

export interface NutritionTargets {
  calories: number
  protein: number
  carbs: number
  fat: number
  bmr: number
  tdee: number
}
