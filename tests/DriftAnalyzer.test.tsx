import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DriftAnalyzer } from '../src/components/DriftAnalyzer';

describe('DriftAnalyzer', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders without crash', () => {
    render(<DriftAnalyzer />);
  });

  it('renders spec input pane and implementation input pane on initial load', () => {
    render(<DriftAnalyzer />);
    expect(screen.getByLabelText(/specification/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/implementation/i)).toBeInTheDocument();
  });

  it('pre-fills spec and implementation with example content on load', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i) as HTMLTextAreaElement;
    const implInput = screen.getByLabelText(/implementation/i) as HTMLTextAreaElement;
    expect(specInput.value.length).toBeGreaterThan(0);
    expect(specInput.value).toContain('login');
    expect(implInput.value.length).toBeGreaterThan(0);
    expect(implInput.value.toLowerCase()).toContain('login');
    // Example spec mentions 2FA, example impl should NOT (creates meaningful drift)
    expect(specInput.value.toLowerCase()).toContain('2fa');
    expect(implInput.value.toLowerCase()).not.toContain('2fa');
  });

  it('shows Drift Score gauge in center, initially showing placeholder', () => {
    render(<DriftAnalyzer />);
    const placeholder = screen.getByTestId('drift-score-value');
    expect(placeholder.textContent).toBe('—');
  });

  it('typing in spec pane updates character count', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    fireEvent.change(specInput, { target: { value: 'hello world test' } });
    expect(screen.getByTestId('spec-char-count')).toHaveTextContent('16');
  });

  it('typing in implementation pane updates character count', () => {
    render(<DriftAnalyzer />);
    const implInput = screen.getByLabelText(/implementation/i);
    fireEvent.change(implInput, { target: { value: 'hello implementation test' } });
    expect(screen.getByTestId('impl-char-count')).toHaveTextContent('25');
  });

  it('clicking "Analyze" with both panes populated computes and displays Drift Score', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    fireEvent.change(specInput, { target: { value: 'user login password authentication session' } });
    fireEvent.change(implInput, { target: { value: 'user login password authentication session' } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    const scoreEl = screen.getByTestId('drift-score-value');
    expect(scoreEl.textContent).not.toBe('—');
    expect(Number(scoreEl.textContent)).toBe(0);
  });

  it('clicking "Analyze" with empty spec pane shows validation message', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    // Clear the pre-filled example spec
    fireEvent.change(specInput, { target: { value: '' } });
    fireEvent.change(implInput, { target: { value: 'some implementation text' } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    expect(screen.getByText(/specification.*required|enter.*spec/i)).toBeInTheDocument();
  });

  it('clicking "Analyze" with empty implementation pane shows validation message', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    // Clear the pre-filled example implementation
    fireEvent.change(implInput, { target: { value: '' } });
    fireEvent.change(specInput, { target: { value: 'some spec text' } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    expect(screen.getByText(/implementation.*required|enter.*implementation/i)).toBeInTheDocument();
  });

  it('after analysis, Gap Report section renders with unmatched spec terms', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    fireEvent.change(specInput, { target: { value: 'user must reset password via email link' } });
    fireEvent.change(implInput, { target: { value: 'password reset sends SMS code' } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    const gapReport = screen.getByTestId('gap-report');
    expect(gapReport).toBeInTheDocument();
    expect(gapReport.textContent).toContain('email');
    expect(gapReport.textContent).toContain('link');
  });

  it('Gap Report shows "No gaps detected — strong alignment" when score is low', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    const text = 'user login password authentication session';
    fireEvent.change(specInput, { target: { value: text } });
    fireEvent.change(implInput, { target: { value: text } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    expect(screen.getByText(/no gaps detected/i)).toBeInTheDocument();
  });

  it('Drift Score uses accent color proportional to severity (low = neutral, high = #C7452E)', () => {
    render(<DriftAnalyzer />);
    const specInput = screen.getByLabelText(/specification/i);
    const implInput = screen.getByLabelText(/implementation/i);
    // High drift — completely disjoint
    fireEvent.change(specInput, { target: { value: 'authentication authorization password secure' } });
    fireEvent.change(implInput, { target: { value: 'database migration index performance' } });
    fireEvent.click(screen.getByRole('button', { name: /analyze/i }));
    const scoreEl = screen.getByTestId('drift-score-value');
    expect(scoreEl).toHaveClass('text-primary');
  });
});
