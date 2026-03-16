import type { MealEntry, MealCategory, UserProfile, DaySummary } from '../types';
import { DEFAULT_PROFILE } from '../types';

const KEY = 'calorie_tracker_meals';
const PROFILE_KEY = 'calorie_tracker_profile';

export function getMeals(): MealEntry[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as MealEntry[];
    // Backwards compat: ensure category field exists
    return raw.map(m => ({ ...m, category: m.category ?? 'snack' }));
  } catch {
    return [];
  }
}

function persist(meals: MealEntry[]) {
  localStorage.setItem(KEY, JSON.stringify(meals));
}

export function saveMeal(entry: MealEntry): void {
  const meals = getMeals();
  meals.push(entry);
  meals.sort((a, b) => b.timestamp - a.timestamp);
  persist(meals);
}

export function deleteMeal(id: string): void {
  persist(getMeals().filter(m => m.id !== id));
}

export function getMealsForDate(date: string): MealEntry[] {
  return getMeals().filter(m => m.date === date);
}

export function getTotalCaloriesForDate(date: string): number {
  return getMealsForDate(date).reduce((sum, m) => sum + m.calories, 0);
}

export function getCalorieGoal(): number {
  return parseInt(localStorage.getItem('calorie_goal') ?? '2000', 10);
}

export function setCalorieGoal(goal: number): void {
  localStorage.setItem('calorie_goal', goal.toString());
}

// ─── User Profile ───

export function getUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return { ...DEFAULT_PROFILE };
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveUserProfile(profile: UserProfile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

// ─── Meals by category ───

export function getMealsForDateByCategory(date: string): Record<MealCategory, MealEntry[]> {
  const meals = getMealsForDate(date);
  return {
    breakfast: meals.filter(m => m.category === 'breakfast'),
    lunch: meals.filter(m => m.category === 'lunch'),
    dinner: meals.filter(m => m.category === 'dinner'),
    snack: meals.filter(m => m.category === 'snack'),
  };
}

// ─── Weekly summaries ───

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getWeekSummaries(startDate: string): DaySummary[] {
  const profile = getUserProfile();
  const goal = profile.calorieGoal;
  const summaries: DaySummary[] = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(startDate, i);
    const meals = getMealsForDate(date);
    summaries.push({
      date,
      totalCalories: meals.reduce((sum, m) => sum + m.calories, 0),
      totalProtein: meals.reduce((sum, m) => sum + (m.protein ?? 0), 0),
      totalCarbs: meals.reduce((sum, m) => sum + (m.carbs ?? 0), 0),
      totalFat: meals.reduce((sum, m) => sum + (m.fat ?? 0), 0),
      goal,
      mealCount: meals.length,
    });
  }

  return summaries;
}

// ─── Recent meals ───

export function getRecentMeals(limit = 10): MealEntry[] {
  const meals = getMeals();
  const seen = new Set<string>();
  const recent: MealEntry[] = [];

  for (const meal of meals) {
    if (!seen.has(meal.name)) {
      seen.add(meal.name);
      recent.push(meal);
      if (recent.length >= limit) break;
    }
  }

  return recent;
}
