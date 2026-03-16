import { useState, useCallback } from 'react';
import type { MealEntry, MealCategory } from '../types';
import * as storage from '../lib/storage';

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useMealLog() {
  const [selectedDate, setSelectedDate] = useState(today());
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  const meals = storage.getMealsForDate(selectedDate);
  const totalCalories = storage.getTotalCaloriesForDate(selectedDate);
  const calorieGoal = storage.getCalorieGoal();

  const totalProtein = meals.reduce((sum, m) => sum + (m.protein ?? 0), 0);
  const totalCarbs = meals.reduce((sum, m) => sum + (m.carbs ?? 0), 0);
  const totalFat = meals.reduce((sum, m) => sum + (m.fat ?? 0), 0);
  const totalFiber = meals.reduce((sum, m) => sum + (m.fiber ?? 0), 0);

  const getMealsByCategory = useCallback((): Record<MealCategory, MealEntry[]> => {
    return storage.getMealsForDateByCategory(selectedDate);
  }, [selectedDate]);

  const addMeal = useCallback((entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => {
    const meal: MealEntry = {
      ...entry,
      id: crypto.randomUUID(),
      date: selectedDate,
      timestamp: Date.now(),
    };
    storage.saveMeal(meal);
    refresh();
  }, [selectedDate]);

  const deleteMeal = useCallback((id: string) => {
    storage.deleteMeal(id);
    refresh();
  }, []);

  return {
    meals,
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    totalFiber,
    calorieGoal,
    selectedDate,
    setSelectedDate,
    addMeal,
    deleteMeal,
    getMealsByCategory,
  };
}
