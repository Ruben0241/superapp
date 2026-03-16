import { useState, useEffect, useCallback } from 'react';
import type { FavoriteItem } from '../types';
import { getAllFavorites, saveFavorite, deleteFavorite } from '../lib/db';

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const all = await getAllFavorites();
      // Sort by most recently added
      all.sort((a, b) => b.addedAt - a.addedAt);
      setFavorites(all);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const addFavorite = useCallback(async (item: Omit<FavoriteItem, 'id' | 'addedAt'>) => {
    const favorite: FavoriteItem = {
      ...item,
      id: crypto.randomUUID(),
      addedAt: Date.now(),
    };
    await saveFavorite(favorite);
    setFavorites(prev => [favorite, ...prev]);
    return favorite;
  }, []);

  const removeFavorite = useCallback(async (id: string) => {
    await deleteFavorite(id);
    setFavorites(prev => prev.filter(f => f.id !== id));
  }, []);

  const isFavorite = useCallback((name: string): boolean => {
    return favorites.some(f => f.name === name);
  }, [favorites]);

  const getFavoriteByName = useCallback((name: string): FavoriteItem | undefined => {
    return favorites.find(f => f.name === name);
  }, [favorites]);

  return {
    favorites,
    loading,
    addFavorite,
    removeFavorite,
    isFavorite,
    getFavoriteByName,
    reload,
  };
}
