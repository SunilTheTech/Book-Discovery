// src/services/api.js
// All HTTP calls to the Python FastAPI backend

import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach auth token if present ──
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Response interceptor: normalize errors ──
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const message = err.response?.data?.detail || err.message || 'Unknown error';
    return Promise.reject(new Error(message));
  }
);

// ───────────────────────────────────────────────────────
// Search
// ───────────────────────────────────────────────────────

/**
 * Full search: keyword + tag filter + content_type + language
 * GET /api/search?q=...&tags=...&content_type=...&language=...&page=1&size=20
 */
export const searchContent = async ({ query = '', tags = [], contentType = '', language = '', page = 1, size = 20 }) => {
  const params = new URLSearchParams();
  if (query)        params.set('q', query);
  if (tags.length)  params.set('tags', tags.join(','));
  if (contentType)  params.set('content_type', contentType);
  if (language)     params.set('language', language);
  params.set('page', page);
  params.set('size', size);
  return api.get(`/search?${params.toString()}`);
};

// ───────────────────────────────────────────────────────
// Tags
// ───────────────────────────────────────────────────────

/** GET /api/tags — all available hashtags */
export const fetchAllTags = () => api.get('/tags');

/** GET /api/tags/popular?limit=20 — trending tags */
export const fetchPopularTags = (limit = 20) =>
  api.get(`/tags/popular?limit=${limit}`);

// ───────────────────────────────────────────────────────
// Books
// ───────────────────────────────────────────────────────

/** GET /api/books — all books */
export const fetchBooks = () => api.get('/books');

/** GET /api/books/:id — single book */
export const fetchBook = (id) => api.get(`/books/${id}`);

// ───────────────────────────────────────────────────────
// Content
// ───────────────────────────────────────────────────────

/** GET /api/content/:id — single content item */
export const fetchContentById = (id) => api.get(`/content/${id}`);

// ───────────────────────────────────────────────────────
// Authors
// ───────────────────────────────────────────────────────

/** GET /api/authors — all authors */
export const fetchAuthors = () => api.get('/authors');

// ───────────────────────────────────────────────────────
// Stats
// ───────────────────────────────────────────────────────

/** GET /api/stats — books count, content count, tags count */
export const fetchStats = () => api.get('/stats');

export default api;
