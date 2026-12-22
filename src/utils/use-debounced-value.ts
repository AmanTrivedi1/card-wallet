import { useEffect, useState } from "react";

/** The value once it stops changing for `delayMs`. Undefined until the first delay ends. */
export function useDebouncedValue<T>(value: T, delayMs: number): T | undefined {
  const [debouncedValue, setDebouncedValue] = useState<T>();

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedValue(value), delayMs);
    return () => clearTimeout(timeout);
  }, [delayMs, value]);

  return debouncedValue;
}
