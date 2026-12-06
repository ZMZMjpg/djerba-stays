/** Convert Firestore Timestamp / Date / number values to epoch milliseconds. */
export function toMillis(value: unknown): number {
  if (typeof value === "number") return value;
  if (value instanceof Date) return value.getTime();
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof (value as { toMillis?: unknown }).toMillis === "function"
  ) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return 0;
}

/** Make a Firestore document safe to pass from Server to Client Components. */
export function withMillis<T extends Record<string, unknown>>(
  data: T,
  keys: string[] = ["createdAt", "updatedAt"]
): T {
  const result: Record<string, unknown> = { ...data };
  keys.forEach((key) => {
    if (key in result) result[key] = toMillis(result[key]);
  });
  return result as T;
}
