// ─── Product & Nutrition ───
export interface Macros {
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface SwissProduct {
  barcode: string;
  name: string;
  brand: string;
  calories_per_100g: number;
  protein_per_100g?: number;
  carbs_per_100g?: number;
  fat_per_100g?: number;
  fiber_per_100g?: number;
  serving_size_g?: number;
  category?: string;
}

// ─── Meal Categories ───
export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_CATEGORY_LABELS: Record<string, Record<MealCategory, string>> = {
  de: { breakfast: 'Frühstück', lunch: 'Mittagessen', dinner: 'Abendessen', snack: 'Snacks' },
  fr: { breakfast: 'Petit-déjeuner', lunch: 'Déjeuner', dinner: 'Dîner', snack: 'Collations' },
  it: { breakfast: 'Colazione', lunch: 'Pranzo', dinner: 'Cena', snack: 'Spuntini' },
};

export const MEAL_CATEGORY_ICONS: Record<MealCategory, string> = {
  breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍿',
};

// ─── Meal Entry ───
export interface MealEntry {
  id: string;
  date: string; // "YYYY-MM-DD"
  timestamp: number;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  category: MealCategory;
  source: 'claude' | 'database' | 'manual' | 'favorite' | 'template';
  imageDataUrl?: string;
  productBarcode?: string;
  portionGrams?: number;
  portionUnit?: 'g' | 'ml' | 'piece' | 'portion';
}

// ─── Favorites ───
export interface FavoriteItem {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  portionGrams?: number;
  portionUnit?: 'g' | 'ml' | 'piece' | 'portion';
  productBarcode?: string;
  category: MealCategory;
  addedAt: number;
}

// ─── Meal Templates ───
export interface MealTemplate {
  id: string;
  name: string;
  items: Array<{
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
    portionGrams?: number;
  }>;
  category: MealCategory;
  totalCalories: number;
  createdAt: number;
}

// ─── Custom Food ───
export interface CustomFood {
  id: string;
  name: string;
  brand?: string;
  calories_per_100g: number;
  protein_per_100g?: number;
  carbs_per_100g?: number;
  fat_per_100g?: number;
  fiber_per_100g?: number;
  serving_size_g?: number;
  createdAt: number;
}

// ─── Custom Recipe ───
export interface CustomRecipe {
  id: string;
  name: string;
  ingredients: Array<{
    name: string;
    grams: number;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  }>;
  servings: number;
  totalCalories: number;
  totalProtein?: number;
  totalCarbs?: number;
  totalFat?: number;
  createdAt: number;
}

// ─── User Profile & Goals ───
export type WeightGoal = 'lose' | 'maintain' | 'gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type Gender = 'male' | 'female';

export interface UserProfile {
  name?: string;
  gender?: Gender;
  age?: number;
  weight?: number; // kg
  height?: number; // cm
  activityLevel: ActivityLevel;
  weightGoal: WeightGoal;
  calorieGoal: number;
  proteinGoalPct: number; // 0-100
  carbsGoalPct: number;
  fatGoalPct: number;
  useGramsForMacros: boolean;
  proteinGoalG?: number;
  carbsGoalG?: number;
  fatGoalG?: number;
  language: Language;
  notificationsEnabled: boolean;
  notificationTimes: string[]; // ["08:00", "12:00", "18:00"]
}

export const DEFAULT_PROFILE: UserProfile = {
  activityLevel: 'moderate',
  weightGoal: 'maintain',
  calorieGoal: 2000,
  proteinGoalPct: 30,
  carbsGoalPct: 40,
  fatGoalPct: 30,
  useGramsForMacros: false,
  language: 'de',
  notificationsEnabled: false,
  notificationTimes: ['08:00', '12:00', '18:00'],
};

// ─── Analysis ───
export interface AnalysisResult {
  estimatedCalories: number;
  confidence: 'high' | 'medium' | 'low';
  description: string;
  items: Array<{
    name: string;
    calories: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  }>;
  disclaimer: string;
}

// ─── i18n ───
export type Language = 'de' | 'fr' | 'it';

// ─── Daily Summary (for weekly view) ───
export interface DaySummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  goal: number;
  mealCount: number;
}
