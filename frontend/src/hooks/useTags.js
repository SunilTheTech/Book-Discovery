// src/hooks/useTags.js
import { useState, useEffect } from 'react';
import { fetchAllTags, fetchStats } from '../services/api';

export function useTags() {
  const [tags, setTags]     = useState([]);
  const [stats, setStats]   = useState({ books: 0, content: 0, tags: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [tagsData, statsData] = await Promise.all([
          fetchAllTags(),
          fetchStats(),
        ]);
        if (!cancelled) {
          setTags(tagsData.tags || []);
          setStats(statsData);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  return { tags, stats, loading, error };
}
