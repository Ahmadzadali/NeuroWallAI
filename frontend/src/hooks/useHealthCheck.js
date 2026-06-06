import { useCallback, useEffect, useState } from 'react';
import { getHealth, getMeta } from '../api/client';

export function useHealthCheck(intervalMs = 10000) {
  const [health, setHealth] = useState({ status: 'checking', model_loaded: false });
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const h = await getHealth();
      setHealth(h);
      setError(null);
      if (h.model_loaded) {
        try {
          const m = await getMeta();
          setMeta(m);
        } catch {
          setMeta(null);
        }
      }
    } catch (e) {
      setHealth({ status: 'offline', model_loaded: false });
      setError(e.message || 'API unreachable');
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, intervalMs);
    return () => clearInterval(id);
  }, [refresh, intervalMs]);

  return { health, meta, error, refresh };
}
