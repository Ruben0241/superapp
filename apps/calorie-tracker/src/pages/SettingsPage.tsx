import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useUserProfile } from '../hooks/useUserProfile';
import { useI18n } from '../hooks/useI18n';
import { calculateTDEE, calculateCalorieGoal, macrosFromPct } from '../lib/tdee';
import type { ActivityLevel, WeightGoal, Gender, Language } from '../types';

const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
const ACTIVITY_KEYS: Record<ActivityLevel, 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'> = {
  sedentary: 'sedentary',
  light: 'light',
  moderate: 'moderate',
  active: 'active',
  very_active: 'veryActive',
};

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
  accentDark: '#047857',
  danger: '#DC2626',
  dangerLight: '#FEE2E2',
  protein: '#6366F1',
  carbs: '#F59E0B',
  fat: '#EC4899',
  shadowSm: '0 1px 2px rgba(28,25,23,0.04)',
  shadowMd: '0 4px 12px rgba(28,25,23,0.06)',
} as const;

/* ── Reusable pieces ───────────────────────────────────────── */

function SectionHeader({ label }: { label: string }) {
  return (
    <p
      style={{
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: '0.09em',
        textTransform: 'uppercase',
        color: T.muted,
        marginBottom: 8,
        paddingLeft: 2,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {label}
    </p>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        backgroundColor: T.card,
        borderRadius: 20,
        border: `1px solid ${T.border}`,
        boxShadow: T.shadowSm,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
}

function CardRow({
  label,
  children,
  last = false,
}: {
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        minHeight: 52,
        borderBottom: last ? 'none' : `1px solid ${T.border}`,
      }}
    >
      <span
        style={{
          fontSize: 15,
          color: T.dark,
          fontWeight: 500,
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        {label}
      </span>
      <div style={{ display: 'flex', alignItems: 'center' }}>{children}</div>
    </div>
  );
}

function PillBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1,
        padding: '10px 8px',
        borderRadius: 100,
        fontSize: 14,
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        backgroundColor: active ? T.accent : T.card,
        color: active ? '#FFFFFF' : T.dark,
        border: active ? `1.5px solid ${T.accent}` : `1.5px solid ${T.border}`,
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}
    >
      {label}
    </button>
  );
}

function AccentCheckIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
      <polyline
        points="3.5,8.5 7.5,12.5 13.5,4.5"
        stroke={T.accent}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IOSToggle({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-pressed={on}
      style={{
        position: 'relative',
        width: 50,
        height: 28,
        borderRadius: 100,
        backgroundColor: on ? T.accent : T.mutedLight,
        border: 'none',
        cursor: 'pointer',
        flexShrink: 0,
        transition: 'background-color 0.2s ease',
        padding: 0,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: 3,
          width: 22,
          height: 22,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 4px rgba(28,25,23,0.20)',
          transform: on ? 'translateX(22px)' : 'translateX(0)',
          transition: 'transform 0.2s ease',
          display: 'block',
        }}
      />
    </button>
  );
}

function NumberInput({
  value,
  onChange,
  min,
  max,
  step,
  placeholder,
  unit,
}: {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  unit?: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value ?? ''}
        onChange={e => onChange(e.target.value ? Number(e.target.value) : undefined)}
        placeholder={placeholder ?? '—'}
        style={{
          backgroundColor: T.bgSecondary,
          color: T.dark,
          border: 'none',
          borderRadius: 12,
          padding: '7px 10px',
          fontSize: 15,
          fontWeight: 600,
          outline: 'none',
          width: 72,
          textAlign: 'right',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      />
      {unit && (
        <span style={{ fontSize: 13, color: T.muted, minWidth: 22, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
          {unit}
        </span>
      )}
    </div>
  );
}

function MacroSlider({
  label,
  value,
  min,
  max,
  accentColor,
  pct,
  grams,
  onChange,
  last = false,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  accentColor: string;
  pct: number;
  grams: number;
  onChange: (v: number) => void;
  last?: boolean;
}) {
  return (
    <div
      style={{
        padding: '12px 16px',
        borderBottom: last ? 'none' : `1px solid ${T.border}`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              display: 'inline-block',
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: accentColor,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: 15,
              fontWeight: 500,
              color: T.dark,
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            {label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: T.muted, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {grams}g
          </span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: T.dark,
              minWidth: 36,
              textAlign: 'right',
              fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
          >
            {pct}%
          </span>
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor } as React.CSSProperties}
      />
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────── */

export function SettingsPage() {
  const navigate = useNavigate();
  const { profile, updateProfile } = useUserProfile();
  const { t, language, setLanguage } = useI18n();

  const [form, setForm] = useState({ ...profile });
  const [saved, setSaved] = useState(false);

  const calculatedTDEE =
    form.gender && form.weight && form.height && form.age
      ? calculateTDEE(form.gender, form.weight, form.height, form.age, form.activityLevel)
      : null;

  const macros = macrosFromPct(form.calorieGoal, form.proteinGoalPct, form.carbsGoalPct, form.fatGoalPct);
  const macroPctTotal = form.proteinGoalPct + form.carbsGoalPct + form.fatGoalPct;

  function patch<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function handleApplyTDEE() {
    if (calculatedTDEE) {
      const goal = calculateCalorieGoal(
        form.gender!,
        form.weight!,
        form.height!,
        form.age!,
        form.activityLevel,
        form.weightGoal,
      );
      patch('calorieGoal', goal);
    }
  }

  function handleSave() {
    updateProfile(form);
    if (form.language !== language) setLanguage(form.language);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        paddingBottom: 128,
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
            fontSize: 20,
            fontWeight: 700,
            color: T.dark,
            margin: 0,
          }}
        >
          {t('settings')}
        </h1>
      </div>

      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── Personal Data ── */}
        <section>
          <SectionHeader label={t('personalData')} />
          <Card>
            {/* Gender */}
            <div
              style={{
                padding: '12px 16px',
                borderBottom: `1px solid ${T.border}`,
              }}
            >
              <p
                style={{
                  fontSize: 12,
                  color: T.muted,
                  marginBottom: 10,
                  fontWeight: 500,
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
              >
                {t('gender')}
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <PillBtn
                  active={form.gender === 'male'}
                  onClick={() => patch('gender', 'male' as Gender)}
                  label={t('male')}
                />
                <PillBtn
                  active={form.gender === 'female'}
                  onClick={() => patch('gender', 'female' as Gender)}
                  label={t('female')}
                />
              </div>
            </div>

            {/* Age */}
            <CardRow label={t('age')}>
              <NumberInput
                value={form.age}
                onChange={v => patch('age', v)}
                min={10}
                max={120}
                unit={t('years') ?? 'J'}
              />
            </CardRow>

            {/* Weight */}
            <CardRow label={t('weight')}>
              <NumberInput
                value={form.weight}
                onChange={v => patch('weight', v)}
                min={20}
                max={300}
                step={0.1}
                unit="kg"
              />
            </CardRow>

            {/* Height */}
            <CardRow label={t('height')} last>
              <NumberInput
                value={form.height}
                onChange={v => patch('height', v)}
                min={100}
                max={250}
                unit="cm"
              />
            </CardRow>
          </Card>
        </section>

        {/* ── Activity Level ── */}
        <section>
          <SectionHeader label={t('activityLevel')} />
          <Card>
            {ACTIVITY_LEVELS.map((level, idx) => {
              const isActive = form.activityLevel === level;
              const isLast = idx === ACTIVITY_LEVELS.length - 1;
              return (
                <button
                  key={level}
                  onClick={() => patch('activityLevel', level)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                    minHeight: 52,
                    borderBottom: isLast ? 'none' : `1px solid ${T.border}`,
                    backgroundColor: 'transparent',
                    cursor: 'pointer',
                    border: isLast ? 'none' : undefined,
                    borderTop: 'none',
                    borderLeft: 'none',
                    borderRight: 'none',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                >
                  <span
                    style={{
                      fontSize: 15,
                      color: T.dark,
                      fontWeight: isActive ? 600 : 400,
                    }}
                  >
                    {t(ACTIVITY_KEYS[level])}
                  </span>
                  {isActive && <AccentCheckIcon />}
                </button>
              );
            })}
          </Card>
        </section>

        {/* ── Weight Goal ── */}
        <section>
          <SectionHeader label={t('weightGoal')} />
          <div style={{ display: 'flex', gap: 8 }}>
            {(['lose', 'maintain', 'gain'] as WeightGoal[]).map(g => (
              <PillBtn
                key={g}
                active={form.weightGoal === g}
                onClick={() => patch('weightGoal', g)}
                label={t(g)}
              />
            ))}
          </div>
        </section>

        {/* ── TDEE Calculator ── */}
        <section>
          <SectionHeader label={t('calculateTDEE')} />
          <Card>
            <div style={{ padding: '16px' }}>
              {calculatedTDEE ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        color: T.muted,
                        marginBottom: 4,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {t('calculatedTDEE')}
                    </p>
                    <p
                      style={{
                        fontSize: 28,
                        fontWeight: 800,
                        color: T.dark,
                        lineHeight: 1,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                        margin: 0,
                      }}
                    >
                      {calculatedTDEE}
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 400,
                          color: T.muted,
                          marginLeft: 5,
                        }}
                      >
                        {t('kcalPerDay')}
                      </span>
                    </p>
                  </div>
                  <button
                    onClick={handleApplyTDEE}
                    style={{
                      padding: '9px 18px',
                      borderRadius: 14,
                      fontSize: 14,
                      fontWeight: 700,
                      cursor: 'pointer',
                      backgroundColor: T.accent,
                      color: '#FFFFFF',
                      border: 'none',
                      minHeight: 38,
                      boxShadow: '0 2px 8px rgba(5,150,105,0.25)',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      transition: 'opacity 0.15s ease',
                    }}
                  >
                    {t('apply') ?? 'Anwenden'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="7" stroke={T.muted} strokeWidth="1.4" />
                    <line x1="8" y1="5" x2="8" y2="9" stroke={T.muted} strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="8" cy="11.5" r="0.8" fill={T.muted} />
                  </svg>
                  <p
                    style={{
                      fontSize: 14,
                      color: T.muted,
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      margin: 0,
                    }}
                  >
                    {t('personalData')}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </section>

        {/* ── Calorie Goal ── */}
        <section>
          <SectionHeader label={t('calorieGoal')} />
          <Card>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                padding: '20px 16px',
                gap: 6,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <input
                  type="number"
                  min={500}
                  max={10000}
                  value={form.calorieGoal}
                  onChange={e => patch('calorieGoal', Number(e.target.value))}
                  style={{
                    backgroundColor: T.bgSecondary,
                    color: T.dark,
                    border: 'none',
                    borderRadius: 12,
                    padding: '8px 14px',
                    fontSize: 26,
                    fontWeight: 800,
                    outline: 'none',
                    width: 110,
                    textAlign: 'center',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                  }}
                />
                <span style={{ fontSize: 14, color: T.muted, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {t('kcalPerDay')}
                </span>
              </div>
            </div>
          </Card>
        </section>

        {/* ── Macro Goals ── */}
        <section>
          <SectionHeader label={t('macroGoals')} />

          {/* Toggle % / g */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <PillBtn
              active={!form.useGramsForMacros}
              onClick={() => patch('useGramsForMacros', false)}
              label={t('usePercent')}
            />
            <PillBtn
              active={form.useGramsForMacros}
              onClick={() => patch('useGramsForMacros', true)}
              label={t('useGrams')}
            />
          </div>

          <Card>
            {!form.useGramsForMacros ? (
              <>
                <MacroSlider
                  label={t('protein')}
                  value={form.proteinGoalPct}
                  min={5}
                  max={60}
                  accentColor={T.protein}
                  pct={form.proteinGoalPct}
                  grams={macros.proteinG}
                  onChange={v => patch('proteinGoalPct', v)}
                />
                <MacroSlider
                  label={t('carbs')}
                  value={form.carbsGoalPct}
                  min={5}
                  max={70}
                  accentColor={T.carbs}
                  pct={form.carbsGoalPct}
                  grams={macros.carbsG}
                  onChange={v => patch('carbsGoalPct', v)}
                />
                <MacroSlider
                  label={t('fat')}
                  value={form.fatGoalPct}
                  min={5}
                  max={60}
                  accentColor={T.fat}
                  pct={form.fatGoalPct}
                  grams={macros.fatG}
                  onChange={v => patch('fatGoalPct', v)}
                  last
                />

                {/* Total indicator */}
                <div
                  style={{
                    padding: '10px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor:
                      macroPctTotal === 100
                        ? 'rgba(5,150,105,0.07)'
                        : 'rgba(220,38,38,0.06)',
                    borderTop: `1px solid ${T.border}`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: macroPctTotal === 100 ? T.accent : T.danger,
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    Total: {macroPctTotal}%
                  </span>
                  {macroPctTotal !== 100 && (
                    <span
                      style={{
                        fontSize: 12,
                        color: T.danger,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    >
                      {macroPctTotal > 100 ? `−${macroPctTotal - 100}%` : `+${100 - macroPctTotal}%`}
                    </span>
                  )}
                </div>
              </>
            ) : (
              <>
                {[
                  { key: 'proteinGoalG' as const, label: t('protein'), placeholder: macros.proteinG, color: T.protein },
                  { key: 'carbsGoalG' as const, label: t('carbs'), placeholder: macros.carbsG, color: T.carbs },
                  { key: 'fatGoalG' as const, label: t('fat'), placeholder: macros.fatG, color: T.fat },
                ].map(({ key, label, placeholder, color }, idx, arr) => (
                  <div
                    key={key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0 16px',
                      minHeight: 52,
                      borderBottom: idx < arr.length - 1 ? `1px solid ${T.border}` : 'none',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: color,
                          flexShrink: 0,
                        }}
                      />
                      <span
                        style={{
                          fontSize: 15,
                          fontWeight: 500,
                          color: T.dark,
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                        }}
                      >
                        {label}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <input
                        type="number"
                        min={0}
                        value={form[key] ?? ''}
                        onChange={e => patch(key, e.target.value ? Number(e.target.value) : undefined)}
                        placeholder={String(placeholder)}
                        style={{
                          backgroundColor: T.bgSecondary,
                          color: T.dark,
                          border: 'none',
                          borderRadius: 12,
                          padding: '7px 10px',
                          fontSize: 15,
                          fontWeight: 700,
                          outline: 'none',
                          width: 72,
                          textAlign: 'right',
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                        }}
                      />
                      <span
                        style={{
                          fontSize: 13,
                          color: T.muted,
                          fontFamily: "'Plus Jakarta Sans', sans-serif",
                        }}
                      >
                        {t('g')}
                      </span>
                    </div>
                  </div>
                ))}
              </>
            )}
          </Card>
        </section>

        {/* ── Language ── */}
        <section>
          <SectionHeader label={t('language')} />
          <LanguageSwitcher
            currentLang={form.language}
            onChange={(lang: Language) => patch('language', lang)}
          />
        </section>

        {/* ── Notifications ── */}
        <section>
          <SectionHeader label={t('notifications')} />
          <Card>
            <CardRow label={t('enableNotifications')} last={!form.notificationsEnabled}>
              <IOSToggle
                on={form.notificationsEnabled}
                onToggle={() => patch('notificationsEnabled', !form.notificationsEnabled)}
              />
            </CardRow>

            {form.notificationsEnabled && (
              <div style={{ padding: '4px 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {form.notificationTimes.map((time, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="time"
                      value={time}
                      onChange={e => {
                        const updated = [...form.notificationTimes];
                        updated[i] = e.target.value;
                        patch('notificationTimes', updated);
                      }}
                      style={{
                        flex: 1,
                        borderRadius: 12,
                        padding: '9px 12px',
                        fontSize: 15,
                        fontWeight: 500,
                        color: T.dark,
                        backgroundColor: T.bgSecondary,
                        border: 'none',
                        outline: 'none',
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                      }}
                    />
                    <button
                      onClick={() =>
                        patch('notificationTimes', form.notificationTimes.filter((_, j) => j !== i))
                      }
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: T.bgSecondary,
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <line x1="3" y1="3" x2="11" y2="11" stroke={T.muted} strokeWidth="1.6" strokeLinecap="round" />
                        <line x1="11" y1="3" x2="3" y2="11" stroke={T.muted} strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                ))}
                {form.notificationTimes.length < 5 && (
                  <button
                    onClick={() => patch('notificationTimes', [...form.notificationTimes, '08:00'])}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '4px 0',
                      color: T.accent,
                      fontSize: 13,
                      fontWeight: 600,
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" stroke={T.accent} strokeWidth="1.5" />
                      <line x1="8" y1="4.5" x2="8" y2="11.5" stroke={T.accent} strokeWidth="1.5" strokeLinecap="round" />
                      <line x1="4.5" y1="8" x2="11.5" y2="8" stroke={T.accent} strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    {t('add')}
                  </button>
                )}
              </div>
            )}
          </Card>
        </section>

        {/* ── Save Button ── */}
        <button
          onClick={handleSave}
          style={{
            width: '100%',
            borderRadius: 14,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            height: 52,
            backgroundColor: saved ? T.accentDark : T.accent,
            color: '#FFFFFF',
            border: 'none',
            boxShadow: saved
              ? '0 4px 16px rgba(4,120,87,0.35)'
              : '0 4px 14px rgba(5,150,105,0.28)',
            letterSpacing: '0.01em',
            transition: 'all 0.2s ease',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {saved && (
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <polyline
                points="3.5,8.5 7.5,12.5 13.5,4.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {t('save')}
        </button>

        <div style={{ height: 8 }} />
      </div>
    </div>
  );
}
