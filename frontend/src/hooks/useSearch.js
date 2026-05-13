// src/hooks/useSearch.js
import { useState, useEffect, useCallback, useRef } from 'react';
import { searchContent } from '../services/api';

const DEFAULT_STATE = {
  results: [],
  total: 0,
  page: 1,
  loading: false,
  error: null,
};

export function useSearch() {
  const [query, setQuery]           = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [contentType, setContentType]   = useState('');
  const [language, setLanguage]         = useState('');
  const [search, setSearch]             = useState(DEFAULT_STATE);

  // Debounce query input
  const debounceRef = useRef(null);

  const doSearch = useCallback(async (q, tags, type, lang, page = 1) => {
    setSearch(s => ({ ...s, loading: true, error: null }));
    try {
      const data = await searchContent({ query: q, tags, contentType: type, language: lang, page });
      setSearch({
        results: data.results,
        total:   data.total,
        page,
        loading: false,
        error:   null,
      });
    } catch (err) {
      setSearch(s => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  // Re-search whenever filters change (debounced for text query)
  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      doSearch(query, selectedTags, contentType, language);
    }, query ? 350 : 0);
    return () => clearTimeout(debounceRef.current);
  }, [query, selectedTags, contentType, language, doSearch]);

  const toggleTag = useCallback((tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }, []);

  const clearTags = useCallback(() => setSelectedTags([]), []);

  const clearAll = useCallback(() => {
    setQuery('');
    setSelectedTags([]);
    setContentType('');
    setLanguage('');
  }, []);

  return {
    // State
    query, setQuery,
    selectedTags, toggleTag, clearTags,
    contentType, setContentType,
    language, setLanguage,
    // Results
    results: search.results,
    total:   search.total,
    loading: search.loading,
    error:   search.error,
    // Actions
    clearAll,
    refetch: () => doSearch(query, selectedTags, contentType, language),
  };
}
