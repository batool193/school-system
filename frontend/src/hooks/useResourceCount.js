import { useEffect, useState } from 'react';

// Fetches a list from a service and exposes its count, for dashboard stat
// tiles. Never fabricates a number — `error` is surfaced so the tile can
// show "Unavailable" instead of a fake value.
export function useResourceCount(fetcher) {
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetcher()
      .then((items) => {
        if (active) setCount(items.length);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { count, loading, error };
}
