import { useEffect } from 'react';
import type { AnalysisRecord } from '../hooks/useLocalStorage';

interface HistoryPanelProps {
  entries: AnalysisRecord[];
  onClear: () => void;
  onSelect: (entry: AnalysisRecord) => void;
}

/**
 * Renders saved analysis history — a compact trend list
 * showing past drift scores over time.
 */
export function HistoryPanel({ entries, onClear, onSelect }: HistoryPanelProps) {
  // Track history_viewed analytics on mount
  useEffect(() => {
    if (entries.length > 0 && typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('history_viewed', { entry_count: entries.length });
    }
  }, [entries.length]);

  const formatTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHr / 24);

    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHr < 24) return `${diffHr}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString();
  };

  const getScoreColor = (score: number): string => {
    if (score <= 25) return '#34D399';
    if (score <= 60) return '#FBBF24';
    return '#E0846B';
  };

  // Sort entries newest first
  const sortedEntries = [...entries].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <aside
      data-testid="history-panel"
      className="card p-4 lg:sticky lg:top-20 self-start"
      aria-label="Analysis history"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-gray-200">History</h2>
          {entries.length > 0 && (
            <span className="text-2xs text-gray-600 bg-surface px-1.5 py-0.5 rounded font-mono">
              {entries.length}
            </span>
          )}
        </div>
        {entries.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-gray-500 hover:text-primary-300 transition-colors min-h-[44px] flex items-center px-2 -mr-2"
            aria-label="Clear history"
          >
            Clear
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
          <div className="w-12 h-12 rounded-full bg-surface border border-surface-border flex items-center justify-center mb-3">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gray-600" aria-hidden="true">
              <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.25" />
              <path d="M10 6v4M10 13v0.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
          </div>
          <p className="text-sm text-gray-400 font-medium mb-1">No analyses yet</p>
          <p className="text-xs text-gray-600 leading-relaxed max-w-[200px]">
            Run your first drift analysis and it'll appear here for comparison.
          </p>
        </div>
      ) : (
        <ul className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
          {sortedEntries.map((entry, index) => (
            <li key={entry.id} className="animate-fade-in-fast">
              <button
                type="button"
                onClick={() => onSelect(entry)}
                className="w-full text-left rounded-lg border border-surface-border bg-surface p-3
                           hover:border-surface-border-light hover:bg-surface-lighter
                           transition-all duration-200 ease-out-soft
                           cursor-pointer group min-h-[44px]"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span
                    className="text-xl font-bold tabular-nums leading-none"
                    style={{ color: getScoreColor(entry.driftScore) }}
                  >
                    {entry.driftScore}
                  </span>
                  <span className="text-2xs text-gray-600 tabular-nums">
                    {formatTime(entry.timestamp)}
                  </span>
                </div>
                <p className="text-xs text-gray-400 truncate group-hover:text-gray-300 transition-colors" title={entry.label}>
                  {entry.label}
                </p>
                <div className="flex items-center gap-2 mt-1.5">
                  {index < sortedEntries.length - 1 && (
                    <TrendIndicator
                      current={entry.driftScore}
                      previous={sortedEntries[index + 1].driftScore}
                    />
                  )}
                  <span className="text-2xs text-gray-600">
                    {entry.gapCount} {entry.gapCount === 1 ? 'gap' : 'gaps'}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

function TrendIndicator({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const diff = current - previous;
  if (diff === 0) return null;

  const improved = diff < 0;
  return (
    <span
      className={`text-2xs font-medium inline-flex items-center gap-0.5 ${
        improved ? 'text-emerald-400/80' : 'text-primary-300/80'
      }`}
      title={improved ? 'Alignment improved' : 'Drift increased'}
    >
      <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
        {improved ? (
          <path d="M4 1.5L6.5 5h-5L4 1.5z" fill="currentColor" />
        ) : (
          <path d="M4 6.5L1.5 3h5L4 6.5z" fill="currentColor" />
        )}
      </svg>
      {Math.abs(diff)}
    </span>
  );
}
