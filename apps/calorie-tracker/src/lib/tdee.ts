import type { ActivityLevel, Gender, WeightGoal } from '../types';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

const GOAL_ADJUSTMENTS: Record<WeightGoal, number> = {
  lose: -500,
  maintain: 0,
  gain: 300,
};

/**
 * Mifflin-St Jeor equation for BMR
 */
export function calculateBMR(gender: Gender, weight: number, height: number, age: number): number {
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }
  return 10 * weight + 6.25 * height - 5 * age - 161;
}

export function calculateTDEE(
  gender: Gender,
  weight: number,
  height: number,
  age: number,
  activityLevel: ActivityLevel
): number {
  const bmr = calculateBMR(gender, weight, height, age);
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function calculateCalorieGoal(
  gender: Gender,
  weight: number,
  height: number,
  age: number,
  activityLevel: ActivityLevel,
  weightGoal: WeightGoal
): number {
  const tdee = calculateTDEE(gender, weight, height, age, activityLevel);
  return Math.max(1200, tdee + GOAL_ADJUSTMENTS[weightGoal]);
}

export function macrosFromPct(calorieGoal: number, proteinPct: number, carbsPct: number, fatPct: number) {
  return {
    proteinG: Math.round((calorieGoal * proteinPct / 100) / 4),
    carbsG: Math.round((calorieGoal * carbsPct / 100) / 4),
    fatG: Math.round((calorieGoal * fatPct / 100) / 9),
  };
}
