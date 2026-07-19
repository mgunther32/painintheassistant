import type { Profile, NutritionTargets, ActivityLevel, Goal } from '../types'

const ACTIVITY_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
}

// Mifflin-St Jeor equation for Basal Metabolic Rate.
export function calcBMR(profile: Profile): number {
  const { weightKg, heightCm, age, sex } = profile
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age
  return Math.round(sex === 'male' ? base + 5 : base - 161)
}

export function calcTDEE(profile: Profile): number {
  return Math.round(calcBMR(profile) * ACTIVITY_FACTOR[profile.activity])
}

// Calorie adjustment (relative to maintenance) per goal.
const GOAL_ADJUST: Record<Goal, number> = {
  lose: -0.2, // ~20% deficit
  maintain: 0,
  gain: 0.12, // lean surplus
  recomp: -0.05, // slight deficit
}

export function calcTargets(profile: Profile): NutritionTargets {
  const bmr = calcBMR(profile)
  const tdee = calcTDEE(profile)
  const calories = Math.max(1200, Math.round(tdee * (1 + GOAL_ADJUST[profile.goal])))

  // Protein: 1.6–2.2 g/kg depending on goal (higher when cutting to preserve muscle)
  const proteinPerKg =
    profile.goal === 'lose' ? 2.2 : profile.goal === 'recomp' ? 2.0 : 1.8
  const protein = Math.round(profile.weightKg * proteinPerKg)

  // Fat: ~25% of calories, min 0.6 g/kg
  const fatFromPct = (calories * 0.25) / 9
  const fatMin = profile.weightKg * 0.6
  const fat = Math.round(Math.max(fatFromPct, fatMin))

  // Carbs: remainder
  const remaining = calories - (protein * 4 + fat * 9)
  const carbs = Math.max(0, Math.round(remaining / 4))

  return { calories, protein, carbs, fat, bmr, tdee }
}

// Recommended daily water intake in ml (~35 ml/kg, +extra for activity)
export function recommendedWaterMl(profile: Profile): number {
  const base = profile.weightKg * 35
  const activityBonus =
    profile.activity === 'active' || profile.activity === 'athlete' ? 500 : 250
  return Math.round((base + activityBonus) / 50) * 50
}

export const GOAL_LABELS: Record<Goal, string> = {
  lose: 'Lose Fat',
  maintain: 'Maintain',
  gain: 'Build Muscle',
  recomp: 'Recomposition',
}

export const GOAL_BLURB: Record<Goal, string> = {
  lose: 'A moderate deficit with high protein to keep muscle while dropping fat.',
  maintain: 'Eat around maintenance to hold your current physique and perform well.',
  gain: 'A lean surplus to add muscle while limiting fat gain.',
  recomp: 'A slight deficit with high protein to slowly build muscle and lose fat.',
}
