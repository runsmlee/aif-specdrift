/**
 * Drift Detection NLP Library
 *
 * Client-side TF-IDF + cosine similarity algorithm for detecting
 * spec-to-implementation drift.
 */

// Common English stop words
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'be',
  'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'could', 'should', 'may', 'might', 'must', 'shall', 'can',
  'need', 'dare', 'ought', 'used', 'it', 'its', 'they', 'them', 'their',
  'there', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she',
  'we', 'me', 'my', 'your', 'his', 'her', 'our', 'us', 'him', 'if',
  'then', 'else', 'when', 'where', 'why', 'how', 'all', 'any', 'both',
  'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor',
  'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't',
  'just', 'don', 'now', 'about', 'above', 'after', 'again', 'against',
  'below', 'during', 'further', 'here', 'into', 'off', 'out', 'over',
  'under', 'up', 'down', 'through', 'between', 'once',
]);

/**
 * Tokenize text into lowercase alphanumeric terms, removing punctuation and stop words.
 */
export function tokenize(text: string): string[] {
  if (!text || text.trim().length === 0) return [];

  // Extract alphanumeric words (2+ chars), convert to lowercase
  const rawTokens = text
    .toLowerCase()
    .match(/[a-z0-9]{2,}/g) ?? [];

  // Filter stop words
  return rawTokens.filter((token) => !STOP_WORDS.has(token));
}

/**
 * Compute term frequency (TF) for a document.
 * Returns a Map of term → raw count.
 */
function termFrequency(tokens: string[]): Map<string, number> {
  const tf = new Map<string, number>();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) ?? 0) + 1);
  }
  return tf;
}

/**
 * Compute inverted document frequency (IDF) for the corpus.
 * IDF(t) = log(N / df(t)) where N = total docs, df(t) = docs containing term t
 */
function computeIDF(corpus: string[][]): Map<string, number> {
  const N = corpus.length;
  const df = new Map<string, number>();

  for (const doc of corpus) {
    const uniqueTerms = new Set(doc);
    for (const term of uniqueTerms) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  for (const [term, count] of df) {
    // Using natural log; add 1 to numerator to avoid division issues
    // and smooth for terms appearing in all docs
    idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
  }
  return idf;
}

/**
 * Compute TF-IDF vector for a document against a corpus.
 * Returns a Map of term → weight.
 */
export function computeTFIDF(
  docTokens: string[],
  corpus: string[][]
): Map<string, number> {
  const tf = termFrequency(docTokens);
  const idf = computeIDF(corpus);

  const tfidf = new Map<string, number>();
  for (const [term, freq] of tf) {
    const idfValue = idf.get(term) ?? 1;
    // Normalize TF by document length
    const normalizedTF = freq / docTokens.length;
    tfidf.set(term, normalizedTF * idfValue);
  }
  return tfidf;
}

/**
 * Compute cosine similarity between two TF-IDF vectors.
 * Returns a value between 0.0 and 1.0.
 */
export function cosineSimilarity(
  v1: Map<string, number>,
  v2: Map<string, number>
): number {
  let dotProduct = 0;
  let mag1 = 0;
  let mag2 = 0;

  // Compute dot product over shared terms
  for (const [term, weight1] of v1) {
    mag1 += weight1 * weight1;
    const weight2 = v2.get(term);
    if (weight2 !== undefined) {
      dotProduct += weight1 * weight2;
    }
  }

  for (const [, weight2] of v2) {
    mag2 += weight2 * weight2;
  }

  const magnitude = Math.sqrt(mag1) * Math.sqrt(mag2);
  if (magnitude === 0) return 0;

  return dotProduct / magnitude;
}

/**
 * Compute the Drift Score (0-100) between spec and implementation text.
 * 0 = perfect alignment, 100 = completely disjoint.
 *
 * Uses TF-IDF + cosine similarity across a 2-document corpus.
 */
export function computeDriftScore(specText: string, implText: string): number {
  const specTokens = tokenize(specText);
  const implTokens = tokenize(implText);

  // Edge case: if either side has no meaningful tokens, drift is maximum
  if (specTokens.length === 0 || implTokens.length === 0) {
    return 100;
  }

  // Build corpus from both documents
  const corpus = [specTokens, implTokens];

  const specTFIDF = computeTFIDF(specTokens, corpus);
  const implTFIDF = computeTFIDF(implTokens, corpus);

  const similarity = cosineSimilarity(specTFIDF, implTFIDF);

  // Convert similarity (0-1) to drift score (100-0)
  const driftScore = Math.round((1 - similarity) * 100);

  return driftScore;
}

export interface GapItem {
  term: string;
  weight: number;
}

/**
 * Find spec terms that have no match in the implementation text.
 * Returns a list of GapItems ranked by TF-IDF weight (descending).
 * Stop words are automatically filtered by tokenize().
 */
export function findGaps(specText: string, implText: string): GapItem[] {
  const specTokens = tokenize(specText);
  const implTokens = tokenize(implText);

  if (specTokens.length === 0) return [];

  // Create a set of implementation terms for fast lookup
  const implTermSet = new Set(implTokens);

  // Build corpus for TF-IDF weighting
  const corpus = [specTokens, implTokens];
  const specTFIDF = computeTFIDF(specTokens, corpus);

  // Find spec terms not present in implementation
  const gaps: GapItem[] = [];
  for (const [term, weight] of specTFIDF) {
    if (!implTermSet.has(term)) {
      gaps.push({ term, weight });
    }
  }

  // Sort by TF-IDF weight descending (most important gaps first)
  gaps.sort((a, b) => b.weight - a.weight);

  return gaps;
}
