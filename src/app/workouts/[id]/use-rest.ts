import { useEffect, useState } from 'react';

const STORAGE_KEY = 'rest-ends-at';

export function useRest() {
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    const stored = Number(localStorage.getItem(STORAGE_KEY));

    if (stored > Date.now()) {
      setEndsAt(stored);
    }
  }, []);

  function changeEnd(value: number | null) {
    setEndsAt(value);
    localStorage.setItem(STORAGE_KEY, String(value ?? 0));
  }

  return { endsAt, changeEnd };
}
