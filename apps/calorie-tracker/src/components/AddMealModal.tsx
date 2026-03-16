import { useState, useEffect } from 'react';
import type { MealEntry, MealCategory, SwissProduct, AnalysisResult, Language } from '../types';
import { MEAL_CATEGORY_LABELS } from '../types';
import { t } from '../lib/i18n';

interface Prefill {
  name?: string;
  calories?: number;
  source?: MealEntry['source'];
  imageDataUrl?: string;
  product?: SwissProduct;
  analysisResult?: AnalysisResult;
  category?: MealCategory;
  protein?: number;
  carbs?: number;
  fat?: number;
}

interface Props {
  onAdd: (entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => void;
  onClose: () => void;
  prefill?: Prefill;
  onAddFavorite?: (entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => void;
  lang?: Language;
}

const CATEGORIES: MealCategory[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const PORTION_UNITS: Array<MealEntry['portionUnit']> = ['g', 'ml', 'piece', 'portion'];

export function AddMealModal({ onAdd, onClose, prefill, onAddFavorite, lang = 'de' }: Props) {
  const [name, setName] = useState(prefill?.name ?? '');
  const [calories, setCalories] = useState(prefill?.calories?.toString() ?? '');
  const [portionGrams, setPortionGrams] = useState('');
  const [portionUnit, setPortionUnit] = useState<MealEntry['portionUnit']>('g');
  const [category, setCategory] = useState<MealCategory>(prefill?.category ?? 'snack');
  const [protein, setProtein] = useState(prefill?.protein?.toString() ?? '');
  const [carbs, setCarbs] = useState(prefill?.carbs?.toString() ?? '');
  const [fat, setFat] = useState(prefill?.fat?.toString() ?? '');
  const [addToFavorites, setAddToFavorites] = useState(false);

  const source = prefill?.source ?? 'manual';

  // Recalculate calories (and macros) when portion changes for DB products
  useEffect(() => {
    if (prefill?.product && portionGrams) {
      const g = parseFloat(portionGrams);
      if (!isNaN(g) && g > 0) {
        const p = prefill.product;
        setCalories(Math.round((p.calories_per_100g * g) / 100).toString());
        if (p.protein_per_100g !== undefined) setProtein(((p.protein_per_100g * g) / 100).toFixed(1));
        if (p.carbs_per_100g !== undefined) setCarbs(((p.carbs_per_100g * g) / 100).toFixed(1));
        if (p.fat_per_100g !== undefined) setFat(((p.fat_per_100g * g) / 100).toFixed(1));
      }
    }
  }, [portionGrams, prefill?.product]);

  // Prefill macros from analysisResult items if available
  useEffect(() => {
    if (prefill?.analysisResult && !prefill.protein) {
      const items = prefill.analysisResult.items;
      const totalProtein = items.reduce((s, i) => s + (i.protein ?? 0), 0);
      const totalCarbs = items.reduce((s, i) => s + (i.carbs ?? 0), 0);
      const totalFat = items.reduce((s, i) => s + (i.fat ?? 0), 0);
      if (totalProtein > 0) setProtein(totalProtein.toFixed(1));
      if (totalCarbs > 0) setCarbs(totalCarbs.toFixed(1));
      if (totalFat > 0) setFat(totalFat.toFixed(1));
    }
  }, [prefill?.analysisResult]);

  function buildEntry(): Omit<MealEntry, 'id' | 'date' | 'timestamp'> {
    const kcal = parseInt(calories, 10);
    return {
      name,
      calories: kcal,
      source,
      category,
      imageDataUrl: prefill?.imageDataUrl,
      productBarcode: prefill?.product?.barcode,
      portionGrams: portionGrams ? parseFloat(portionGrams) : undefined,
      portionUnit: portionGrams ? portionUnit : undefined,
      protein: protein ? parseFloat(protein) : undefined,
      carbs: carbs ? parseFloat(carbs) : undefined,
      fat: fat ? parseFloat(fat) : undefined,
    };
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const kcal = parseInt(calories, 10);
    if (!name || isNaN(kcal) || kcal <= 0) return;
    const entry = buildEntry();
    if (addToFavorites && onAddFavorite) {
      onAddFavorite(entry);
    }
    onAdd(entry);
    onClose();
  }

  const sourceBadgeMap: Record<string, { label: string; bg: string; text: string }> = {
    claude: { label: 'KI-Schätzung', bg: 'var(--accent-light, #D1FAE5)', text: 'var(--accent-dark, #047857)' },
    database: { label: 'Swiss DB', bg: 'var(--accent-light, #D1FAE5)', text: 'var(--accent-dark, #047857)' },
    manual: { label: t('manualEntry', lang), bg: 'var(--bg-secondary, #F3F2EE)', text: 'var(--muted, #A8A29E)' },
    favorite: { label: t('favorites', lang), bg: 'var(--bg-secondary, #F3F2EE)', text: 'var(--muted, #A8A29E)' },
    template: { label: t('templates', lang), bg: 'var(--bg-secondary, #F3F2EE)', text: 'var(--muted, #A8A29E)' },
  };
  const sourceBadge = sourceBadgeMap[source] ?? sourceBadgeMap.manual;

  const unitLabels: Record<NonNullable<MealEntry['portionUnit']>, string> = {
    g: t('g', lang),
    ml: t('ml', lang),
    piece: t('piece', lang),
    portion: t('portionUnit', lang),
  };

  const inputBase: React.CSSProperties = {
    backgroundColor: 'var(--card, #FFFFFF)',
    border: '1.5px solid var(--border, #E7E5E4)',
    color: 'var(--dark, #1C1917)',
    borderRadius: 12,
    fontSize: 14,
    width: '100%',
    padding: '12px 14px',
    outline: 'none',
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    transition: 'border-color 0.15s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    color: 'var(--muted, #A8A29E)',
    marginBottom: 6,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ backgroundColor: 'var(--overlay, rgba(28,25,23,0.4))' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg, #FAFAF7)',
          borderRadius: '24px 24px 0 0',
          boxShadow: '0 -4px 40px rgba(0,0,0,0.14)',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div
            style={{
              width: 36,
              height: 4,
              borderRadius: 100,
              backgroundColor: 'var(--muted-light, #D6D3D1)',
            }}
          />
        </div>

        <div className="px-5 pb-8 pt-2">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <h2
                className="text-xl font-bold"
                style={{ color: 'var(--dark, #1C1917)' }}
              >
                {t('addMeal', lang)}
              </h2>
              <span
                className="inline-block text-xs font-semibold px-2.5 py-1"
                style={{
                  backgroundColor: sourceBadge.bg,
                  color: sourceBadge.text,
                  borderRadius: 100,
                }}
              >
                {sourceBadge.label}
              </span>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="flex items-center justify-center transition-all hover:opacity-70 active:scale-95"
              style={{
                width: 32,
                height: 32,
                backgroundColor: 'var(--bg-secondary, #F3F2EE)',
                color: 'var(--muted, #A8A29E)',
                borderRadius: 100,
                border: 'none',
              }}
              aria-label="Schliessen"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Image preview */}
          {prefill?.imageDataUrl && (
            <img
              src={prefill.imageDataUrl}
              alt="Mahlzeit"
              className="w-full h-36 object-cover mb-5"
              style={{ borderRadius: 16 }}
            />
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category selector — 4 equal buttons */}
            <div>
              <label style={labelStyle}>{t('category', lang)}</label>
              <div className="grid grid-cols-4 gap-2">
                {CATEGORIES.map(cat => {
                  const isActive = category === cat;
                  const catLabel = MEAL_CATEGORY_LABELS[lang]?.[cat] ?? MEAL_CATEGORY_LABELS.de[cat];
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="py-2.5 px-1 text-xs font-semibold transition-all text-center"
                      style={{
                        borderRadius: 10,
                        backgroundColor: isActive ? 'var(--accent, #059669)' : 'var(--bg-secondary, #F3F2EE)',
                        color: isActive ? '#FFFFFF' : 'var(--muted, #A8A29E)',
                        border: 'none',
                        boxShadow: isActive ? '0 1px 4px rgba(5,150,105,0.3)' : 'none',
                      }}
                    >
                      {catLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Name */}
            <div>
              <label style={labelStyle}>{t('name', lang)}</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="z.B. Zürcher Geschnetzeltes"
                required
                style={inputBase}
              />
            </div>

            {/* Portion — DB product */}
            {prefill?.product && (
              <div>
                <label style={labelStyle}>{t('portionG', lang)}</label>
                <input
                  type="number"
                  value={portionGrams}
                  onChange={e => setPortionGrams(e.target.value)}
                  placeholder={`Standard: ${prefill.product.serving_size_g ?? 100}g`}
                  style={inputBase}
                />
                <p className="text-xs mt-1.5" style={{ color: 'var(--muted, #A8A29E)' }}>
                  {prefill.product.calories_per_100g} kcal / 100g
                  {prefill.product.protein_per_100g !== undefined && ` · P ${prefill.product.protein_per_100g}g`}
                  {prefill.product.carbs_per_100g !== undefined && ` K ${prefill.product.carbs_per_100g}g`}
                  {prefill.product.fat_per_100g !== undefined && ` F ${prefill.product.fat_per_100g}g`}
                </p>
              </div>
            )}

            {/* Calories */}
            <div>
              <label style={labelStyle}>{t('calories', lang)} (kcal)</label>
              <input
                type="number"
                value={calories}
                onChange={e => setCalories(e.target.value)}
                placeholder="0"
                required
                min={1}
                style={inputBase}
              />
            </div>

            {/* Macros — 3 in a row, colored left border */}
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label style={{ ...labelStyle, marginBottom: 0 }}>Makros (g)</label>
                <span className="text-xs" style={{ color: 'var(--muted, #A8A29E)' }}>optional</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {[
                  { label: t('protein', lang), value: protein, set: setProtein, borderColor: 'var(--protein, #6366F1)', labelColor: 'var(--protein, #6366F1)' },
                  { label: t('carbs', lang), value: carbs, set: setCarbs, borderColor: 'var(--carbs, #F59E0B)', labelColor: 'var(--carbs, #F59E0B)' },
                  { label: t('fat', lang), value: fat, set: setFat, borderColor: 'var(--fat, #EC4899)', labelColor: 'var(--fat, #EC4899)' },
                ].map(macro => (
                  <div key={macro.label}>
                    <label
                      className="block text-xs font-bold mb-1"
                      style={{ color: macro.labelColor }}
                    >
                      {macro.label}
                    </label>
                    <input
                      type="number"
                      value={macro.value}
                      onChange={e => macro.set(e.target.value)}
                      placeholder="0"
                      min={0}
                      step="0.1"
                      style={{
                        ...inputBase,
                        borderLeft: `3px solid ${macro.borderColor}`,
                        paddingLeft: 10,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Portion — manual / non-product */}
            {!prefill?.product && (
              <div>
                <label style={labelStyle}>{t('portion', lang)}</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    value={portionGrams}
                    onChange={e => setPortionGrams(e.target.value)}
                    placeholder="0"
                    min={0}
                    style={{ ...inputBase, flex: 1 }}
                  />
                  {/* Unit pills */}
                  <div
                    className="flex shrink-0 p-0.5"
                    style={{
                      backgroundColor: 'var(--bg-secondary, #F3F2EE)',
                      borderRadius: 12,
                      border: '1px solid var(--border, #E7E5E4)',
                    }}
                  >
                    {PORTION_UNITS.map(u => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setPortionUnit(u)}
                        className="px-2.5 py-1.5 text-xs font-semibold transition-all"
                        style={{
                          borderRadius: 10,
                          backgroundColor: portionUnit === u ? 'var(--card, #FFFFFF)' : 'transparent',
                          color: portionUnit === u ? 'var(--dark, #1C1917)' : 'var(--muted, #A8A29E)',
                          boxShadow: portionUnit === u ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                          border: 'none',
                        }}
                      >
                        {unitLabels[u!]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analysis disclaimer */}
            {prefill?.analysisResult && (
              <div
                className="rounded-xl p-3.5"
                style={{
                  backgroundColor: 'var(--card, #FFFFFF)',
                  border: '1px solid var(--border, #E7E5E4)',
                }}
              >
                <p className="text-xs leading-relaxed" style={{ color: 'var(--muted, #A8A29E)' }}>
                  {prefill.analysisResult.disclaimer}
                </p>
              </div>
            )}

            {/* Add to favorites toggle */}
            {onAddFavorite && (
              <button
                type="button"
                onClick={() => setAddToFavorites(v => !v)}
                className="flex items-center gap-3 w-full cursor-pointer select-none"
                style={{ background: 'none', border: 'none', padding: 0 }}
              >
                {/* Checkbox */}
                <span
                  className="flex items-center justify-center shrink-0 transition-all"
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 6,
                    backgroundColor: addToFavorites ? 'var(--accent, #059669)' : 'var(--card, #FFFFFF)',
                    border: addToFavorites ? '1.5px solid var(--accent, #059669)' : '1.5px solid var(--border, #E7E5E4)',
                  }}
                >
                  {addToFavorites && (
                    <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                      <path d="M1 4L3.5 6.5L9 1" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span className="text-sm font-medium" style={{ color: 'var(--dark-secondary, #44403C)' }}>
                  {t('addToFavorites', lang)}
                </span>
              </button>
            )}

            {/* Submit CTA */}
            <button
              type="submit"
              className="w-full font-bold text-sm transition-all hover:opacity-90 active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--accent, #059669)',
                color: '#FFFFFF',
                borderRadius: 14,
                height: 52,
                border: 'none',
                fontSize: 15,
                fontWeight: 700,
                boxShadow: '0 2px 12px rgba(5,150,105,0.3)',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
              }}
            >
              {t('addToLog', lang)}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
