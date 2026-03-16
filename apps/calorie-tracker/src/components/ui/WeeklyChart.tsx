import { useEffect, useRef, useState } from 'react';
import type { DaySummary, Language } from '../../types';

interface Props {
  data: DaySummary[];
  lang?: Language;
}

const DAY_LABELS: Record<string, string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  fr: ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'],
  it: ['Lu', 'Ma', 'Me', 'Gi', 'Ve', 'Sa', 'Do'],
};

const ACCENT = '#059669';
const DANGER = '#DC2626';
const MUTED = '#A8A29E';
const DARK = '#1C1917';
const EMPTY_BAR = '#E7E5E4';

export function WeeklyChart({ data, lang = 'de' }: Props) {
  const [animated, setAnimated] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // Trigger animation on mount with a small delay so CSS transition fires
    rafRef.current = requestAnimationFrame(() => {
      requestAnimationFrame(() => setAnimated(true));
    });
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const chartWidth = 340;
  const chartHeight = 180;
  const paddingTop = 24;
  const paddingBottom = 32;
  const paddingLeft = 8;
  const paddingRight = 52; // room for goal label

  const innerWidth = chartWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  const goal = data[0]?.goal ?? 2000;
  const maxCalories = Math.max(...data.map(d => Math.max(d.totalCalories, d.goal)), 100);

  const barCount = 7;
  const barSpacing = innerWidth / barCount;
  const barWidth = Math.min(30, barSpacing * 0.62);

  const dayLabels = DAY_LABELS[lang] ?? DAY_LABELS.de;

  const filledData = Array.from({ length: 7 }, (_, i) => {
    const entry = data[i];
    return {
      calories: entry?.totalCalories ?? 0,
      goal: entry?.goal ?? goal,
      label: dayLabels[i],
      hasData: !!entry && entry.mealCount > 0,
    };
  });

  function yPos(calories: number) {
    return paddingTop + innerHeight - (calories / maxCalories) * innerHeight;
  }

  const goalY = yPos(goal);

  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <svg
        width="100%"
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        style={{ minWidth: 260, display: 'block' }}
      >
        {/* Goal dashed line */}
        <line
          x1={paddingLeft}
          y1={goalY}
          x2={chartWidth - paddingRight + 4}
          y2={goalY}
          stroke={MUTED}
          strokeWidth={1}
          strokeDasharray="4 3"
          opacity={0.6}
        />

        {/* Goal label at right end */}
        <text
          x={chartWidth - paddingRight + 8}
          y={goalY + 4}
          textAnchor="start"
          fontSize={9}
          fontWeight="600"
          fill={MUTED}
          fontFamily="'Plus Jakarta Sans', sans-serif"
        >
          {`Ziel: ${goal}`}
        </text>

        {/* Bars */}
        {filledData.map((day, i) => {
          const cx = paddingLeft + i * barSpacing + barSpacing / 2;
          const x = cx - barWidth / 2;
          const fullBarHeight = day.hasData
            ? Math.max((day.calories / maxCalories) * innerHeight, 6)
            : 6;
          const barHeight = animated ? fullBarHeight : 0;
          const y = paddingTop + innerHeight - barHeight;
          const isOver = day.calories > day.goal;
          const barColor = day.hasData ? (isOver ? DANGER : ACCENT) : EMPTY_BAR;
          const transitionDelay = `${i * 50}ms`;

          return (
            <g key={i}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={6}
                fill={barColor}
                opacity={day.hasData ? 1 : 0.5}
                style={{
                  transition: `y 0.45s cubic-bezier(0.34,1.56,0.64,1) ${transitionDelay}, height 0.45s cubic-bezier(0.34,1.56,0.64,1) ${transitionDelay}`,
                }}
              />

              {/* Calorie value above bar */}
              {day.hasData && day.calories > 0 && (
                <text
                  x={cx}
                  y={animated ? y - 5 : paddingTop + innerHeight - 5}
                  textAnchor="middle"
                  fontSize={8.5}
                  fontWeight="700"
                  fill={isOver ? DANGER : DARK}
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  style={{
                    transition: `y 0.45s cubic-bezier(0.34,1.56,0.64,1) ${transitionDelay}`,
                  }}
                >
                  {day.calories}
                </text>
              )}

              {/* Day label below */}
              <text
                x={cx}
                y={chartHeight - 10}
                textAnchor="middle"
                fontSize={9.5}
                fontWeight="500"
                fill={MUTED}
                fontFamily="'Plus Jakarta Sans', sans-serif"
              >
                {day.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
