import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ImageAnalyzer } from '../components/ImageAnalyzer';
import { ProductSearch } from '../components/ProductSearch';
import { AddMealModal } from '../components/AddMealModal';
import { FavoritesList } from '../components/FavoritesList';
import { MealTemplates } from '../components/MealTemplates';
import { useMealLog } from '../hooks/useMealLog';
import { useFavorites } from '../hooks/useFavorites';
import { useI18n } from '../hooks/useI18n';
import { seedProductsIfEmpty } from '../lib/db';
import type { SeedStatus } from '../lib/db';
import type { MealEntry, MealTemplate, MealCategory, FavoriteItem } from '../types';

type Tab = 'search' | 'photo' | 'favorites' | 'templates';

export function LogMealPage() {
  const navigate = useNavigate();
  const { addMeal } = useMealLog();
  const { addFavorite } = useFavorites();
  const { t, language } = useI18n();

  const [activeTab, setActiveTab] = useState<Tab>('search');
  const [dbStatus, setDbStatus] = useState<SeedStatus>('idle');
  const [seedProgress, setSeedProgress] = useState(0);
  const [showManualModal, setShowManualModal] = useState(false);

  useEffect(() => {
    setDbStatus('seeding');
    seedProductsIfEmpty(pct => setSeedProgress(pct))
      .then(status => setDbStatus(status));
  }, []);

  function handleAddMeal(entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) {
    addMeal(entry);
    navigate('/');
  }

  function handleAddFavorite(fav: Omit<FavoriteItem, 'id' | 'addedAt'>) {
    addFavorite(fav);
  }

  function handleApplyTemplate(items: MealTemplate['items'], category: MealCategory) {
    for (const item of items) {
      addMeal({
        name: item.name,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fiber: item.fiber,
        portionGrams: item.portionGrams,
        category,
        source: 'template',
      });
    }
    navigate('/');
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'search', label: t('searchProduct') },
    { id: 'photo', label: t('analyzePhoto') },
    { id: 'favorites', label: t('favorites') },
    { id: 'templates', label: t('templates') },
  ];

  return (
    <div
      className="min-h-screen pb-28"
      style={{ backgroundColor: 'var(--bg, #FAFAF7)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Header */}
      <div className="px-5 pt-12 pb-4 flex items-center gap-3">
        <button
          onClick={() => navigate('/')}
          className="w-9 h-9 flex items-center justify-center transition-all active:scale-95"
          style={{
            backgroundColor: 'var(--card, #FFFFFF)',
            border: '1px solid var(--border, #E7E5E4)',
            color: 'var(--dark, #1C1917)',
            borderRadius: 100,
            boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
          }}
          aria-label="Zurück"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1
          className="text-xl font-bold"
          style={{ color: 'var(--dark, #1C1917)' }}
        >
          {t('addMeal')}
        </h1>
      </div>

      {/* Tab bar — segmented control */}
      <div className="mx-5 mb-5">
        <div
          className="flex p-1"
          style={{
            backgroundColor: 'var(--bg-secondary, #F3F2EE)',
            borderRadius: 12,
            height: 48,
          }}
        >
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 flex items-center justify-center text-xs font-semibold transition-all whitespace-nowrap"
              style={{
                borderRadius: 10,
                backgroundColor: activeTab === tab.id ? 'var(--accent, #059669)' : 'transparent',
                color: activeTab === tab.id ? '#FFFFFF' : 'var(--muted, #A8A29E)',
                boxShadow: activeTab === tab.id ? '0 1px 3px rgba(5,150,105,0.25)' : 'none',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="px-5">
        {activeTab === 'search' && (
          <ProductSearch
            onAddMeal={handleAddMeal}
            dbStatus={dbStatus}
            seedProgress={seedProgress}
            lang={language}
          />
        )}
        {activeTab === 'photo' && (
          <ImageAnalyzer onAddMeal={handleAddMeal} lang={language} />
        )}
        {activeTab === 'favorites' && (
          <FavoritesList onAddMeal={handleAddMeal} lang={language} />
        )}
        {activeTab === 'templates' && (
          <MealTemplates onApplyTemplate={handleApplyTemplate} lang={language} />
        )}

        {/* Manual Entry */}
        <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--border, #E7E5E4)' }}>
          <button
            onClick={() => setShowManualModal(true)}
            className="w-full py-3.5 text-sm font-semibold transition-all active:scale-98 flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'transparent',
              border: '1.5px dashed var(--border, #E7E5E4)',
              color: 'var(--muted, #A8A29E)',
              borderRadius: 14,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {t('manualEntry')}
          </button>
        </div>
      </div>

      {showManualModal && (
        <AddMealModal
          onAdd={handleAddMeal}
          onClose={() => setShowManualModal(false)}
          prefill={{ source: 'manual' }}
          onAddFavorite={handleAddFavorite}
          lang={language}
        />
      )}
    </div>
  );
}
