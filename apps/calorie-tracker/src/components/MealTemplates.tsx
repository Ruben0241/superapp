import { useTemplates } from '../hooks/useTemplates';
import type { MealTemplate, MealCategory, Language } from '../types';
import { MEAL_CATEGORY_LABELS } from '../types';
import { t } from '../lib/i18n';

interface Props {
  onApplyTemplate: (items: MealTemplate['items'], category: MealCategory) => void;
  lang?: Language;
}

export function MealTemplates({ onApplyTemplate, lang = 'de' }: Props) {
  const { templates, removeTemplate } = useTemplates();

  if (templates.length === 0) {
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        <p className="text-sm" style={{ color: 'var(--muted, #A8A29E)' }}>
          {t('noTemplates', lang)}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {templates.map(template => {
        const categoryLabel =
          MEAL_CATEGORY_LABELS[lang]?.[template.category] ??
          MEAL_CATEGORY_LABELS.de[template.category];

        return (
          <div
            key={template.id}
            style={{
              backgroundColor: 'var(--card, #FFFFFF)',
              border: '1px solid var(--border, #E7E5E4)',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}
          >
            {/* Header */}
            <div className="px-4 pt-4 pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p
                    className="font-semibold text-sm truncate"
                    style={{ color: 'var(--dark, #1C1917)' }}
                  >
                    {template.name}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span
                      className="font-bold text-sm"
                      style={{ color: 'var(--dark, #1C1917)' }}
                    >
                      {template.totalCalories} {t('kcal', lang)}
                    </span>
                    {/* Category pill */}
                    <span
                      className="text-xs font-semibold px-2.5 py-0.5"
                      style={{
                        backgroundColor: 'var(--accent-light, #D1FAE5)',
                        color: 'var(--accent-dark, #047857)',
                        borderRadius: 100,
                      }}
                    >
                      {categoryLabel}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--muted, #A8A29E)' }}>
                      {template.items.length} {template.items.length === 1 ? 'Item' : 'Items'}
                    </span>
                  </div>
                </div>

                {/* Delete */}
                <button
                  onClick={() => removeTemplate(template.id)}
                  className="flex items-center justify-center shrink-0 transition-all hover:opacity-60 active:scale-90 mt-0.5"
                  style={{
                    width: 28,
                    height: 28,
                    color: 'var(--muted-light, #D6D3D1)',
                    background: 'none',
                    border: 'none',
                  }}
                  title={t('delete', lang)}
                  aria-label={t('delete', lang)}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Items preview */}
              {template.items.length > 0 && (
                <div
                  className="mt-3 px-3 py-2.5 space-y-2"
                  style={{
                    backgroundColor: 'var(--bg-secondary, #F3F2EE)',
                    borderRadius: 12,
                  }}
                >
                  {template.items.slice(0, 3).map((item, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <span
                        className="text-xs truncate"
                        style={{ color: 'var(--dark-secondary, #44403C)' }}
                      >
                        {item.name}
                      </span>
                      <span
                        className="text-xs font-semibold ml-3 shrink-0"
                        style={{ color: 'var(--muted, #A8A29E)' }}
                      >
                        {item.calories} kcal
                      </span>
                    </div>
                  ))}
                  {template.items.length > 3 && (
                    <p className="text-xs" style={{ color: 'var(--muted, #A8A29E)' }}>
                      +{template.items.length - 3} mehr
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Use button — accent green, full width within card */}
            <div className="px-4 pb-4">
              <button
                onClick={() => onApplyTemplate(template.items, template.category)}
                className="w-full font-bold text-sm transition-all hover:opacity-90 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--accent, #059669)',
                  color: '#FFFFFF',
                  borderRadius: 12,
                  height: 44,
                  border: 'none',
                  boxShadow: '0 2px 8px rgba(5,150,105,0.2)',
                }}
              >
                {t('useTemplate', lang)}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
