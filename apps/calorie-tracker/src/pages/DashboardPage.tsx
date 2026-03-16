import { Link } from 'react-router-dom';
import { ProgressRing } from '../components/ui/ProgressRing';
import { MacroPieChart } from '../components/ui/MacroPieChart';
import { CalorieProgressBar } from '../components/ui/CalorieProgressBar';
import { useMealLog } from '../hooks/useMealLog';
import { useI18n } from '../hooks/useI18n';
import { getUserProfile } from '../lib/storage';
import type { MealCategory, MealEntry } from '../types';
import { MEAL_CATEGORY_LABELS } from '../types';

const CATEGORY_ORDER: MealCategory[] = ['breakfast', 'lunch', 'dinner', 'snack'];

function sourceLabel(source: MealEntry['source']): string {
  switch (source) {
    case 'claude': return 'AI';
    case 'database': return 'DB';
    case 'favorite': return 'Fav';
    case 'template': return 'TPL';
    default: return 'Man';
  }
}

// ─── Design tokens ───────────────────────────────────────────────────
const BG       = '#FAFAF7';
const CARD     = '#FFFFFF';
const DARK     = '#1C1917';
const DARK_SEC = '#44403C';
const MUTED    = '#A8A29E';
const BORDER   = '#E7E5E4';
const ACCENT   = '#059669';
const ACCENT_L = '#D1FAE5';
const DANGER   = '#DC2626';
const DANGER_L = '#FEE2E2';

const SHADOW_SM = '0 1px 2px rgba(28,25,23,0.04)';
const SHADOW_MD = '0 4px 12px rgba(28,25,23,0.06)';

export function DashboardPage() {
  const {
    meals,
    totalCalories,
    totalProtein,
    totalCarbs,
    totalFat,
    calorieGoal,
    selectedDate,
    setSelectedDate,
    deleteMeal,
    getMealsByCategory,
  } = useMealLog();
  const { t, language } = useI18n();

  const profile = getUserProfile();

  // Macro goals — prefer gram targets; fall back to % of calorie goal
  const proteinGoalG = profile.useGramsForMacros && profile.proteinGoalG
    ? profile.proteinGoalG
    : Math.round((calorieGoal * (profile.proteinGoalPct / 100)) / 4);
  const carbsGoalG = profile.useGramsForMacros && profile.carbsGoalG
    ? profile.carbsGoalG
    : Math.round((calorieGoal * (profile.carbsGoalPct / 100)) / 4);
  const fatGoalG = profile.useGramsForMacros && profile.fatGoalG
    ? profile.fatGoalG
    : Math.round((calorieGoal * (profile.fatGoalPct / 100)) / 9);

  const pct = Math.round((totalCalories / calorieGoal) * 100);
  const remaining = calorieGoal - totalCalories;
  const mealsByCategory = getMealsByCategory();
  const hasMacros = (totalProtein + totalCarbs + totalFat) > 0;

  function prevDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().slice(0, 10));
  }

  function nextDay() {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    const newDate = d.toISOString().slice(0, 10);
    if (newDate <= new Date().toISOString().slice(0, 10)) setSelectedDate(newDate);
  }

  const isToday = selectedDate === new Date().toISOString().slice(0, 10);
  const localeMap: Record<string, string> = { de: 'de-CH', fr: 'fr-CH', it: 'it-CH' };
  const locale = localeMap[language] ?? 'de-CH';
  const displayDate = isToday
    ? t('today')
    : new Date(selectedDate + 'T12:00:00').toLocaleDateString(locale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      });

  // Sub-title: total meal count or empty hint
  const mealCountLabel = meals.length === 1
    ? `1 ${t('meals').toLowerCase().replace(/^mahlzeiten$/, 'Mahlzeit').replace(/^repas$/, 'repas').replace(/^pasti$/, 'pasto')}`
    : meals.length > 1
    ? `${meals.length} ${t('meals').toLowerCase()}`
    : '';

  return (
    <div
      style={{
        minHeight: '100vh',
        paddingBottom: '7rem',
        backgroundColor: BG,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {/* ── Header / Date Nav ──────────────────────────────── */}
      <div style={{ padding: '52px 20px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

          {/* Prev button */}
          <button
            onClick={prevDay}
            aria-label="previous day"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '100px',
              border: `1px solid ${BORDER}`,
              backgroundColor: CARD,
              boxShadow: SHADOW_SM,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: DARK_SEC,
              flexShrink: 0,
            }}
          >
            {/* Left chevron SVG */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Date + subtitle */}
          <div style={{ textAlign: 'center', flex: 1, padding: '0 12px' }}>
            <h1
              style={{
                fontSize: '1.0625rem',
                fontWeight: 700,
                color: DARK,
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              {displayDate}
            </h1>
            {mealCountLabel ? (
              <p
                style={{
                  fontSize: '0.75rem',
                  color: MUTED,
                  margin: '2px 0 0',
                  fontWeight: 500,
                }}
              >
                {mealCountLabel}
              </p>
            ) : null}
          </div>

          {/* Next button */}
          <button
            onClick={nextDay}
            disabled={isToday}
            aria-label="next day"
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '100px',
              border: `1px solid ${BORDER}`,
              backgroundColor: CARD,
              boxShadow: SHADOW_SM,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: isToday ? 'default' : 'pointer',
              color: isToday ? BORDER : DARK_SEC,
              opacity: isToday ? 0.35 : 1,
              flexShrink: 0,
            }}
          >
            {/* Right chevron SVG */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

        </div>
      </div>

      {/* ── Hero Card ─────────────────────────────────────── */}
      <div style={{ padding: '0 16px', marginBottom: '12px' }}>
        <div
          style={{
            borderRadius: '20px',
            background: 'linear-gradient(160deg, #FFFFFF 60%, #ECFDF5 100%)',
            boxShadow: SHADOW_MD,
            padding: '28px 24px 24px',
            border: `1px solid ${BORDER}`,
          }}
        >
          {/* Progress Ring — centered */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <ProgressRing
              value={pct}
              calories={totalCalories}
              goal={calorieGoal}
              size={200}
              strokeWidth={14}
            />
          </div>

          {/* 3-column stats */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
            }}
          >
            {/* Eaten */}
            <div style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: '1.375rem',
                  fontWeight: 800,
                  color: DARK,
                  margin: 0,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.1,
                }}
              >
                {totalCalories.toLocaleString()}
              </p>
              <p
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  color: MUTED,
                  margin: '4px 0 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {t('eaten')}
              </p>
            </div>

            {/* Divider */}
            <div style={{ width: '1px', height: '36px', backgroundColor: BORDER }} />

            {/* Remaining / Surplus */}
            <div style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: '1.375rem',
                  fontWeight: 800,
                  color: remaining < 0 ? DANGER : ACCENT,
                  margin: 0,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.1,
                }}
              >
                {Math.abs(remaining).toLocaleString()}
              </p>
              <p
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  color: MUTED,
                  margin: '4px 0 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {remaining < 0 ? t('excess') : t('remaining')}
              </p>
            </div>

            {/* Divider */}
            <div style={{ width: '1px', height: '36px', backgroundColor: BORDER }} />

            {/* Goal */}
            <div style={{ textAlign: 'center' }}>
              <p
                style={{
                  fontSize: '1.375rem',
                  fontWeight: 800,
                  color: DARK,
                  margin: 0,
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.1,
                }}
              >
                {calorieGoal.toLocaleString()}
              </p>
              <p
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 500,
                  color: MUTED,
                  margin: '4px 0 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {t('goal')}
              </p>
            </div>
          </div>

          {/* Deficit / Surplus pill badge */}
          {meals.length > 0 && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
              <span
                style={{
                  padding: '5px 14px',
                  borderRadius: '100px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  backgroundColor: remaining < 0 ? DANGER_L : ACCENT_L,
                  color: remaining < 0 ? DANGER : ACCENT,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {remaining < 0
                  ? `+${Math.abs(remaining).toLocaleString()} kcal ${t('surplus')}`
                  : `${remaining.toLocaleString()} kcal ${t('deficit')}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Macro Section ─────────────────────────────────── */}
      {hasMacros && (
        <div style={{ padding: '0 16px', marginBottom: '12px' }}>
          {/* Section label */}
          <p
            style={{
              fontSize: '0.6875rem',
              fontWeight: 700,
              color: MUTED,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              margin: '0 0 8px 4px',
            }}
          >
            {t('macros')}
          </p>

          <div
            style={{
              borderRadius: '20px',
              backgroundColor: CARD,
              boxShadow: SHADOW_MD,
              padding: '20px',
              border: `1px solid ${BORDER}`,
            }}
          >
            <MacroPieChart
              protein={totalProtein}
              carbs={totalCarbs}
              fat={totalFat}
              proteinGoal={proteinGoalG}
              carbsGoal={carbsGoalG}
              fatGoal={fatGoalG}
              lang={language}
            />
          </div>
        </div>
      )}

      {/* ── Calorie Progress Bar ───────────────────────────── */}
      <div style={{ padding: '0 16px', marginBottom: '20px' }}>
        <div
          style={{
            borderRadius: '20px',
            backgroundColor: CARD,
            boxShadow: SHADOW_MD,
            padding: '16px 20px',
            border: `1px solid ${BORDER}`,
          }}
        >
          <CalorieProgressBar eaten={totalCalories} goal={calorieGoal} lang={language} />
        </div>
      </div>

      {/* ── Meals by Category ─────────────────────────────── */}
      <div style={{ padding: '0 16px' }}>
        {/* Section label */}
        <p
          style={{
            fontSize: '0.6875rem',
            fontWeight: 700,
            color: MUTED,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            margin: '0 0 8px 4px',
          }}
        >
          {t('meals')}
        </p>

        {meals.length === 0 ? (
          <div
            style={{
              borderRadius: '20px',
              backgroundColor: CARD,
              boxShadow: SHADOW_SM,
              padding: '48px 24px',
              textAlign: 'center',
              border: `1px solid ${BORDER}`,
            }}
          >
            <p style={{ fontSize: '0.875rem', color: MUTED, margin: 0 }}>
              {t('noMeals')}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {CATEGORY_ORDER.map(cat => {
              const catMeals = mealsByCategory[cat] ?? [];
              if (catMeals.length === 0) return null;
              const catCalories = catMeals.reduce((sum, m) => sum + m.calories, 0);
              const catLabel = MEAL_CATEGORY_LABELS[language]?.[cat] ?? MEAL_CATEGORY_LABELS['de'][cat];

              return (
                <div key={cat}>
                  {/* Category header row */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '6px',
                      padding: '0 4px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '0.875rem',
                          fontWeight: 700,
                          color: DARK,
                        }}
                      >
                        {catLabel}
                      </span>
                      <span
                        style={{
                          fontSize: '0.6875rem',
                          fontWeight: 500,
                          color: MUTED,
                          backgroundColor: '#F5F5F4',
                          borderRadius: '100px',
                          padding: '2px 7px',
                        }}
                      >
                        {catMeals.length}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: DARK_SEC,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {catCalories.toLocaleString()} kcal
                    </span>
                  </div>

                  {/* Meal items card */}
                  <div
                    style={{
                      borderRadius: '20px',
                      backgroundColor: CARD,
                      boxShadow: SHADOW_MD,
                      overflow: 'hidden',
                      border: `1px solid ${BORDER}`,
                    }}
                  >
                    {catMeals.map((meal, idx) => (
                      <div
                        key={meal.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          padding: '12px 16px',
                          borderTop: idx > 0 ? `1px solid ${BORDER}` : 'none',
                        }}
                      >
                        {/* Meal image */}
                        {meal.imageDataUrl && (
                          <img
                            src={meal.imageDataUrl}
                            alt={meal.name}
                            style={{
                              width: '40px',
                              height: '40px',
                              borderRadius: '12px',
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                        )}

                        {/* Name + details */}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              fontSize: '0.875rem',
                              fontWeight: 600,
                              color: DARK,
                              margin: 0,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {meal.name}
                          </p>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              marginTop: '3px',
                              flexWrap: 'wrap',
                            }}
                          >
                            {/* Source pill */}
                            <span
                              style={{
                                fontSize: '0.625rem',
                                fontWeight: 600,
                                color: MUTED,
                                backgroundColor: '#F5F5F4',
                                borderRadius: '100px',
                                padding: '1px 6px',
                                letterSpacing: '0.04em',
                                flexShrink: 0,
                              }}
                            >
                              {sourceLabel(meal.source)}
                            </span>
                            {/* Portion / macros */}
                            <span
                              style={{
                                fontSize: '0.75rem',
                                color: MUTED,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {[
                                meal.portionGrams ? `${meal.portionGrams}g` : null,
                                meal.protein != null ? `P ${Math.round(meal.protein)}g` : null,
                                meal.carbs != null ? `C ${Math.round(meal.carbs)}g` : null,
                                meal.fat != null ? `F ${Math.round(meal.fat)}g` : null,
                              ]
                                .filter(Boolean)
                                .join('  ')}
                            </span>
                          </div>
                        </div>

                        {/* Calories + delete */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            flexShrink: 0,
                          }}
                        >
                          <div style={{ textAlign: 'right' }}>
                            <span
                              style={{
                                fontSize: '0.9375rem',
                                fontWeight: 700,
                                color: DARK,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {meal.calories.toLocaleString()}
                            </span>
                            <span
                              style={{
                                fontSize: '0.6875rem',
                                color: MUTED,
                                marginLeft: '2px',
                              }}
                            >
                              kcal
                            </span>
                          </div>

                          {/* Delete X */}
                          <button
                            onClick={() => deleteMeal(meal.id)}
                            aria-label={t('delete')}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '100px',
                              border: 'none',
                              backgroundColor: 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              color: MUTED,
                              opacity: 0.5,
                              transition: 'opacity 0.15s, background-color 0.15s',
                              padding: 0,
                            }}
                            onMouseEnter={e => {
                              (e.currentTarget as HTMLButtonElement).style.opacity = '1';
                              (e.currentTarget as HTMLButtonElement).style.backgroundColor = DANGER_L;
                              (e.currentTarget as HTMLButtonElement).style.color = DANGER;
                            }}
                            onMouseLeave={e => {
                              (e.currentTarget as HTMLButtonElement).style.opacity = '0.5';
                              (e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent';
                              (e.currentTarget as HTMLButtonElement).style.color = MUTED;
                            }}
                          >
                            {/* X icon SVG */}
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                              <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── FAB ───────────────────────────────────────────── */}
      {isToday && (
        <Link
          to="/log"
          aria-label={t('logMeal')}
          style={{
            position: 'fixed',
            bottom: '96px',
            right: '20px',
            width: '56px',
            height: '56px',
            borderRadius: '100px',
            backgroundColor: ACCENT,
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(5,150,105,0.35)',
            textDecoration: 'none',
            transition: 'transform 0.15s, box-shadow 0.15s',
            zIndex: 50,
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1.06)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 12px 28px rgba(5,150,105,0.45)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1)';
            (e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 24px rgba(5,150,105,0.35)';
          }}
        >
          {/* Plus icon SVG */}
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <path d="M11 4V18M4 11H18" stroke="white" strokeWidth="2.25" strokeLinecap="round"/>
          </svg>
        </Link>
      )}
    </div>
  );
}
