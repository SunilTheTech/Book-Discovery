// src/App.js
import React, { useState } from 'react';
import Header           from './components/Header';
import Sidebar          from './components/Sidebar';
import SearchBar        from './components/SearchBar';
import ContentCard      from './components/ContentCard';
import ArchitecturePage from './components/ArchitecturePage';
import TagPill          from './components/TagPill';
import { useSearch }    from './hooks/useSearch';
import { useTags }      from './hooks/useTags';

function SearchPage() {
  const search = useSearch();
  const { tags, stats, loading: tagsLoading } = useTags();

  return (
    <div style={{
      maxWidth: '1280px', margin: '0 auto',
      padding: '40px 24px',
      display: 'grid',
      gridTemplateColumns: '280px 1fr',
      gap: '32px',
      alignItems: 'start',
    }}>
      {/* ── Sidebar ── */}
      <Sidebar
        stats={stats}
        tags={tags}
        tagsLoading={tagsLoading}
        selectedTags={search.selectedTags}
        toggleTag={search.toggleTag}
        clearTags={search.clearTags}
        contentType={search.contentType}
        setContentType={search.setContentType}
        language={search.language}
        setLanguage={search.setLanguage}
      />

      {/* ── Main ── */}
      <main>
        {/* Search bar */}
        <div style={{ marginBottom: '20px' }}>
          <SearchBar
            value={search.query}
            onChange={search.setQuery}
            autoFocus
          />
        </div>

        {/* Active tag chips */}
        {search.selectedTags.length > 0 && (
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: '8px',
            marginBottom: '20px', alignItems: 'center',
          }}>
            <span style={{
              fontSize: '11px', color: 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
            }}>
              Active:
            </span>
            {search.selectedTags.map(tag => (
              <TagPill key={tag} tag={tag} selected onClick={search.toggleTag} />
            ))}
            <button
              onClick={search.clearTags}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '11px', color: 'var(--accent-red)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              Clear all
            </button>
          </div>
        )}

        {/* Results meta */}
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: '18px',
        }}>
          <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {search.loading
              ? 'Searching...'
              : <><span style={{ color: '#c084fc', fontWeight: 700 }}>{search.total}</span> result{search.total !== 1 ? 's' : ''} found</>
            }
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-faint)', fontFamily: 'var(--font-mono)' }}>
            Powered by Elasticsearch
          </div>
        </div>

        {/* Error */}
        {search.error && (
          <div style={{
            padding: '14px 18px', borderRadius: 'var(--radius-md)',
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.3)',
            color: '#fca5a5', fontSize: '13px', marginBottom: '16px',
          }}>
            ⚠️ {search.error} — make sure the backend is running on port 8000.
          </div>
        )}

        {/* Loading skeleton */}
        {search.loading && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                height: '180px', borderRadius: 'var(--radius-lg)',
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                animation: 'pulse-glow 1.5s ease-in-out infinite',
              }} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!search.loading && search.results.length === 0 && !search.error && (
          <div style={{ textAlign: 'center', padding: '80px 20px', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔭</div>
            <div style={{ fontSize: '20px', fontFamily: 'var(--font-serif)', marginBottom: '8px' }}>
              No results found
            </div>
            <div style={{ fontSize: '13px' }}>
              Try different tags, a broader keyword, or clear the filters
            </div>
          </div>
        )}

        {/* Results */}
        {!search.loading && search.results.length > 0 && (
          <div style={{ display: 'grid', gap: '16px' }}>
            {search.results.map(item => (
              <ContentCard
                key={item.id}
                item={item}
                selectedTags={search.selectedTags}
                onTagClick={search.toggleTag}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('search');

  return (
    <div>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      {activeTab === 'search' ? <SearchPage /> : <ArchitecturePage />}
    </div>
  );
}
