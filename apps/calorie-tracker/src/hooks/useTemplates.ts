import { useState, useEffect, useCallback } from 'react';
import type { MealTemplate } from '../types';
import { getAllTemplates, saveTemplate, deleteTemplate } from '../lib/db';

export function useTemplates() {
  const [templates, setTemplates] = useState<MealTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getAllTemplates();
      // Sort by most recently created
      all.sort((a, b) => b.createdAt - a.createdAt);
      setTemplates(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addTemplate = useCallback(async (
    template: Omit<MealTemplate, 'id' | 'createdAt' | 'totalCalories'>
  ) => {
    const totalCalories = template.items.reduce((sum, item) => sum + item.calories, 0);
    const newTemplate: MealTemplate = {
      ...template,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      totalCalories,
    };
    await saveTemplate(newTemplate);
    setTemplates(prev => [newTemplate, ...prev]);
    return newTemplate;
  }, []);

  const removeTemplate = useCallback(async (id: string) => {
    await deleteTemplate(id);
    setTemplates(prev => prev.filter(t => t.id !== id));
  }, []);

  const updateTemplate = useCallback(async (updated: MealTemplate) => {
    const withTotal: MealTemplate = {
      ...updated,
      totalCalories: updated.items.reduce((sum, item) => sum + item.calories, 0),
    };
    await saveTemplate(withTotal);
    setTemplates(prev => prev.map(t => t.id === withTotal.id ? withTotal : t));
  }, []);

  return {
    templates,
    loading,
    addTemplate,
    removeTemplate,
    updateTemplate,
    reload,
  };
}
