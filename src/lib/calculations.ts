import type { WorkoutSession } from '../types'

// Estimated one-rep max via the Epley formula.
export function estimate1RM(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0
  if (reps === 1) return weightKg
  return Math.round(weightKg * (1 + reps / 30))
}

// Weight to use for a target rep count given an estimated 1RM (inverse Epley).
export function weightForReps(oneRM: number, reps: number): number {
  if (reps <= 1) return oneRM
  return Math.round(oneRM / (1 + reps / 30))
}

export function sessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) =>
      sum +
      ex.sets.reduce((s, set) => s + (set.done ? set.reps * set.weightKg : 0), 0),
    0,
  )
}

export interface ExercisePR {
  exerciseId: string
  bestWeightKg: number
  bestReps: number
  estimated1RM: number
  bestVolume: number
  date: number
}

// Compute personal records per exercise across all sessions.
export function computePRs(sessions: WorkoutSession[]): Record<string, ExercisePR> {
  const prs: Record<string, ExercisePR> = {}
  for (const session of sessions) {
    for (const ex of session.exercises) {
      for (const set of ex.sets) {
        if (!set.done || set.weightKg <= 0) continue
        const e1rm = estimate1RM(set.weightKg, set.reps)
        const existing = prs[ex.exerciseId]
        if (!existing || e1rm > existing.estimated1RM) {
          prs[ex.exerciseId] = {
            exerciseId: ex.exerciseId,
            bestWeightKg: set.weightKg,
            bestReps: set.reps,
            estimated1RM: e1rm,
            bestVolume: existing?.bestVolume ?? 0,
            date: session.date,
          }
        }
        // track best single-set volume too
        const vol = set.weightKg * set.reps
        if (prs[ex.exerciseId] && vol > prs[ex.exerciseId].bestVolume) {
          prs[ex.exerciseId].bestVolume = vol
        }
      }
    }
  }
  return prs
}

// Current training streak in days (consecutive days with at least one session,
// counting back from today or yesterday).
export function computeStreak(sessions: WorkoutSession[]): number {
  if (sessions.length === 0) return 0
  const days = new Set(
    sessions.map((s) => {
      const d = new Date(s.date)
      d.setHours(0, 0, 0, 0)
      return d.getTime()
    }),
  )
  let streak = 0
  const cursor = new Date()
  cursor.setHours(0, 0, 0, 0)
  // allow streak to start today or yesterday
  if (!days.has(cursor.getTime())) {
    cursor.setDate(cursor.getDate() - 1)
    if (!days.has(cursor.getTime())) return 0
  }
  while (days.has(cursor.getTime())) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function weekVolume(sessions: WorkoutSession[]): number {
  const weekAgo = Date.now() - 7 * 86400000
  return sessions
    .filter((s) => s.date >= weekAgo)
    .reduce((sum, s) => sum + s.totalVolumeKg, 0)
}
