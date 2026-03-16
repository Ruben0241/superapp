import { useState, useCallback } from 'react';
import type { UserProfile } from '../types';
import { getUserProfile, saveUserProfile } from '../lib/storage';
import { calculateTDEE, calculateCalorieGoal, macrosFromPct } from '../lib/tdee';

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(() => getUserProfile());

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    const updated = { ...profile, ...updates };
    saveUserProfile(updated);
    setProfile(updated);
  }, [profile]);

  const tdee = (profile.gender && profile.weight && profile.height && profile.age)
    ? calculateTDEE(profile.gender, profile.weight, profile.height, profile.age, profile.activityLevel)
    : null;

  const suggestedCalorieGoal = (profile.gender && profile.weight && profile.height && profile.age)
    ? calculateCalorieGoal(
        profile.gender,
        profile.weight,
        profile.height,
        profile.age,
        profile.activityLevel,
        profile.weightGoal
      )
    : null;

  const macroGrams = macrosFromPct(
    profile.calorieGoal,
    profile.proteinGoalPct,
    profile.carbsGoalPct,
    profile.fatGoalPct
  );

  const applyTDEE = useCallback(() => {
    if (suggestedCalorieGoal === null) return;
    const macros = macrosFromPct(
      suggestedCalorieGoal,
      profile.proteinGoalPct,
      profile.carbsGoalPct,
      profile.fatGoalPct
    );
    const updated: UserProfile = {
      ...profile,
      calorieGoal: suggestedCalorieGoal,
      proteinGoalG: macros.proteinG,
      carbsGoalG: macros.carbsG,
      fatGoalG: macros.fatG,
    };
    saveUserProfile(updated);
    setProfile(updated);
  }, [profile, suggestedCalorieGoal]);

  return {
    profile,
    updateProfile,
    tdee,
    suggestedCalorieGoal,
    macroGrams,
    applyTDEE,
  };
}
