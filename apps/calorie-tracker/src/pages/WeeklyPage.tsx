import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WeeklyChart } from '../components/ui/WeeklyChart';
import { useWeeklyData } from '../hooks/useWeeklyData';
import { useI18n } from '../hooks/useI18n';
import type { DaySummary } from '../types';

/* ── Design tokens ─────────────────────────────────────────── */
const T = {
  bg: '#FAFAF7',
  bgSecondary: '#F3F2EE',
  card: '#FFFFFF',
  dark: '#1C1917',
  darkSecondary: '#44403C',
  muted: '#A8A29E',
  mutedLight: '#D6D3D1',
  border: '#E7E5E4',
  borderLight: '#F5F5F4',
  accent: '#059669',
  accentLight: '#D1FAE5',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  shadowSm: '0 1px 2px rgba(28,25,23,0.04)',
  shadowMd: '0 4px 12px rgba(28,25,23,0.06)',
} as const;

/* ── Helpers ───────────────────────────────────────────────── */
function getMonday(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  // Monday = 1; if Sunday (0) go back 6, else go back (day - 1)
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

function addWeeks(dateStr: string, weeks: number): string {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + weeks * 7);
  return d.toISOString().slice(0, 10);
}

/* ── Sub-components ────────────────────────────────────────── */
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        color: T.muted,
        marginBottom: 10,
        paddingLeft: 2,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {children}
    </p>
  );
}

function NavButton({
  onClick,
  disabled,
  dir,
  ariaLabel,
}: {
  onClick: () => void;
  disabled?: boolean;
  dir: 'left' | 'right';
  ariaLabel: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      style={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        backgroundColor: T.card,
        border: `1px solid ${T.border}`,
        boxShadow: T.shadowSm,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.3 : 1,
        flexShrink: 0,
        transition: 'opacity 0.15s ease',
      }}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        {dir === 'left' ? (
          <polyline
            points="10,3 5,8 10,13"
            stroke={T.dark}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <polyline
            points="6,3 11,8 6,13"
            stroke={T.dark}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </button>
  );
}

/* ── Main page ─────────────────────────────────────────────── */
export function WeeklyPage() {
  const navigate = useNavigate();
  const { t, language } = useI18n();

  const todayMonday = getMonday(new Date());
  const [weekStart, setWeekStart] = useState(todayMonday);
  const isCurrentWeek = weekStart === todayMonday;

  const { summaries: weekData, avgCalories, avgProtein, totalDays: daysTracked } = useWeeklyData(weekStart);

  const localeMap: Record<string, string> = { de: 'de-CH', fr: 'fr-CH', it: 'it-CH' };
  const locale = localeMap[language] ?? 'de-CH';

  const weekEndDate = addWeeks(weekStart, 1);
  const weekLabel = `${new Date(weekStart + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' })} – ${new Date(new Date(weekEndDate + 'T12:00:00').setDate(new Date(weekEndDate + 'T12:00:00').getDate() - 1)).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}`;

  const dayNames: Record<string, string[]> = {
    de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    fr: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
    it: ['Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa', 'Do'],
  };
  const dayAbbr = dayNames[language] ?? dayNames['de'];

  const summaryStats = [
    { label: t('avgCalories'), value: Math.round(avgCalories), unit: 'kcal' },
    { label: t('avgProtein'), value: Math.round(avgProtein), unit: 'g' },
    { label: t('totalDays'), value: daysTracked, unit: '/ 7' },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        paddingBottom: 112,
        backgroundColor: T.bg,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 16px 16px',
          paddingTop: 'max(env(safe-area-inset-top), 52px)',
        }}
      >
        <button
          onClick={() => navigate('/')}
          aria-label="back"
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            backgroundColor: T.card,
            border: `1px solid ${T.border}`,
            boxShadow: T.shadowSm,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <polyline
              points="11,4 6,9 11,14"
              stroke={T.dark}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <h1
          style={{
            flex: 1,
            fontSize: 20,
            fontWeight: 700,
            color: T.dark,
            margin: 0,
          }}
        >
          {t('weeklyOverview')}
        </h1>

        {/* Week navigation inline with header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <NavButton
            onClick={() => setWeekStart(prev => addWeeks(prev, -1))}
            dir="left"
            ariaLabel="previous week"
          />
          <span
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: T.darkSecondary,
              whiteSpace: 'nowrap',
            }}
          >
            {weekLabel}
          </span>
          <NavButton
            onClick={() => setWeekStart(prev => addWeeks(prev, 1))}
            disabled={isCurrentWeek}
            dir="right"
            ariaLabel="next week"
          />
        </div>
      </div>

      <div style={{ padding: '0 16px' }}>

        {/* ── Summary stat cards ── */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 10,
            marginBottom: 16,
          }}
        >
          {summaryStats.map(stat => (
            <div
              key={stat.label}
              style={{
                backgroundColor: T.card,
                borderRadius: 20,
                boxShadow: T.shadowSm,
                border: `1px solid ${T.borderLight}`,
                padding: '16px 12px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: T.dark,
                    lineHeight: 1,
                  }}
                >
                  {stat.value}
                </span>
                <span style={{ fontSize: 11, fontWeight: 500, color: T.muted }}>
                  {stat.unit}
                </span>
              </div>
              <p
                style={{
                  fontSize: 11,
                  color: T.muted,
                  marginTop: 6,
                  lineHeight: 1.3,
                  fontWeight: 500,
                }}
              >
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* ── Chart card ── */}
        <div
          style={{
            backgroundColor: T.card,
            borderRadius: 20,
            boxShadow: T.shadowSm,
            border: `1px solid ${T.borderLight}`,
            padding: '16px 16px 12px',
            marginBottom: 16,
          }}
        >
          <SectionLabel>{t('weeklyTrend')}</SectionLabel>
          <WeeklyChart data={weekData} lang={language} />
        </div>

        {/* ── Day-by-day list ── */}
        <SectionLabel>{t('days') || 'Tage'}</SectionLabel>
        <div
          style={{
            backgroundColor: T.card,
            borderRadius: 20,
            boxShadow: T.shadowSm,
            border: `1px solid ${T.borderLight}`,
            overflow: 'hidden',
          }}
        >
          {weekData.map((day: DaySummary, i: number) => {
            const isPast = day.date <= new Date().toISOString().slice(0, 10);
            const hasData = day.mealCount > 0;
            const pct = day.goal > 0 ? Math.min((day.totalCalories / day.goal) * 100, 100) : 0;
            const overGoal = day.totalCalories > day.goal && hasData;
            const barColor = overGoal ? T.danger : T.accent;
            const diff = day.totalCalories - day.goal;

            return (
              <div
                key={day.date}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                  borderTop: i > 0 ? `1px solid ${T.borderLight}` : 'none',
                  opacity: isPast || hasData ? 1 : 0.38,
                }}
              >
                {/* Day label */}
                <div style={{ width: 32, flexShrink: 0 }}>
                  <p
                    style={{
                      fontSize: 11,
                      fontWeight: 500,
                      color: T.muted,
                      margin: 0,
                      lineHeight: 1,
                    }}
                  >
                    {dayAbbr[i]}
                  </p>
                  <p
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: T.dark,
                      margin: '3px 0 0',
                      lineHeight: 1,
                    }}
                  >
                    {new Date(day.date + 'T12:00:00').getDate()}
                  </p>
                </div>

                {/* Progress bar + label row */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: hasData ? T.dark : T.muted,
                      }}
                    >
                      {hasData ? `${day.totalCalories} kcal` : '—'}
                    </span>
                    <span style={{ fontSize: 11, color: T.muted }}>
                      {t('goal')} {day.goal}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 4,
                      borderRadius: 100,
                      backgroundColor: T.borderLight,
                      overflow: 'hidden',
                    }}
                  >
                    {hasData && (
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          borderRadius: 100,
                          backgroundColor: barColor,
                          transition: 'width 0.4s ease',
                        }}
                      />
                    )}
                  </div>
                </div>

                {/* Delta badge */}
                <div style={{ flexShrink: 0, width: 56, textAlign: 'right' }}>
                  {hasData && (
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: 11,
                        fontWeight: 700,
                        color: overGoal ? T.danger : T.accent,
                        backgroundColor: overGoal ? T.dangerLight : T.accentLight,
                        borderRadius: 100,
                        padding: '2px 7px',
                        lineHeight: 1.5,
                      }}
                    >
                      {overGoal ? `+${diff}` : `${diff}`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
