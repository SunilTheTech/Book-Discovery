// src/components/Sidebar.jsx
import React, { useState } from 'react';
import TagPill from './TagPill';

const CONTENT_TYPES = ['quote', 'story', 'doha', 'topic', 'question', 'example'];
const LANGUAGES     = [{ value: 'en', label: 'English' }, { value: 'hi', label: 'हिन्दी' }, { value: 'ma', label: 'मराठी' }];

const TYPE_ICONS = { quote: '❝', story: '📖', doha: '🎵', topic: '📌', question: '❓', example: '💡' };

const Sidebar = ({
  stats,
  tags,
  tagsLoading,
  selectedTags, toggleTag, clearTags,
  contentType, setContentType,
  language, setLanguage,
}) => {
  const [tagFilter, setTagFilter]     = useState('');
  const [showAllTags, setShowAllTags] = useState(false);

  const filteredTags = tags.filter(t =>
    t.toLowerCase().includes(tagFilter.toLowerCase())
  );
  const visibleTags = showAllTags ? filteredTags : filteredTags.slice(0, 24);

  const filterBtn = (active, onClick, children, activeColor = '#818cf8') => (
    <button
      onClick={onClick}
      style={{
        padding: '4px 12px', borderRadius: '6px', cursor: 'pointer',
        fontSize: '11px', fontWeight: 600,
        fontFamily: 'var(--font-mono)',
        border:  active ? `1px solid ${activeColor}` : '1px solid rgba(255,255,255,0.1)',
        background: active ? `${activeColor}22` : 'rgba(255,255,255,0.03)',
        color:   active ? activeColor : 'rgba(255,255,255,0.4)',
        transition: 'var(--transition)',
      }}
    >
      {children}
    </button>
  );

  return (
    <aside style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
        {[
          { label: 'Books',   value: stats.books },
          { label: 'Entries', value: stats.content },
          { label: 'Tags',    value: stats.tags },
        ].map(s => (
          <div key={s.label} style={{
            padding: '12px 8px', textAlign: 'center',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-md)',
          }}>
            <div style={{ fontSize: '20px', fontWeight: 700, color: '#c084fc', fontFamily: 'var(--font-mono)' }}>
              {s.value}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* ── Filters ── */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)', padding: '20px',
      }}>
        <div style={{
          fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase',
          letterSpacing: '0.1em', marginBottom: '16px', fontFamily: 'var(--font-mono)',
        }}>
          Filters
        </div>

        {/* Content type */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>
            Content Type
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {filterBtn(contentType === '', () => setContentType(''), 'All')}
            {CONTENT_TYPES.map(t =>
              filterBtn(contentType === t, () => setContentType(contentType === t ? '' : t),
                `${TYPE_ICONS[t]} ${t}`, '#818cf8')
            )}
          </div>
        </div>

        {/* Language */}
        <div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '8px' }}>
            Language
          </div>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {filterBtn(language === '', () => setLanguage(''), 'All', '#6ee7b7')}
            {LANGUAGES.map(l =>
              filterBtn(language === l.value, () => setLanguage(language === l.value ? '' : l.value),
                l.label, '#6ee7b7')
            )}
          </div>
        </div>
      </div>

      {/* ── Tag Browser ── */}
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-lg)', padding: '20px',
        flex: 1,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <div style={{
            fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase',
            letterSpacing: '0.1em', fontFamily: 'var(--font-mono)',
          }}>
            Browse Tags
          </div>
          {selectedTags.length > 0 && (
            <button onClick={clearTags} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '10px', color: 'var(--accent-red)',
              fontFamily: 'var(--font-mono)',
            }}>
              Clear ({selectedTags.length})
            </button>
          )}
        </div>

        {/* Tag search input */}
        <input
          value={tagFilter}
          onChange={e => setTagFilter(e.target.value)}
          placeholder="Filter tags..."
          style={{
            width: '100%', padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(255,255,255,0.1)',
            background: 'rgba(255,255,255,0.04)',
            color: 'var(--text-primary)',
            fontSize: '12px',
            fontFamily: 'var(--font-mono)',
            marginBottom: '12px',
          }}
        />

        {tagsLoading ? (
          <div style={{ color: 'var(--text-muted)', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
            Loading tags...
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {visibleTags.map(tag => (
                <TagPill
                  key={tag}
                  tag={tag}
                  selected={selectedTags.includes(tag)}
                  onClick={toggleTag}
                />
              ))}
            </div>

            {filteredTags.length > 24 && (
              <button
                onClick={() => setShowAllTags(s => !s)}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: '11px', color: 'var(--accent-violet)',
                  marginTop: '10px', fontFamily: 'var(--font-mono)',
                  display: 'block',
                }}
              >
                {showAllTags ? '▲ Show less' : `▼ Show all ${filteredTags.length} tags`}
              </button>
            )}
          </>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
