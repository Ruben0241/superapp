import { useState } from 'react';
import { useProductSearch } from '../hooks/useProductSearch';
import { AddMealModal } from './AddMealModal';
import { BarcodeScanner } from './BarcodeScanner';
import type { MealEntry, SwissProduct, Language } from '../types';
import { t } from '../lib/i18n';

interface Props {
  onAddMeal: (entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => void;
  dbStatus: 'idle' | 'seeding' | 'done' | 'error' | 'unavailable';
  seedProgress: number;
  lang?: Language;
}

export function ProductSearch({ onAddMeal, dbStatus, seedProgress, lang = 'de' }: Props) {
  const { query, setQuery, results, loading } = useProductSearch();
  const [selectedProduct, setSelectedProduct] = useState<SwissProduct | null>(null);
  const [showScanner, setShowScanner] = useState(false);

  function handleBarcodeScan(barcode: string) {
    setShowScanner(false);
    setQuery(barcode);
  }

  return (
    <div className="space-y-3">
      {/* DB loading — thin progress bar at top, no text box */}
      {dbStatus === 'seeding' && (
        <div
          className="overflow-hidden"
          style={{
            height: 3,
            backgroundColor: 'var(--border-light, #F5F5F4)',
            borderRadius: 100,
            marginBottom: 4,
          }}
        >
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${seedProgress}%`,
              backgroundColor: 'var(--accent, #059669)',
              borderRadius: 100,
            }}
          />
        </div>
      )}

      {/* DB unavailable */}
      {dbStatus === 'unavailable' && (
        <div
          className="rounded-xl p-3.5"
          style={{
            backgroundColor: 'var(--danger-light, #FEE2E2)',
            border: '1px solid #FECACA',
          }}
        >
          <p className="text-xs" style={{ color: 'var(--danger, #DC2626)' }}>
            {t('dbUnavailable', lang)}
          </p>
        </div>
      )}

      {/* Search row */}
      <div className="flex gap-2.5 items-center">
        {/* Search input */}
        <div
          className="relative flex-1"
          style={{
            backgroundColor: 'var(--card, #FFFFFF)',
            border: '1.5px solid var(--border, #E7E5E4)',
            borderRadius: 16,
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          }}
        >
          {/* Magnifying glass */}
          <div
            className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--muted, #A8A29E)' }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>

          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder', lang)}
            className="w-full pl-11 pr-4 py-3.5 text-sm outline-none bg-transparent font-medium"
            style={{ color: 'var(--dark, #1C1917)' }}
            disabled={dbStatus === 'seeding'}
          />

          {/* Spinner inside input on right when loading */}
          {loading && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
              <div
                className="w-4 h-4 rounded-full border-2 animate-spin"
                style={{
                  borderColor: 'var(--border, #E7E5E4)',
                  borderTopColor: 'var(--accent, #059669)',
                }}
              />
            </div>
          )}
        </div>

        {/* Barcode scanner button */}
        <button
          onClick={() => setShowScanner(true)}
          disabled={dbStatus === 'seeding'}
          className="flex items-center justify-center shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-40"
          style={{
            width: 48,
            height: 48,
            backgroundColor: 'var(--accent-light, #D1FAE5)',
            color: 'var(--accent-dark, #047857)',
            borderRadius: 14,
            border: '1.5px solid var(--accent-light, #D1FAE5)',
          }}
          title={t('scanBarcode', lang)}
          aria-label={t('scanBarcode', lang)}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9V5a2 2 0 0 1 2-2h4M3 15v4a2 2 0 0 0 2 2h4M15 3h4a2 2 0 0 1 2 2v4M15 21h4a2 2 0 0 0 2-2v-4" />
            <line x1="7" y1="8" x2="7" y2="16" />
            <line x1="10" y1="8" x2="10" y2="16" />
            <line x1="13" y1="8" x2="13" y2="16" />
            <line x1="16" y1="8" x2="16" y2="16" />
          </svg>
        </button>
      </div>

      {/* Results — each in its own white card */}
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map(product => (
            <button
              key={product.barcode}
              onClick={() => setSelectedProduct(product)}
              className="w-full text-left transition-all active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--card, #FFFFFF)',
                border: '1px solid var(--border, #E7E5E4)',
                borderRadius: 16,
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                padding: '14px 16px',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                {/* Left: name, brand, macro pills */}
                <div className="flex-1 min-w-0">
                  <p
                    className="font-semibold text-sm leading-snug truncate"
                    style={{ color: 'var(--dark, #1C1917)' }}
                  >
                    {product.name}
                  </p>
                  {product.brand && (
                    <p
                      className="text-xs truncate mt-0.5"
                      style={{ color: 'var(--muted, #A8A29E)' }}
                    >
                      {product.brand}
                    </p>
                  )}
                  {/* Macro pills */}
                  {(product.protein_per_100g !== undefined ||
                    product.carbs_per_100g !== undefined ||
                    product.fat_per_100g !== undefined) && (
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      {product.protein_per_100g !== undefined && (
                        <span
                          className="inline-flex items-center text-xs font-semibold px-2 py-0.5"
                          style={{
                            backgroundColor: 'rgba(99,102,241,0.1)',
                            color: 'var(--protein, #6366F1)',
                            borderRadius: 100,
                          }}
                        >
                          P {product.protein_per_100g}g
                        </span>
                      )}
                      {product.carbs_per_100g !== undefined && (
                        <span
                          className="inline-flex items-center text-xs font-semibold px-2 py-0.5"
                          style={{
                            backgroundColor: 'rgba(245,158,11,0.1)',
                            color: 'var(--carbs, #F59E0B)',
                            borderRadius: 100,
                          }}
                        >
                          K {product.carbs_per_100g}g
                        </span>
                      )}
                      {product.fat_per_100g !== undefined && (
                        <span
                          className="inline-flex items-center text-xs font-semibold px-2 py-0.5"
                          style={{
                            backgroundColor: 'rgba(236,72,153,0.1)',
                            color: 'var(--fat, #EC4899)',
                            borderRadius: 100,
                          }}
                        >
                          F {product.fat_per_100g}g
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Right: calorie number */}
                <div className="text-right shrink-0">
                  <p
                    className="font-bold text-xl leading-none"
                    style={{ color: 'var(--dark, #1C1917)' }}
                  >
                    {product.calories_per_100g}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: 'var(--muted, #A8A29E)' }}
                  >
                    kcal/100g
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {query && !loading && results.length === 0 && dbStatus === 'done' && (
        <div className="py-14 flex flex-col items-center gap-3 text-center">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--muted-light, #D6D3D1)' }}>
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <p className="text-sm" style={{ color: 'var(--muted, #A8A29E)' }}>
            {t('noProductsFound', lang)}
          </p>
        </div>
      )}

      {/* Add Meal Modal */}
      {selectedProduct && (
        <AddMealModal
          lang={lang}
          onAdd={onAddMeal}
          onClose={() => setSelectedProduct(null)}
          prefill={{
            name: `${selectedProduct.name}${selectedProduct.brand ? ` (${selectedProduct.brand})` : ''}`,
            calories: Math.round((selectedProduct.calories_per_100g * (selectedProduct.serving_size_g ?? 100)) / 100),
            source: 'database',
            product: selectedProduct,
          }}
        />
      )}

      {/* Barcode Scanner */}
      {showScanner && (
        <BarcodeScanner
          lang={lang}
          onScan={handleBarcodeScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
