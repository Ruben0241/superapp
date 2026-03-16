interface Props {
  value: number;   // 0-100
  size?: number;
  strokeWidth?: number;
  calories: number;
  goal: number;
  ringColor?: string;
}

export function ProgressRing({ value, size = 200, strokeWidth = 14, calories, goal }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value, 100);
  const offset = circumference - (pct / 100) * circumference;
  const over = calories > goal;

  const gradientId = over ? 'ring-gradient-over' : 'ring-gradient-ok';

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          {/* Normal gradient: emerald */}
          <linearGradient id="ring-gradient-ok" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          {/* Over-goal gradient: red */}
          <linearGradient id="ring-gradient-over" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#F87171" />
          </linearGradient>
        </defs>

        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E7E5E4"
          strokeWidth={strokeWidth}
        />

        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>

      {/* Center label */}
      <div className="absolute flex flex-col items-center">
        <span
          style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            color: over ? '#DC2626' : '#1C1917',
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            fontFamily: 'inherit',
          }}
        >
          {calories.toLocaleString()}
        </span>
        <span
          style={{
            fontSize: '0.75rem',
            color: '#A8A29E',
            marginTop: '4px',
            fontWeight: 500,
            letterSpacing: '0.05em',
          }}
        >
          kcal
        </span>
      </div>
    </div>
  );
}
