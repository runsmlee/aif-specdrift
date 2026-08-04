import { useState, useCallback } from 'react';
import { DriftScore } from './DriftScore';
import { GapReport } from './GapReport';
import { computeDriftScore, findGaps, type GapItem } from '../lib/driftDetection';
import type { AnalysisRecord } from '../hooks/useLocalStorage';

/** Pre-filled example spec — demonstrates the tool instantly on first load */
const EXAMPLE_SPEC = `User login should support email/password authentication, enforce rate limiting after 5 failed attempts, require 2FA verification for new devices, and return structured error codes for each failure type.`;

/** Pre-filled example implementation — missing 2FA and rate limiting */
const EXAMPLE_IMPL = `Login page validates email and password against the user database, issues a JWT session token on success, and returns standardized error responses for invalid credentials or missing fields.`;

interface DriftAnalyzerProps {
  onAnalysisComplete?: (record: AnalysisRecord) => void;
}

/**
 * The core dual-pane drift analysis workspace.
 * Left pane: specification text. Right pane: implementation text.
 * Center: live Drift Score gauge.
 *
 * Panes are pre-filled with a realistic example so first-time visitors
 * can click "Analyze Drift" immediately and see value.
 */
export function DriftAnalyzer({ onAnalysisComplete }: DriftAnalyzerProps) {
  const [specText, setSpecText] = useState(EXAMPLE_SPEC);
  const [implText, setImplText] = useState(EXAMPLE_IMPL);
  const [driftScore, setDriftScore] = useState<number | null>(null);
  const [gaps, setGaps] = useState<GapItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(() => {
    // Validation
    if (!specText.trim()) {
      setError('Please enter specification text to analyze.');
      return;
    }
    if (!implText.trim()) {
      setError('Please enter implementation text to analyze.');
      return;
    }
    setError(null);

    // Run the real NLP algorithm (instant — no network call)
    const score = computeDriftScore(specText, implText);
    const gapResults = findGaps(specText, implText);

    setDriftScore(score);
    setGaps(gapResults);

    // Track analytics
    if (typeof window !== 'undefined' && window.aif?.track) {
      window.aif.track('analysis_run', {
        drift_score: score,
        gap_count: gapResults.length,
        spec_length: specText.length,
        impl_length: implText.length,
      });
      if (score > 60) {
        window.aif.track('drift_alert_triggered', {
          drift_score: score,
          gap_count: gapResults.length,
        });
      }
    }

    // Persist to history
    const label = specText.trim().slice(0, 50);
    const record: AnalysisRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      driftScore: score,
      gapCount: gapResults.length,
      label,
    };
    onAnalysisComplete?.(record);
  }, [specText, implText, onAnalysisComplete]);

  const canAnalyze = specText.trim().length > 0 || implText.trim().length > 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="animate-fade-in-fast rounded-lg border border-primary-400/40 bg-primary-900/20 px-4 py-3 flex items-center gap-3"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-primary-400" aria-hidden="true">
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 5v3.5M8 10.5v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="text-sm text-primary-200">{error}</span>
        </div>
      )}

      {/* Dual-pane workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 lg:gap-6 items-start">
        {/* Spec pane */}
        <div className="flex flex-col gap-2 animate-fade-in">
          <div className="flex items-center justify-between px-0.5">
            <label
              htmlFor="spec-input"
              className="text-sm font-medium text-gray-300 flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70" aria-hidden="true" />
              Specification
            </label>
            <span className="text-2xs text-gray-600 uppercase tracking-wide font-medium">
              Source
            </span>
          </div>
          <div className="input-pane h-56 lg:h-64">
            <textarea
              id="spec-input"
              aria-label="Specification"
              placeholder="Paste your requirements spec here..."
              value={specText}
              onChange={(e) => setSpecText(e.target.value)}
            />
          </div>
          <div className="flex justify-between text-2xs text-gray-600 px-0.5">
            <span>
              <span data-testid="spec-char-count">{specText.length}</span> characters
            </span>
            <span>{specText.trim() ? `${specText.trim().split(/\s+/).length} words` : ''}</span>
          </div>
        </div>

        {/* Center: Drift Score gauge + Analyze button */}
        <div className="flex flex-col items-center justify-center gap-5 py-2 lg:px-6 lg:min-h-[16rem]">
          <DriftScore score={driftScore} />
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!canAnalyze}
            className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all duration-200 ease-out-soft hover:bg-primary-600 hover:shadow-elevated active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed disabled:shadow-none min-h-[44px]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="transition-transform group-hover:scale-110">
              <path d="M2 7h10M7 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Analyze Drift
          </button>
        </div>

        {/* Implementation pane */}
        <div className="flex flex-col gap-2 animate-fade-in">
          <div className="flex items-center justify-between px-0.5">
            <label
              htmlFor="impl-input"
              className="text-sm font-medium text-gray-300 flex items-center gap-2"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary-400/70" aria-hidden="true" />
              Implementation
            </label>
            <span className="text-2xs text-gray-600 uppercase tracking-wide font-medium">
              Built
            </span>
          </div>
          <div className="input-pane h-56 lg:h-64">
            <textarea
              id="impl-input"
              aria-label="Implementation"
              placeholder="Paste your implementation notes, PR description, or code comments here..."
              value={implText}
              onChange={(e) => setImplText(e.target.value)}
            />
          </div>
          <div className="flex justify-between text-2xs text-gray-600 px-0.5">
            <span>
              <span data-testid="impl-char-count">{implText.length}</span> characters
            </span>
            <span>{implText.trim() ? `${implText.trim().split(/\s+/).length} words` : ''}</span>
          </div>
        </div>
      </div>

      {/* Gap Report */}
      {driftScore !== null && <GapReport gaps={gaps} />}
    </div>
  );
}
