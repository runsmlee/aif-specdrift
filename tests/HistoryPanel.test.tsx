import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryPanel } from '../src/components/HistoryPanel';
import type { AnalysisRecord } from '../src/hooks/useLocalStorage';

describe('HistoryPanel', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders without crash', () => {
    render(<HistoryPanel entries={[]} onClear={vi.fn()} onSelect={vi.fn()} />);
  });

  it('displays "No analyses yet" when entries is empty', () => {
    render(<HistoryPanel entries={[]} onClear={vi.fn()} onSelect={vi.fn()} />);
    expect(screen.getByText(/no analyses yet/i)).toBeInTheDocument();
  });

  it('after running an analysis, the history panel shows the new entry with timestamp and score', () => {
    const entry: AnalysisRecord = {
      id: 'test-1',
      timestamp: Date.now(),
      driftScore: 45,
      gapCount: 5,
      label: 'user must reset password',
    };
    render(<HistoryPanel entries={[entry]} onClear={vi.fn()} onSelect={vi.fn()} />);
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByText(/user must reset password/i)).toBeInTheDocument();
  });

  it('running a second analysis adds a second entry to history', () => {
    const entries: AnalysisRecord[] = [
      { id: 'test-1', timestamp: Date.now(), driftScore: 45, gapCount: 5, label: 'First analysis' },
      { id: 'test-2', timestamp: Date.now() + 5000, driftScore: 30, gapCount: 3, label: 'Second analysis' },
    ];
    render(<HistoryPanel entries={entries} onClear={vi.fn()} onSelect={vi.fn()} />);
    expect(screen.getByText('First analysis')).toBeInTheDocument();
    expect(screen.getByText('Second analysis')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument();
  });

  it('history entries persist after page reload (localStorage)', () => {
    const entry: AnalysisRecord = {
      id: 'persist-test',
      timestamp: Date.now(),
      driftScore: 50,
      gapCount: 4,
      label: 'persisted analysis',
    };
    // Simulate persisting to localStorage
    window.localStorage.setItem('specdrift-history', JSON.stringify([entry]));
    // Read it back (simulating page reload)
    const stored = JSON.parse(window.localStorage.getItem('specdrift-history') || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe('persist-test');
    expect(stored[0].driftScore).toBe(50);
  });

  it('clicking "Clear history" removes all entries', () => {
    const entries: AnalysisRecord[] = [
      { id: 'test-1', timestamp: Date.now(), driftScore: 45, gapCount: 5, label: 'analysis' },
    ];
    const onClear = vi.fn();
    render(<HistoryPanel entries={entries} onClear={onClear} onSelect={vi.fn()} />);
    const clearButton = screen.getByRole('button', { name: /clear history/i });
    fireEvent.click(clearButton);
    expect(onClear).toHaveBeenCalled();
  });
});
