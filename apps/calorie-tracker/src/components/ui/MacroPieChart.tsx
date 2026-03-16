import type { Language } from '../../types';
import { t } from '../../lib/i18n';

interface Props {
  protein: number;
  carbs: number;
  fat: number;
  proteinGoal?: number;
  carbsGoal?: number;
  fatGoal?: number;
  size?: number;
  lang?: Language;
}

const MACRO_COLORS = {
  protein: '#6366F1',
  carbs: '#F59E0B',
  fat: '#EC4899',
};

const MACRO_BG = {
  protein: '#EEF2FF',
  carbs: '#FFFBEB',
  fat: '#FDF2F8',
};

export function MacroPieChart({ protein, carbs, fat, proteinGoal, carbsGoal, fatGoal, lang = 'de' }: Props) {
  const macros = [
    {
      key: 'protein' as const,
      label: t('protein', lang),
      value: Math.round(protein),
      goal: proteinGoal,
      color: MACRO_COLORS.protein,
      bg: MACRO_BG.protein,
    },
    {
      key: 'carbs' as const,
      label: t('carbs', lang),
      value: Math.round(carbs),
      goal: carbsGoal,
      color: MACRO_COLORS.carbs,
      bg: MACRO_BG.carbs,
    },
    {
      key: 'fat' as const,
      label: t('fat', lang),
      value: Math.round(fat),
      goal: fatGoal,
      color: MACRO_COLORS.fat,
      bg: MACRO_BG.fat,
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
      {macros.map(macro => {
        const pct = macro.goal && macro.goal > 0
          ? Math.min((macro.value / macro.goal) * 100, 100)
          : 0;
        const hasGoal = macro.goal != null && macro.goal > 0;

        return (
          <div key={macro.key}>
            {/* Label row */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                marginBottom: '6px',
              }}
            >
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  color: '#44403C',
                  letterSpacing: '0.01em',
                }}
              >
                {macro.label}
              </span>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontVariantNumeric: 'tabular-nums',
                  color: '#1C1917',
                }}
              >
                <span style={{ fontWeight: 700, color: macro.color }}>{macro.value}g</span>
                {hasGoal && (
                  <span style={{ fontWeight: 400, color: '#A8A29E' }}> / {macro.goal}g</span>
                )}
              </span>
            </div>

            {/* Bar track */}
            <div
              style={{
                height: '6px',
                borderRadius: '100px',
                backgroundColor: macro.bg,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  borderRadius: '100px',
                  backgroundColor: macro.color,
                  width: hasGoal ? `${pct}%` : '0%',
                  transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
