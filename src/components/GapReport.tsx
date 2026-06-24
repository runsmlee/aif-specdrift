import type { GapItem } from '../lib/driftDetection';

interface GapReportProps {
  gaps: GapItem[];
}

/**
 * Renders the Gap Report — a list of spec terms that have no
 * match in the implementation, ranked by TF-IDF weight.
 */
export function GapReport({ gaps }: GapReportProps) {
  if (gaps.length === 0) {
    return (
      <div
        data-testid="gap-report"
        className="animate-scale-in card p-5"
      >
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-sm font-semibold text-gray-200">Gap Report</h3>
          <span className="text-2xs text-gray-600 font-mono">0 terms</span>
        </div>
        <div className="flex items-center gap-3 py-2">
          <div className="w-8 h-8 rounded-full bg-emerald-400/10 flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-emerald-400" aria-hidden="true">
              <path d="M3 7l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="text-sm text-emerald-400/90">
            No gaps detected — strong alignment
          </p>
        </div>
      </div>
    );
  }

  // Find max weight for relative bar scaling
  const maxWeight = gaps[0]?.weight ?? 1;

  return (
    <div
      data-testid="gap-report"
      className="animate-scale-in card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-200">Gap Report</h3>
          <span className="text-2xs text-gray-600 font-mono">
            {gaps.length} unmatched {gaps.length === 1 ? 'term' : 'terms'}
          </span>
        </div>
        <span className="text-2xs text-gray-600">Ranked by TF-IDF weight</span>
      </div>
      <ul className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {gaps.map((gap, index) => (
          <li
            key={gap.term}
            className="flex items-center gap-3 text-sm group"
            data-testid={`gap-item-${index}`}
          >
            <span className="text-primary-300 font-mono min-w-[110px] flex-shrink-0 text-xs group-hover:text-primary-200 transition-colors">
              {gap.term}
            </span>
            <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out-soft"
                style={{
                  width: `${(gap.weight / maxWeight) * 100}%`,
                  background: 'linear-gradient(90deg, #D67453 0%, #C7452E 100%)',
                }}
              />
            </div>
            <span className="text-gray-500 text-xs tabular-nums w-14 text-right font-mono">
              {(gap.weight * 100).toFixed(1)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
