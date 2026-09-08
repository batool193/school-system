import { useEffect, useState } from 'react';

// Loads select options from a service call. Used for dropdowns whose data
// must come from the backend (students, classes, teachers, etc.) rather than
// being hardcoded.
export function useAsyncOptions(fetcher, mapOption) {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetcher()
      .then((items) => {
        if (active) setOptions(items.map(mapOption));
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load options');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { options, loading, error };
}
