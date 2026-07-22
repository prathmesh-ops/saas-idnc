import { useState, useEffect, useCallback } from 'react';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

interface UseCachedDataOptions {
  ttl?: number; // Time to live in milliseconds (default: 5 minutes)
}

/**
 * Custom hook for caching API responses with TTL
 * @param key - Unique cache key
 * @param fetcher - Function to fetch data
 * @param options - Cache options (ttl in milliseconds)
 */
export function useCachedData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseCachedDataOptions = {}
) {
  const { ttl = 5 * 60 * 1000 } = options; // Default 5 minutes
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Check localStorage cache first
      const cacheKey = `cache_${key}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const entry: CacheEntry<T> = JSON.parse(cached);
        const cacheAge = Date.now() - entry.timestamp;
        
        // Use cached data if still valid
        if (cacheAge < ttl) {
          setData(entry.data);
          setLoading(false);
          return;
        }
      }

      // Fetch fresh data
      const freshData = await fetcher();
      setData(freshData);

      // Cache the result
      const cacheEntry: CacheEntry<T> = {
        data: freshData,
        timestamp: Date.now(),
      };
      localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [key, fetcher, ttl]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Function to manually invalidate cache
  const invalidateCache = useCallback(() => {
    const cacheKey = `cache_${key}`;
    localStorage.removeItem(cacheKey);
    fetchData();
  }, [key, fetchData]);

  return { data, loading, error, refetch: fetchData, invalidateCache };
}

/**
 * Hook to clear all cache entries matching a pattern
 */
export function useCacheInvalidation() {
  const invalidatePattern = useCallback((pattern: string) => {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(`cache_${pattern}`)) {
        localStorage.removeItem(key);
      }
    });
  }, []);

  const invalidateAll = useCallback(() => {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('cache_')) {
        localStorage.removeItem(key);
      }
    });
  }, []);

  return { invalidatePattern, invalidateAll };
}
