import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useCalorieAnalysis } from '../hooks/useCalorieAnalysis';
import { fileToDataUrl } from '../lib/imageUtils';
import { AddMealModal } from './AddMealModal';
import type { MealEntry, Language } from '../types';
import { t } from '../lib/i18n';

interface Props {
  onAddMeal: (entry: Omit<MealEntry, 'id' | 'date' | 'timestamp'>) => void;
  lang?: Language;
}

export function ImageAnalyzer({ onAddMeal, lang = 'de' }: Props) {
  const { state, result, error, analyze, reset } = useCalorieAnalysis();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);

  const onDrop = useCallback(async (files: File[]) => {
    if (!files[0]) return;
    const dataUrl = await fileToDataUrl(files[0]);
    setPreviewUrl(dataUrl);
    await analyze(files[0]);
  }, [analyze]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxFiles: 1,
    disabled: state === 'loading',
  });

  const confidenceConfig = {
    high: { text: t('highConfidence', lang), color: 'var(--accent, #059669)', bg: 'var(--accent-light, #D1FAE5)' },
    medium: { text: t('mediumConfidence', lang), color: 'var(--carbs, #F59E0B)', bg: 'rgba(245,158,11,0.1)' },
    low: { text: t('lowConfidence', lang), color: 'var(--danger, #DC2626)', bg: 'var(--danger-light, #FEE2E2)' },
  };

  // Compute aggregate macros from items
  const totalProtein = result?.items.reduce((s, i) => s + (i.protein ?? 0), 0) ?? 0;
  const totalCarbs = result?.items.reduce((s, i) => s + (i.carbs ?? 0), 0) ?? 0;
  const totalFat = result?.items.reduce((s, i) => s + (i.fat ?? 0), 0) ?? 0;
  const hasMacros = totalProtein > 0 || totalCarbs > 0 || totalFat > 0;

  return (
    <div className="space-y-4" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Upload / drop zone */}
      <div
        {...getRootProps()}
        className="text-center cursor-pointer transition-all"
        style={{
          border: `2px dashed ${isDragActive ? 'var(--accent, #059669)' : 'var(--border, #E7E5E4)'}`,
          backgroundColor: isDragActive ? 'var(--accent-light, #D1FAE5)' : 'var(--card, #FFFFFF)',
          borderRadius: 20,
          minHeight: 200,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1.5rem',
          transition: 'all 0.2s ease',
        }}
      >
        <input {...getInputProps()} />

        {state === 'loading' ? (
          /* Pulsing shimmer animation */
          <div className="flex flex-col items-center gap-4 w-full">
            <div
              className="w-full rounded-xl"
              style={{
                height: 12,
                background: 'linear-gradient(90deg, var(--bg-secondary, #F3F2EE) 25%, var(--border-light, #F5F5F4) 50%, var(--bg-secondary, #F3F2EE) 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.4s ease-in-out infinite',
                maxWidth: 220,
              }}
            />
            <div
              className="w-full rounded-xl"
              style={{
                height: 12,
                background: 'linear-gradient(90deg, var(--bg-secondary, #F3F2EE) 25%, var(--border-light, #F5F5F4) 50%, var(--bg-secondary, #F3F2EE) 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.4s ease-in-out infinite 0.2s',
                maxWidth: 160,
              }}
            />
            <div
              className="w-full rounded-xl"
              style={{
                height: 12,
                background: 'linear-gradient(90deg, var(--bg-secondary, #F3F2EE) 25%, var(--border-light, #F5F5F4) 50%, var(--bg-secondary, #F3F2EE) 75%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 1.4s ease-in-out infinite 0.4s',
                maxWidth: 180,
              }}
            />
            <p className="text-sm font-medium mt-1" style={{ color: 'var(--muted, #A8A29E)' }}>
              {t('analyzing', lang)}
            </p>
          </div>
        ) : previewUrl ? (
          <img
            src={previewUrl}
            alt="Vorschau"
            className="mx-auto object-contain"
            style={{ maxHeight: 176, borderRadius: 12 }}
          />
        ) : (
          <div className="flex flex-col items-center gap-2">
            {/* Camera icon */}
            <div
              className="flex items-center justify-center mx-auto mb-2"
              style={{
                width: 60,
                height: 60,
                borderRadius: 18,
                backgroundColor: 'var(--bg-secondary, #F3F2EE)',
              }}
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--muted, #A8A29E)' }}>
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <p className="font-semibold text-sm" style={{ color: 'var(--dark, #1C1917)' }}>
              {t('uploadPhoto', lang)}
            </p>
            <p className="text-sm" style={{ color: 'var(--muted, #A8A29E)' }}>
              {t('dragDrop', lang)}
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--muted-light, #D6D3D1)' }}>
              JPEG, PNG, WebP
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div
          className="rounded-xl p-4 flex items-start gap-3"
          style={{
            backgroundColor: 'var(--danger-light, #FEE2E2)',
            border: '1px solid #FECACA',
          }}
        >
          <svg className="shrink-0 mt-0.5" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--danger, #DC2626)' }}>
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-sm" style={{ color: 'var(--danger, #DC2626)' }}>{error}</p>
        </div>
      )}

      {/* Result card */}
      {result && state === 'success' && (
        <div
          className="overflow-hidden"
          style={{
            backgroundColor: 'var(--card, #FFFFFF)',
            border: '1px solid var(--border, #E7E5E4)',
            borderRadius: 20,
            boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
          }}
        >
          {/* Top: large calorie number + confidence badge */}
          <div
            className="px-5 py-5"
            style={{ backgroundColor: 'var(--dark, #1C1917)' }}
          >
            <div className="flex items-start justify-between mb-1">
              <div>
                <p
                  className="text-xs mb-1.5 font-medium"
                  style={{ color: 'var(--muted, #A8A29E)' }}
                >
                  {t('estimatedCalories', lang)}
                </p>
                <div className="flex items-baseline gap-2">
                  <span
                    className="font-bold"
                    style={{ fontSize: 40, lineHeight: 1, color: '#FFFFFF' }}
                  >
                    {result.estimatedCalories}
                  </span>
                  <span className="text-sm" style={{ color: 'var(--muted, #A8A29E)' }}>kcal</span>
                </div>
              </div>

              {/* Confidence badge */}
              {(() => {
                const conf = confidenceConfig[result.confidence];
                return (
                  <span
                    className="text-xs font-bold px-2.5 py-1"
                    style={{
                      backgroundColor: conf.bg,
                      color: conf.color,
                      borderRadius: 100,
                    }}
                  >
                    {conf.text}
                  </span>
                );
              })()}
            </div>
            <p className="text-sm mt-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
              {result.description}
            </p>
          </div>

          {/* Macro row */}
          {hasMacros && (
            <div
              className="grid grid-cols-3"
              style={{ borderBottom: '1px solid var(--border, #E7E5E4)' }}
            >
              {[
                { value: totalProtein, label: t('protein', lang), color: 'var(--protein, #6366F1)', show: totalProtein > 0 },
                { value: totalCarbs, label: t('carbs', lang), color: 'var(--carbs, #F59E0B)', show: totalCarbs > 0 },
                { value: totalFat, label: t('fat', lang), color: 'var(--fat, #EC4899)', show: totalFat > 0 },
              ].map((macro, i) => (
                <div
                  key={i}
                  className="py-3 text-center"
                  style={{ borderRight: i < 2 ? '1px solid var(--border, #E7E5E4)' : undefined }}
                >
                  <p className="font-bold text-sm" style={{ color: macro.color }}>
                    {Math.round(macro.value)}g
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted, #A8A29E)' }}>
                    {macro.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Itemized list */}
          <div className="px-5 py-4 space-y-3">
            {result.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <span
                  className="text-sm flex-1 min-w-0 truncate"
                  style={{ color: 'var(--dark, #1C1917)' }}
                >
                  {item.name}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  {(item.protein !== undefined || item.carbs !== undefined || item.fat !== undefined) && (
                    <span className="text-xs" style={{ color: 'var(--muted, #A8A29E)' }}>
                      {item.protein !== undefined && `P${Math.round(item.protein)}g`}
                      {item.carbs !== undefined && ` K${Math.round(item.carbs)}g`}
                      {item.fat !== undefined && ` F${Math.round(item.fat)}g`}
                    </span>
                  )}
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'var(--dark, #1C1917)' }}
                  >
                    {item.calories} kcal
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div
            className="px-5 py-4 flex gap-2.5"
            style={{ borderTop: '1px solid var(--border, #E7E5E4)' }}
          >
            {/* Primary: add */}
            <button
              onClick={() => setShowModal(true)}
              className="flex-1 font-bold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--accent, #059669)',
                color: '#FFFFFF',
                borderRadius: 14,
                height: 48,
                border: 'none',
                boxShadow: '0 2px 8px rgba(5,150,105,0.25)',
              }}
            >
              {t('addToLogBtn', lang)}
            </button>

            {/* Secondary: new analysis */}
            <button
              onClick={() => { reset(); setPreviewUrl(null); }}
              className="px-4 font-semibold text-sm transition-all hover:opacity-70 active:scale-[0.98]"
              style={{
                backgroundColor: 'var(--bg-secondary, #F3F2EE)',
                color: 'var(--dark-secondary, #44403C)',
                borderRadius: 14,
                height: 48,
                border: '1px solid var(--border, #E7E5E4)',
              }}
            >
              {t('newAnalysis', lang)}
            </button>
          </div>
        </div>
      )}

      {showModal && result && (
        <AddMealModal
          lang={lang}
          onAdd={onAddMeal}
          onClose={() => setShowModal(false)}
          prefill={{
            name: result.description,
            calories: result.estimatedCalories,
            source: 'claude',
            imageDataUrl: previewUrl ?? undefined,
            analysisResult: result,
          }}
        />
      )}

      <style>{`
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
