# Test Specifications

## Unit Tests (Vitest + React Testing Library)

### driftDetection.test.ts
- [ ] `tokenize()` splits text into lowercase alphanumeric terms, removing punctuation and stop words
- [ ] `tokenize()` returns empty array for empty string input
- [ ] `computeTFIDF()` returns a Map of term → weight for a given document against a corpus
- [ ] `cosineSimilarity()` returns 1.0 for identical vectors
- [ ] `cosineSimilarity()` returns 0.0 for completely disjoint vectors
- [ ] `cosineSimilarity()` returns value between 0 and 1 for partial overlap
- [ ] `computeDriftScore()` returns 0 when spec and implementation are identical
- [ ] `computeDriftScore()` returns high value (>70) when spec and implementation share no terms
- [ ] `computeDriftScore()` returns mid-range value (30-60) for partial overlap
- [ ] `findGaps()` returns list of spec terms NOT present in implementation text
- [ ] `findGaps()` returns empty array when all spec terms appear in implementation
- [ ] `findGaps()` filters out common stop words from gap results
- [ ] `computeDriftScore()` handles edge case of very short spec (single sentence)

### DriftAnalyzer.test.tsx
- [ ] renders without crash
- [ ] renders spec input pane and implementation input pane on initial load
- [ ] shows Drift Score gauge in center, initially showing "—" or placeholder
- [ ] typing in spec pane updates character count
- [ ] typing in implementation pane updates character count
- [ ] clicking "Analyze" with both panes populated computes and displays Drift Score
- [ ] clicking "Analyze" with empty spec pane shows validation message
- [ ] clicking "Analyze" with empty implementation pane shows validation message
- [ ] after analysis, Gap Report section renders with unmatched spec terms
- [ ] Gap Report shows "No gaps detected — strong alignment" when score is low
- [ ] Drift Score uses accent color proportional to severity (low = neutral, high = #C7452E)

### HistoryPanel.test.tsx
- [ ] renders without crash
- [ ] displays "No analyses yet" when localStorage is empty
- [ ] after running an analysis, the history panel shows the new entry with timestamp and score
- [ ] running a second analysis adds a second entry to history
- [ ] history entries persist after page reload (localStorage)
- [ ] clicking "Clear history" removes all entries

### DriftScore.test.tsx
- [ ] renders without crash
- [ ] displays numeric score when given a value 0-100
- [ ] displays placeholder ("—") when score is null
- [ ] applies correct color class for low drift (0-25: neutral/green)
- [ ] applies correct color class for medium drift (26-60: amber)
- [ ] applies correct color class for high drift (61-100: #C7452E accent)

## User Journey Tests

### Primary Workflow
1. App loads → hero shows split-pane (empty spec input | empty implementation input | placeholder Drift Score)
2. User pastes spec text into left pane → character count updates
3. User pastes implementation text into right pane → character count updates
4. User clicks "Analyze" → Drift Score appears (0-100 number), Gap Report renders below with specific unmatched terms
5. Analysis is automatically saved to history panel with timestamp
6. Page reloads → history entries persist from localStorage

### History Tracking Workflow
1. User runs first analysis (score: 45) → history shows entry
2. User updates implementation text and runs again (score: 30) → second entry appears
3. User can see trend: score decreased (improvement)
4. User reloads page → both entries still visible

## Acceptance Criteria Checklist
(Reviewer verifies these against PRD.md features)
- [ ] AC: Given spec "user must reset password via email link" and implementation "password reset sends SMS code", the tool returns Drift Score > 40 and flags "email" and "link" as unmatched spec terms
- [ ] AC: After running two analyses 5 minutes apart, both appear in history panel with timestamps and scores, persisting after page reload
- [ ] AC: User completes a full drift analysis in < 15 seconds on first visit with no instructions
