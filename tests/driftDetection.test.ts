import { describe, it, expect } from 'vitest';
import {
  tokenize,
  computeTFIDF,
  cosineSimilarity,
  computeDriftScore,
  findGaps,
} from '../src/lib/driftDetection';

describe('tokenize', () => {
  it('splits text into lowercase alphanumeric terms, removing punctuation and stop words', () => {
    const result = tokenize('The User MUST reset their password!');
    expect(result).toEqual(['user', 'reset', 'password']);
  });

  it('returns empty array for empty string input', () => {
    expect(tokenize('')).toEqual([]);
  });
});

describe('computeTFIDF', () => {
  it('returns a Map of term → weight for a given document against a corpus', () => {
    const doc = ['user', 'login', 'password'];
    const corpus = [
      ['user', 'login', 'password'],
      ['user', 'dashboard'],
      ['login', 'session'],
    ];
    const tfidf = computeTFIDF(doc, corpus);
    expect(tfidf).toBeInstanceOf(Map);
    expect(tfidf.has('user')).toBe(true);
    expect(tfidf.has('login')).toBe(true);
    expect(tfidf.has('password')).toBe(true);
    // 'password' appears in only 1 of 3 docs → higher IDF
    expect(tfidf.get('password')!).toBeGreaterThan(0);
  });
});

describe('cosineSimilarity', () => {
  it('returns 1.0 for identical vectors', () => {
    const v = new Map([
      ['a', 1],
      ['b', 2],
      ['c', 3],
    ]);
    expect(cosineSimilarity(v, v)).toBeCloseTo(1.0, 5);
  });

  it('returns 0.0 for completely disjoint vectors', () => {
    const v1 = new Map([
      ['a', 1],
      ['b', 2],
    ]);
    const v2 = new Map([
      ['c', 3],
      ['d', 4],
    ]);
    expect(cosineSimilarity(v1, v2)).toBeCloseTo(0.0, 5);
  });

  it('returns value between 0 and 1 for partial overlap', () => {
    const v1 = new Map([
      ['a', 1],
      ['b', 1],
      ['c', 1],
    ]);
    const v2 = new Map([
      ['a', 1],
      ['d', 1],
    ]);
    const sim = cosineSimilarity(v1, v2);
    expect(sim).toBeGreaterThan(0);
    expect(sim).toBeLessThan(1);
  });
});

describe('computeDriftScore', () => {
  it('returns 0 when spec and implementation are identical', () => {
    const text = 'user login password reset authentication';
    const score = computeDriftScore(text, text);
    expect(score).toBe(0);
  });

  it('returns high value (>70) when spec and implementation share no terms', () => {
    const spec = 'authentication authorization password secure';
    const impl = 'database migration index performance';
    const score = computeDriftScore(spec, impl);
    expect(score).toBeGreaterThan(70);
  });

  it('returns mid-range value (30-60) for partial overlap', () => {
    const spec = 'user login password authentication dashboard session timeout';
    const impl = 'user login dashboard session analytics reporting export';
    const score = computeDriftScore(spec, impl);
    expect(score).toBeGreaterThanOrEqual(30);
    expect(score).toBeLessThanOrEqual(60);
  });

  it('handles edge case of very short spec (single sentence)', () => {
    const spec = 'The system must validate email addresses.';
    const impl = 'validate email addresses system must';
    const score = computeDriftScore(spec, impl);
    expect(score).toBeLessThan(20);
  });
});

describe('findGaps', () => {
  it('returns list of spec terms NOT present in implementation text', () => {
    const spec = 'user must reset password via email link';
    const impl = 'password reset sends SMS code';
    const gaps = findGaps(spec, impl);
    expect(gaps.length).toBeGreaterThan(0);
    // 'email' and 'link' are in spec but not in impl
    const gapTerms = gaps.map((g) => g.term);
    expect(gapTerms).toContain('email');
    expect(gapTerms).toContain('link');
    expect(gapTerms).toContain('user');
    // 'password' and 'reset' appear in both → not gaps
    expect(gapTerms).not.toContain('password');
    expect(gapTerms).not.toContain('reset');
  });

  it('returns empty array when all spec terms appear in implementation', () => {
    const spec = 'user login password';
    const impl = 'user login password authentication';
    const gaps = findGaps(spec, impl);
    expect(gaps).toEqual([]);
  });

  it('filters out common stop words from gap results', () => {
    const spec = 'the system must be secure';
    const impl = 'database migration performance';
    const gaps = findGaps(spec, impl);
    const gapTerms = gaps.map((g) => g.term);
    // stop words should be filtered
    expect(gapTerms).not.toContain('the');
    expect(gapTerms).not.toContain('must');
    expect(gapTerms).not.toContain('be');
    // but 'secure' and 'system' are not stop words
    expect(gapTerms).toContain('system');
    expect(gapTerms).toContain('secure');
  });
});
