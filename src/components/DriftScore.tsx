interface DriftScoreProps {
  score: number | null;
}

// Gauge geometry constants
const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const STROKE_WIDTH = 6;

/**
 * Renders the drift score gauge — a circular SVG progress ring
 * with the numeric score in the center, colored by severity.
 *
 * The gauge fills clockwise from 12 o'clock.
 * Score 0 = no fill (green), Score 100 = full fill (red).
 */
export function DriftScore({ score }: DriftScoreProps) {
  const colorClass = getScoreColorClass(score);
  const label = getScoreLabel(score);
  const strokeColor = getScoreStrokeColor(score);
  const dashOffset = score !== null
    ? CIRCUMFERENCE - (score / 100) * CIRCUMFERENCE
    : CIRCUMFERENCE;

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      {/* Circular gauge */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg
          width="128"
          height="128"
          viewBox="0 0 128 128"
          className="-rotate-90 transform"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            fill="none"
            stroke="#2A2724"
            strokeWidth={STROKE_WIDTH}
          />
          {/* Progress arc */}
          {score !== null && (
            <circle
              cx="64"
              cy="64"
              r={RADIUS}
              fill="none"
              stroke={strokeColor}
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              className="transition-all duration-700 ease-out-soft"
              style={{ filter: `drop-shadow(0 0 6px ${strokeColor}40)` }}
            />
          )}
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div
            className={`text-5xl font-bold tabular-nums leading-none transition-colors duration-300 ${colorClass}`}
            data-testid="drift-score-value"
          >
            {score === null ? '—' : score}
          </div>
          <div className="text-2xs uppercase tracking-wider text-gray-600 mt-1.5 font-medium">
            Drift Score
          </div>
        </div>
      </div>

      {/* Label */}
      <div className={`text-sm font-medium transition-colors duration-300 ${colorClass}`}>
        {label}
      </div>
    </div>
  );
}

function getScoreColorClass(score: number | null): string {
  if (score === null) return 'text-gray-500';
  if (score <= 25) return 'text-emerald-400';
  if (score <= 60) return 'text-amber-400';
  return 'text-primary';
}

function getScoreStrokeColor(score: number | null): string {
  if (score === null) return '#3A3531';
  if (score <= 25) return '#34D399';
  if (score <= 60) return '#FBBF24';
  return '#E0846B';
}

function getScoreLabel(score: number | null): string {
  if (score === null) return 'Not analyzed';
  if (score <= 10) return 'Near-perfect alignment';
  if (score <= 25) return 'Strong alignment';
  if (score <= 40) return 'Minor drift';
  if (score <= 60) return 'Moderate drift';
  return 'Significant drift';
}
