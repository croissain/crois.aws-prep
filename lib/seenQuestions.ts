/**
 * Remembers which questions appeared in past mock tests, per exam, so new tests can prefer fresh ones.
 * Stored as questionId -> test number (higher = more recent). Kept apart from exam history,
 * which only keeps the last few results and can be cleared.
 */
export type SeenStore = Record<string, number>;

const key = (examId: string) => `crois.aws-prep:seen:${examId}`;

export function loadSeen(examId: string): SeenStore {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(key(examId)) || "{}"); } catch { return {}; }
}

export function recordSeen(examId: string, questionIds: string[]) {
  const seen = loadSeen(examId);
  const testNumber = Math.max(0, ...Object.values(seen)) + 1;
  questionIds.forEach(id => { seen[id] = testNumber; });
  try { localStorage.setItem(key(examId), JSON.stringify(seen)); } catch { /* Storage full or blocked: tests still work, just without repeat avoidance. */ }
}
