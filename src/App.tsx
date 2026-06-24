import { useEffect, useCallback } from 'react';
import { DriftAnalyzer } from './components/DriftAnalyzer';
import { HistoryPanel } from './components/HistoryPanel';
import { useLocalStorage, type AnalysisRecord } from './hooks/useLocalStorage';

const STORAGE_KEY = 'specdrift-history';

export default function App() {
  const [history, setHistory] = useLocalStorage<AnalysisRecord[]>(STORAGE_KEY, []);

  const handleAnalysisComplete = useCallback(
    (record: AnalysisRecord) => {
      setHistory((prev) => [...prev, record]);
    },
    [setHistory]
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const handleSelectEntry = useCallback((_entry: AnalysisRecord) => {
    // v1: selecting an entry is a future feature (view past analysis details)
    // For now this is a no-op stub that doesn't break anything
  }, []);

  // Track page view on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('page_view', { path: window.location.pathname });
    }
  }, []);

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Header */}
      <header className="border-b border-surface-border/60 backdrop-blur-sm sticky top-0 z-20 bg-surface/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center shadow-glow">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M3 4.5h5M3 9h8M3 13.5h4"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M13 5l3 3-3 3"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.7"
                  />
                </svg>
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-gray-100">
                SpecDrift
              </h1>
              <p className="text-xs text-gray-500 mt-0 leading-tight hidden sm:block">
                Catch the gap between what you specified and what you built
              </p>
            </div>
          </div>

          {/* Badge: privacy */}
          <div className="flex items-center gap-2 text-xs text-gray-500 bg-surface-light/60 border border-surface-border rounded-full px-3 py-1.5">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <path
                d="M3 5V3.5a3 3 0 016 0V5M2 5h8v5a1 1 0 01-1 1H3a1 1 0 01-1-1V5z"
                stroke="currentColor"
                strokeWidth="1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden sm:inline">100% local</span>
            <span className="sm:hidden">Local</span>
          </div>
        </div>
      </header>

      {/* Main workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
          <DriftAnalyzer onAnalysisComplete={handleAnalysisComplete} />
          <HistoryPanel
            entries={history}
            onClear={handleClearHistory}
            onSelect={handleSelectEntry}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-border/60 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <p className="text-xs text-gray-600">
            SpecDrift runs entirely in your browser — no data leaves your device.
          </p>
          <p className="text-xs text-gray-700 font-mono hidden sm:block">
            TF-IDF · cosine similarity
          </p>
        </div>
      </footer>
    </div>
  );
}
