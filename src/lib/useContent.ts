'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

// İçerik nadiren değişir → basit modül-içi cache (stale-while-revalidate değil,
// sayfa ömrü boyunca tek fetch). Dinamik güncelleme için sayfa yenilenmesi yeterli.
const cache = new Map<string, unknown>();

export function useContent<T = any>(path: string | null) {
  const [data, setData] = useState<T | null>(path ? (cache.get(path) as T) ?? null : null);
  const [loading, setLoading] = useState(path ? !cache.has(path) : false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!path) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }
    let active = true;
    if (cache.has(path)) {
      setData(cache.get(path) as T);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    apiFetch<T>(path)
      .then((d) => {
        if (!active) return;
        cache.set(path, d);
        setData(d);
        setLoading(false);
      })
      .catch((e) => {
        if (!active) return;
        setError(String(e?.message || e));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path]);

  return { data, loading, error };
}
