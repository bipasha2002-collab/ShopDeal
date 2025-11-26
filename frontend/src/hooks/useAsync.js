import { useEffect, useState } from 'react';

export const useAsync = (asyncFn, deps = [], options = {}) => {
  const { immediate = true } = options;
  const [loading, setLoading] = useState(immediate);
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (!immediate) return undefined;

    const run = async () => {
      setLoading(true);
      try {
        const response = await asyncFn();
        if (mounted) {
          setData(response);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    run();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, setData };
};
