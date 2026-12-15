const results = new Map<string, unknown>();

/* Q-003: a write repeated with the same key returns the first result instead of running again.
   A write that throws is not stored, so the caller can retry with the same key. */
export function once<T>(key: string, write: () => T): T {
  if (results.has(key)) return results.get(key) as T;
  const result = write();
  results.set(key, result);
  return result;
}
