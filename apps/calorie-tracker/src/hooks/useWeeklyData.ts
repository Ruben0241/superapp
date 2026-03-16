import { useMemo } from 'react';
import type { DaySummary } from '../types';
import { getWeekSummaries } from '../lib/storage';

function getMondayOfWeek(date: Date): string {
  const d = new Date(date);
  const day = d.getDay(); // 0=Sun, 1=Mon...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export function useWeeklyData(referenceDate?: string) {
  const startDate = useMemo(() => {
    const base = referenceDate ? new Date(referenceDate) : new Date();
    return getMondayOfWeek(base);
  }, [referenceDate]);

  const summaries: DaySummary[] = useMemo(() => {
    return getWeekSummaries(startDate);
  }, [startDate]);

  const activeDays = summaries.filter(d => d.mealCount > 0);

  const avgCalories = activeDays.length > 0
    ? Math.round(activeDays.reduce((sum, d) => sum + d.totalCalories, 0) / activeDays.length)
    : 0;

  const avgProtein = activeDays.length > 0
    ? Math.round(activeDays.reduce((sum, d) => sum + d.totalProtein, 0) / activeDays.length)
    : 0;

  const avgCarbs = activeDays.length > 0
    ? Math.round(activeDays.reduce((sum, d) => sum + d.totalCarbs, 0) / activeDays.length)
    : 0;

  const avgFat = activeDays.length > 0
    ? Math.round(activeDays.reduce((sum, d) => sum + d.totalFat, 0) / activeDays.length)
    : 0;

  const totalCalories = summaries.reduce((sum, d) => sum + d.totalCalories, 0);
  const totalDays = activeDays.length;

  // Goal adherence: days where calories are within 10% of goal
  const goalAdherenceDays = activeDays.filter(d => {
    const diff = Math.abs(d.totalCalories - d.goal) / d.goal;
    return diff <= 0.1;
  }).length;

  // Trend: compare second half of week vs first half (only active days)
  const firstHalf = summaries.slice(0, 3).filter(d => d.mealCount > 0);
  const secondHalf = summaries.slice(3).filter(d => d.mealCount > 0);
  const firstHalfAvg = firstHalf.length > 0
    ? firstHalf.reduce((sum, d) => sum + d.totalCalories, 0) / firstHalf.length
    : 0;
  const secondHalfAvg = secondHalf.length > 0
    ? secondHalf.reduce((sum, d) => sum + d.totalCalories, 0) / secondHalf.length
    : 0;
  const trend: 'up' | 'down' | 'stable' =
    secondHalfAvg - firstHalfAvg > 100 ? 'up' :
    firstHalfAvg - secondHalfAvg > 100 ? 'down' : 'stable';

  return {
    startDate,
    summaries,
    avgCalories,
    avgProtein,
    avgCarbs,
    avgFat,
    totalCalories,
    totalDays,
    goalAdherenceDays,
    trend,
  };
}
