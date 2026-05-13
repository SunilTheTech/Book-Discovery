// src/components/ArchitecturePage.jsx
import React from 'react';

const FLOW = [
  { icon: '📄', label: 'CSV / API (Data Source)',
    desc: 'Structured book data: book_name, author, chapter, page_number, content_type, content, summary, hashtags, keywords, language',
    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  { arrow: true, label: '' },
  { icon: '⚙️', label: 'Ingestion Service (Spring Boot)',
    desc: 'Reads CSV → Upsert Author → Upsert Book → Insert content_master → Insert hashtags → Map content_hashtags → Push to Elasticsearch',
    color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
  { arrow: true, label: '' },
  { icon: '🐘', label: 'PostgreSQL (Primary Source of Truth)',
    desc: 'Tables: authors · books · content_master · hashtags · content_hashtags · users',
    color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
  { arrow: true, label: 'CDC / Message Queue (Async)' },
  { icon: '🔄', label: 'Processing Layer (Async Workers)',
    desc: 'NLP Enrichment · Auto Tag Generation · Sentence Embeddings · Vector Indexing',
    color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  { arrow: true, label: '' },
  { icon: '🔍', label: 'Elasticsearch + Vector DB',
    desc: 'Full-text + semantic search index. Document shape: id, book_id, book_name, author, chapter, page_number, content_type, title, content, summary, hashtags, keywords, language, embeddings',
    color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
  { arrow: true, label: '' },
  { icon: '🌐', label: 'Python FastAPI Layer',
    desc: 'GET /api/search · GET /api/tags · GET /api/books · GET /api/content/:id · GET /api/stats · GET /api/authors',
    color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
  { arrow: true, label: '' },
  { icon: '⚛️', label: 'React Web App (This UI)',
    desc: 'Tag-based search · Keyword search · Content type filter · Language filter · Expandable results · Architecture view',
    color: '#c084fc', bg: 'rgba(192,132,252,0.1)' },
];

const SCHEMA = [
  { table: 'authors',          cols: 'id SERIAL PK · name TEXT NOT NULL' },
  { table: 'books',            cols: 'id, title, author_id FK, edition, language, created_at' },
  { table: 'content_master',   cols: 'id, book_id FK, chapter, page_number, content_type, title, content, summary, language' },
  { table: 'hashtags',         cols: 'id SERIAL PK · tag TEXT UNIQUE' },
  { table: 'content_hashtags', cols: 'content_id FK · hashtag_id FK · PRIMARY KEY (content_id, hashtag_id)' },
  { table: 'users',            cols: 'id, name, email UNIQUE, password, google_id, auth_provider, is_active' },
];

const ArchitecturePage = () => (
  <div style={{ maxWidth: '860px', margin: '0 auto', padding: '40px 24px' }}>
    <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', marginBottom: '8px' }}>
      System Architecture
    </h2>
    <p style={{ color: 'var(--text-muted)', marginBottom: '40px', fontSize: '14px', lineHeight: 1.7 }}>
      Complete data flow from CSV ingestion through PostgreSQL, async processing,
      Elasticsearch, FastAPI, to the React frontend.
    </p>

    {/* Flow */}
    <div>
      {FLOW.map((node, i) => {
        if (node.arrow) return (
          <div key={i} style={{
            textAlign: 'center', padding: '6px 0',
            color: 'var(--text-faint)', fontSize: '12px',
            fontFamily: 'var(--font-mono)',
          }}>
            ↓{node.label && <span style={{ color: '#a78bfa', marginLeft: '6px' }}>{node.label}</span>}
          </div>
        );
        return (
          <div key={i} style={{
            display: 'flex', alignItems: 'flex-start', gap: '16px',
            padding: '20px 24px', borderRadius: 'var(--radius-md)',
            background: node.bg,
            border: `1px solid ${node.color}30`,
          }}>
            <span style={{ fontSize: '24px', lineHeight: 1, marginTop: '2px', flexShrink: 0 }}>
              {node.icon}
            </span>
            <div>
              <div style={{
                fontSize: '14px', fontWeight: 700, color: node.color,
                marginBottom: '6px', fontFamily: 'var(--font-mono)',
              }}>
                {node.label}
              </div>
              <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.65 }}>
                {node.desc}
              </div>
            </div>
          </div>
        );
      })}
    </div>

    {/* DB Schema */}
    <div style={{ marginTop: '48px' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', marginBottom: '20px' }}>
        PostgreSQL Schema
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {SCHEMA.map(s => (
          <div key={s.table} style={{
            padding: '16px 18px', borderRadius: 'var(--radius-md)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
          }}>
            <div style={{
              fontSize: '12px', color: 'var(--accent-indigo)',
              fontWeight: 700, fontFamily: 'var(--font-mono)',
              marginBottom: '6px',
            }}>
              {s.table}
            </div>
            <div style={{
              fontSize: '11px', color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)', lineHeight: 1.7,
            }}>
              {s.cols}
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* API Endpoints */}
    <div style={{ marginTop: '48px' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '20px', marginBottom: '20px' }}>
        API Endpoints
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[
          { method: 'GET', path: '/api/search',          desc: 'Full search — q, tags, content_type, language, page, size' },
          { method: 'GET', path: '/api/tags',             desc: 'List all hashtags' },
          { method: 'GET', path: '/api/tags/popular',     desc: 'Top trending tags by usage' },
          { method: 'GET', path: '/api/books',            desc: 'All books with author info' },
          { method: 'GET', path: '/api/books/:id',        desc: 'Single book detail' },
          { method: 'GET', path: '/api/content/:id',      desc: 'Single content item' },
          { method: 'GET', path: '/api/authors',          desc: 'All authors' },
          { method: 'GET', path: '/api/stats',            desc: 'Counts: books, content entries, tags' },
          { method: 'POST', path: '/api/ingest/csv',      desc: 'Upload CSV → trigger ingestion pipeline' },
        ].map(ep => (
          <div key={ep.path} style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '12px 16px', borderRadius: 'var(--radius-sm)',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-subtle)',
          }}>
            <span style={{
              padding: '2px 8px', borderRadius: '4px', fontSize: '10px',
              fontWeight: 700, fontFamily: 'var(--font-mono)',
              background: ep.method === 'GET' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
              color:       ep.method === 'GET' ? '#6ee7b7' : '#fbbf24',
              flexShrink: 0,
            }}>
              {ep.method}
            </span>
            <code style={{ fontSize: '12px', color: '#818cf8', fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
              {ep.path}
            </code>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{ep.desc}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default ArchitecturePage;
