import type { WorkoutSession, BodyMetric, DayNutrition, Achievement } from '../types'
import { computeStreak, computePRs } from './calculations'

export const ACHIEVEMENTS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first-workout', name: 'First Rep', description: 'Complete your first workout', icon: '🎯' },
  { id: 'workouts-10', name: 'Getting Serious', description: 'Complete 10 workouts', icon: '💪' },
  { id: 'workouts-25', name: 'Committed', description: 'Complete 25 workouts', icon: '🔥' },
  { id: 'workouts-50', name: 'Iron Habit', description: 'Complete 50 workouts', icon: '🏆' },
  { id: 'streak-3', name: 'On a Roll', description: 'Reach a 3-day streak', icon: '⚡' },
  { id: 'streak-7', name: 'Week Warrior', description: 'Reach a 7-day streak', icon: '🌟' },
  { id: 'streak-30', name: 'Unstoppable', description: 'Reach a 30-day streak', icon: '👑' },
  { id: 'early-bird', name: 'Early Bird', description: 'Finish a workout before 7am', icon: '🌅' },
  { id: 'night-owl', name: 'Night Owl', description: 'Finish a workout after 9pm', icon: '🌙' },
  { id: 'pr-5', name: 'Record Breaker', description: 'Set personal records on 5 lifts', icon: '📈' },
  { id: 'big-volume', name: 'Heavy Lifter', description: 'Move 5,000 kg in a single session', icon: '🏋️' },
  { id: 'tracker', name: 'Data Nerd', description: 'Log body stats 5 times', icon: '📊' },
  { id: 'hydrated', name: 'Well Hydrated', description: 'Hit your water goal for a day', icon: '💧' },
]

// Returns the set of achievement ids that should be unlocked given state.
export function evaluateAchievements(
  sessions: WorkoutSession[],
  metrics: BodyMetric[],
  nutrition: Record<string, DayNutrition>,
  waterGoalMl: number,
): string[] {
  const unlocked = new Set<string>()
  const count = sessions.length

  if (count >= 1) unlocked.add('first-workout')
  if (count >= 10) unlocked.add('workouts-10')
  if (count >= 25) unlocked.add('workouts-25')
  if (count >= 50) unlocked.add('workouts-50')

  const streak = computeStreak(sessions)
  if (streak >= 3) unlocked.add('streak-3')
  if (streak >= 7) unlocked.add('streak-7')
  if (streak >= 30) unlocked.add('streak-30')

  for (const s of sessions) {
    const hr = new Date(s.date).getHours()
    if (hr < 7) unlocked.add('early-bird')
    if (hr >= 21) unlocked.add('night-owl')
    if (s.totalVolumeKg >= 5000) unlocked.add('big-volume')
  }

  if (Object.keys(computePRs(sessions)).length >= 5) unlocked.add('pr-5')
  if (metrics.length >= 5) unlocked.add('tracker')

  for (const day of Object.values(nutrition)) {
    if (waterGoalMl > 0 && day.waterMl >= waterGoalMl) {
      unlocked.add('hydrated')
      break
    }
  }

  return Array.from(unlocked)
}
