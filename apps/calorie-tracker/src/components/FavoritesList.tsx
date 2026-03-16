import { useFavorites } from '../hooks/useFavorites';
import type { MealEntry, Language } from '../types';
import { t } from '../lib/i18n';

interface Props {
  onAddMeal: (entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => void;
  lang?: Language;
}

export function FavoritesList({ onAddMeal, lang = 'de' }: Props) {
  const { favorites, removeFavorite } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-14 text-center">
        <div
          className="flex items-center justify-center mx-auto"
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            backgroundColor: 'var(--bg-secondary, #F3F2EE)',
            border: '1px solid var(--border, #E7E5E4)',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--muted-light, #D6D3D1)' }}>
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
        <p className="text-sm" style={{ color: 'var(--muted, #A8A29E)' }}>
          {t('noFavorites', lang)}
        </p>
      </div>
    );
  }

  function handleAdd(favId: string) {
    const fav = favorites.find(f => f.id === favId);
    if (!fav) return;
    onAddMeal({
      name: fav.name,
      calories: fav.calories,
      protein: fav.protein,
      carbs: fav.carbs,
      fat: fav.fat,
      fiber: fav.fiber,
      portionGrams: fav.portionGrams,
      portionUnit: fav.portionUnit,
      productBarcode: fav.productBarcode,
      category: fav.category,
      source: 'favorite',
    });
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--card, #FFFFFF)',
        border: '1px solid var(--border, #E7E5E4)',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {favorites.map((fav, i) => (
        <div
          key={fav.id}
          className="flex items-center gap-3 px-4 py-3.5"
          style={{
            borderTop: i > 0 ? '1px solid var(--border-light, #F5F5F4)' : undefined,
          }}
        >
          {/* Info */}
          <div className="flex-1 min-w-0">
            <p
              className="font-semibold text-sm truncate"
              style={{ color: 'var(--dark, #1C1917)' }}
            >
              {fav.name}
            </p>
            <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
              <span
                className="text-sm font-bold"
                style={{ color: 'var(--dark, #1C1917)' }}
              >
                {fav.calories} {t('kcal', lang)}
              </span>
              {fav.portionGrams && (
                <span className="text-xs" style={{ color: 'var(--muted, #A8A29E)' }}>
                  {fav.portionGrams}{fav.portionUnit === 'ml' ? t('ml', lang) : t('g', lang)}
                </span>
              )}
              {(fav.protein !== undefined || fav.carbs !== undefined || fav.fat !== undefined) && (
                <div className="flex items-center gap-1.5 mt-0.5">
                  {fav.protein !== undefined && (
                    <span className="text-xs font-medium" style={{ color: 'var(--protein, #6366F1)' }}>
                      P {fav.protein}g
                    </span>
                  )}
                  {fav.carbs !== undefined && (
                    <span className="text-xs font-medium" style={{ color: 'var(--carbs, #F59E0B)' }}>
                      K {fav.carbs}g
                    </span>
                  )}
                  {fav.fat !== undefined && (
                    <span className="text-xs font-medium" style={{ color: 'var(--fat, #EC4899)' }}>
                      F {fav.fat}g
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Delete button — muted X */}
          <button
            onClick={() => removeFavorite(fav.id)}
            className="flex items-center justify-center shrink-0 transition-all hover:opacity-60 active:scale-90"
            style={{
              width: 28,
              height: 28,
              color: 'var(--muted-light, #D6D3D1)',
              background: 'none',
              border: 'none',
            }}
            title={t('removeFavorite', lang)}
            aria-label={t('removeFavorite', lang)}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          {/* Quick-add button — accent green circle with + */}
          <button
            onClick={() => handleAdd(fav.id)}
            className="flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-90"
            style={{
              width: 34,
              height: 34,
              backgroundColor: 'var(--accent, #059669)',
              color: '#FFFFFF',
              borderRadius: 100,
              border: 'none',
              boxShadow: '0 2px 6px rgba(5,150,105,0.3)',
            }}
            title={t('addToLog', lang)}
            aria-label={t('addToLog', lang)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
