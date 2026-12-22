import { useState } from "react";
export function useStored<T>(key: string, fallback: T): [T, (next: T) => void] {
  const [value, set] = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback,
  );
  return [
    value,
    (next) => {
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
    },
  ];
}
