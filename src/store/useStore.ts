import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  Profile,
  WorkoutTemplate,
  Program,
  WorkoutSession,
  LoggedExercise,
  LoggedSet,
  BodyMetric,
  DayNutrition,
  FoodEntry,
} from '../types'
import { generateProgram } from '../lib/workoutGenerator'
import { exerciseMap } from '../data/exercises'
import { evaluateAchievements } from '../lib/achievements'
import { uid, dayKey } from '../lib/utils'

export interface ActiveSession {
  templateId?: string
  name: string
  startedAt: number
  exercises: LoggedExercise[]
}

type Theme = 'dark' | 'light'

interface State {
  hydrated: boolean
  markHydrated: () => void
  onboarded: boolean
  theme: Theme
  profile: Profile | null
  program: Program | null
  templates: WorkoutTemplate[]
  sessions: WorkoutSession[]
  metrics: BodyMetric[]
  nutrition: Record<string, DayNutrition>
  achievements: Record<string, number>
  active: ActiveSession | null

  // profile / setup
  completeOnboarding: (p: Profile) => void
  updateProfile: (patch: Partial<Profile>) => void
  regenerateProgram: () => void
  setTheme: (t: Theme) => void
  toggleTheme: () => void

  // templates
  addTemplate: (t: WorkoutTemplate) => void
  updateTemplate: (t: WorkoutTemplate) => void
  deleteTemplate: (id: string) => void

  // active session
  startSession: (template?: WorkoutTemplate) => void
  startEmptySession: (name?: string) => void
  addExerciseToActive: (exerciseId: string) => void
  removeExerciseFromActive: (index: number) => void
  updateSet: (exIdx: number, setIdx: number, patch: Partial<LoggedSet>) => void
  toggleSetDone: (exIdx: number, setIdx: number) => void
  addSet: (exIdx: number) => void
  removeSet: (exIdx: number, setIdx: number) => void
  finishSession: (durationSec: number, opts?: { rpe?: number; notes?: string }) => string[]
  discardSession: () => void

  // metrics
  addMetric: (m: Omit<BodyMetric, 'id'>) => void
  deleteMetric: (id: string) => void

  // nutrition
  addFood: (day: string, entry: Omit<FoodEntry, 'id'>) => void
  removeFood: (day: string, id: string) => void
  setWater: (day: string, ml: number) => void
  addWater: (day: string, ml: number) => void

  // data
  refreshAchievements: () => void
  exportData: () => string
  importData: (json: string) => boolean
  resetAll: () => void
}

const emptyDay = (day: string): DayNutrition => ({ date: day, entries: [], waterMl: 0 })

function makeLoggedExercises(t: WorkoutTemplate): LoggedExercise[] {
  return t.exercises.map((pe) => ({
    exerciseId: pe.exerciseId,
    sets: Array.from({ length: pe.sets }, () => ({
      reps: pe.reps,
      weightKg: pe.targetWeightKg ?? 0,
      done: false,
    })),
  }))
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      hydrated: false,
      markHydrated: () => set({ hydrated: true }),
      onboarded: false,
      theme: 'dark',
      profile: null,
      program: null,
      templates: [],
      sessions: [],
      metrics: [],
      nutrition: {},
      achievements: {},
      active: null,

      completeOnboarding: (p) => {
        const { program, templates } = generateProgram(p)
        set({ profile: p, program, templates, onboarded: true })
      },

      updateProfile: (patch) => {
        const profile = get().profile
        if (!profile) return
        set({ profile: { ...profile, ...patch } })
      },

      regenerateProgram: () => {
        const profile = get().profile
        if (!profile) return
        const { program, templates } = generateProgram(profile)
        // keep any non-generated (custom) templates
        const custom = get().templates.filter((t) => !t.generated)
        set({ program, templates: [...templates, ...custom] })
      },

      setTheme: (t) => set({ theme: t }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),

      addTemplate: (t) => set({ templates: [...get().templates, t] }),
      updateTemplate: (t) =>
        set({ templates: get().templates.map((x) => (x.id === t.id ? t : x)) }),
      deleteTemplate: (id) =>
        set({ templates: get().templates.filter((t) => t.id !== id) }),

      startSession: (template) => {
        if (template) {
          set({
            active: {
              templateId: template.id,
              name: template.name,
              startedAt: Date.now(),
              exercises: makeLoggedExercises(template),
            },
          })
        } else {
          get().startEmptySession()
        }
      },

      startEmptySession: (name = 'Quick Workout') =>
        set({ active: { name, startedAt: Date.now(), exercises: [] } }),

      addExerciseToActive: (exerciseId) => {
        const active = get().active
        if (!active) return
        set({
          active: {
            ...active,
            exercises: [
              ...active.exercises,
              { exerciseId, sets: [{ reps: 10, weightKg: 0, done: false }] },
            ],
          },
        })
      },

      removeExerciseFromActive: (index) => {
        const active = get().active
        if (!active) return
        set({
          active: {
            ...active,
            exercises: active.exercises.filter((_, i) => i !== index),
          },
        })
      },

      updateSet: (exIdx, setIdx, patch) => {
        const active = get().active
        if (!active) return
        const exercises = active.exercises.map((ex, i) => {
          if (i !== exIdx) return ex
          return {
            ...ex,
            sets: ex.sets.map((s, j) => (j === setIdx ? { ...s, ...patch } : s)),
          }
        })
        set({ active: { ...active, exercises } })
      },

      toggleSetDone: (exIdx, setIdx) => {
        const active = get().active
        if (!active) return
        const cur = active.exercises[exIdx]?.sets[setIdx]
        if (!cur) return
        get().updateSet(exIdx, setIdx, { done: !cur.done })
      },

      addSet: (exIdx) => {
        const active = get().active
        if (!active) return
        const exercises = active.exercises.map((ex, i) => {
          if (i !== exIdx) return ex
          const last = ex.sets[ex.sets.length - 1]
          return {
            ...ex,
            sets: [
              ...ex.sets,
              { reps: last?.reps ?? 10, weightKg: last?.weightKg ?? 0, done: false },
            ],
          }
        })
        set({ active: { ...active, exercises } })
      },

      removeSet: (exIdx, setIdx) => {
        const active = get().active
        if (!active) return
        const exercises = active.exercises.map((ex, i) => {
          if (i !== exIdx) return ex
          return { ...ex, sets: ex.sets.filter((_, j) => j !== setIdx) }
        })
        set({ active: { ...active, exercises } })
      },

      finishSession: (durationSec, opts) => {
        const active = get().active
        if (!active) return []
        // keep only exercises with at least one completed set
        const exercises = active.exercises
          .map((ex) => ({ ...ex, sets: ex.sets.filter((s) => s.done) }))
          .filter((ex) => ex.sets.length > 0)

        const totalVolumeKg = exercises.reduce(
          (sum, ex) =>
            sum + ex.sets.reduce((s, set) => s + set.reps * set.weightKg, 0),
          0,
        )

        const session: WorkoutSession = {
          id: uid(),
          templateId: active.templateId,
          name: active.name,
          date: active.startedAt,
          durationSec,
          exercises,
          totalVolumeKg: Math.round(totalVolumeKg),
          rpe: opts?.rpe,
          notes: opts?.notes,
        }

        const sessions = [session, ...get().sessions]
        set({ sessions, active: null })
        return applyAchievements(set, get, sessions)
      },

      discardSession: () => set({ active: null }),

      addMetric: (m) => {
        const metric: BodyMetric = { ...m, id: uid() }
        const metrics = [metric, ...get().metrics].sort((a, b) => b.date - a.date)
        set({ metrics })
        applyAchievements(set, get, get().sessions)
      },

      deleteMetric: (id) => set({ metrics: get().metrics.filter((m) => m.id !== id) }),

      addFood: (day, entry) => {
        const nutrition = { ...get().nutrition }
        const d = nutrition[day] ?? emptyDay(day)
        nutrition[day] = { ...d, entries: [...d.entries, { ...entry, id: uid() }] }
        set({ nutrition })
      },

      removeFood: (day, id) => {
        const nutrition = { ...get().nutrition }
        const d = nutrition[day]
        if (!d) return
        nutrition[day] = { ...d, entries: d.entries.filter((e) => e.id !== id) }
        set({ nutrition })
      },

      setWater: (day, ml) => {
        const nutrition = { ...get().nutrition }
        const d = nutrition[day] ?? emptyDay(day)
        nutrition[day] = { ...d, waterMl: Math.max(0, ml) }
        set({ nutrition })
        applyAchievements(set, get, get().sessions)
      },

      addWater: (day, ml) => {
        const cur = get().nutrition[day]?.waterMl ?? 0
        get().setWater(day, cur + ml)
      },

      refreshAchievements: () => {
        applyAchievements(set, get, get().sessions)
      },

      exportData: () => {
        const { profile, program, templates, sessions, metrics, nutrition, achievements, theme } =
          get()
        return JSON.stringify(
          { app: 'fitforge', version: 1, exportedAt: Date.now(), profile, program, templates, sessions, metrics, nutrition, achievements, theme },
          null,
          2,
        )
      },

      importData: (json) => {
        try {
          const data = JSON.parse(json)
          if (data.app !== 'fitforge') return false
          set({
            profile: data.profile ?? null,
            program: data.program ?? null,
            templates: data.templates ?? [],
            sessions: data.sessions ?? [],
            metrics: data.metrics ?? [],
            nutrition: data.nutrition ?? {},
            achievements: data.achievements ?? {},
            theme: data.theme ?? 'dark',
            onboarded: !!data.profile,
          })
          return true
        } catch {
          return false
        }
      },

      resetAll: () =>
        set({
          onboarded: false,
          profile: null,
          program: null,
          templates: [],
          sessions: [],
          metrics: [],
          nutrition: {},
          achievements: {},
          active: null,
        }),
    }),
    {
      name: 'fitforge-store',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      partialize: ({ hydrated: _h, active: _a, ...rest }) => rest,
      onRehydrateStorage: () => (state) => {
        state?.markHydrated()
      },
    },
  ),
)

function applyAchievements(
  set: (partial: Partial<State>) => void,
  get: () => State,
  sessions: WorkoutSession[],
): string[] {
  const { metrics, nutrition, profile, achievements } = get()
  const waterGoal = profile ? profile.weightKg * 35 + 500 : 0
  const unlockedIds = evaluateAchievements(sessions, metrics, nutrition, waterGoal)
  const next = { ...achievements }
  const newly: string[] = []
  const now = Date.now()
  for (const id of unlockedIds) {
    if (!next[id]) {
      next[id] = now
      newly.push(id)
    }
  }
  if (newly.length) set({ achievements: next })
  return newly
}

// convenience selector helper used across pages
export const todayKey = () => dayKey()
export { exerciseMap }
