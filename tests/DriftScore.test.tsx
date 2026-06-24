import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DriftScore } from '../src/components/DriftScore';

describe('DriftScore', () => {
  it('renders without crash', () => {
    render(<DriftScore score={null} />);
  });

  it('displays numeric score when given a value 0-100', () => {
    render(<DriftScore score={42} />);
    const el = screen.getByTestId('drift-score-value');
    expect(el.textContent).toBe('42');
  });

  it('displays placeholder ("—") when score is null', () => {
    render(<DriftScore score={null} />);
    const el = screen.getByTestId('drift-score-value');
    expect(el.textContent).toBe('—');
  });

  it('applies correct color class for low drift (0-25: neutral/green)', () => {
    render(<DriftScore score={10} />);
    const el = screen.getByTestId('drift-score-value');
    expect(el).toHaveClass('text-emerald-400');
  });

  it('applies correct color class for medium drift (26-60: amber)', () => {
    render(<DriftScore score={40} />);
    const el = screen.getByTestId('drift-score-value');
    expect(el).toHaveClass('text-amber-400');
  });

  it('applies correct color class for high drift (61-100: #C7452E accent)', () => {
    render(<DriftScore score={80} />);
    const el = screen.getByTestId('drift-score-value');
    expect(el).toHaveClass('text-primary');
  });
});
