import type { Language } from '../../types';
import { t } from '../../lib/i18n';

interface Props {
  eaten: number;
  goal: number;
  lang?: Language;
}

export function CalorieProgressBar({ eaten, goal, lang = 'de' }: Props) {
  const pct = goal > 0 ? Math.min((eaten / goal) * 100, 100) : 0;
  const over = eaten > goal;
  const remaining = goal - eaten;

  return (
    <div style={{ width: '100%' }}>
      {/* Label row */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: '8px',
        }}
      >
        <span
          style={{
            fontSize: '0.8125rem',
            fontWeight: 700,
            color: over ? '#DC2626' : '#1C1917',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {eaten.toLocaleString()}
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 400,
              color: '#A8A29E',
              marginLeft: '2px',
            }}
          >
            {t('kcal', lang)}
          </span>
        </span>

        <span
          style={{
            fontSize: '0.75rem',
            color: over ? '#DC2626' : '#A8A29E',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {over
            ? `+${Math.abs(remaining).toLocaleString()} ${t('kcal', lang)} ${t('excess', lang).toLowerCase()}`
            : `${remaining.toLocaleString()} ${t('kcal', lang)} ${t('remaining', lang).toLowerCase()}`}
        </span>

        <span
          style={{
            fontSize: '0.75rem',
            color: '#A8A29E',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {t('goal', lang)}: {goal.toLocaleString()}
        </span>
      </div>

      {/* Track */}
      <div
        style={{
          height: '6px',
          borderRadius: '100px',
          backgroundColor: '#E7E5E4',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            borderRadius: '100px',
            width: `${pct}%`,
            background: over
              ? 'linear-gradient(90deg, #DC2626, #F87171)'
              : pct > 85
              ? 'linear-gradient(90deg, #059669, #F59E0B)'
              : 'linear-gradient(90deg, #059669, #10B981)',
            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        />
      </div>
    </div>
  );
}
