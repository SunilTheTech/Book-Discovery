// src/components/ContentCard.jsx
import React, { useState } from 'react';
import TagPill from './TagPill';

const TYPE_ICONS = {
  quote:    '❝',
  story:    '📖',
  doha:     '🎵',
  topic:    '📌',
  question: '❓',
  example:  '💡',
};

const TYPE_LABELS = {
  quote:    'Quote',
  story:    'Story',
  doha:     'Doha / Bani',
  topic:    'Topic',
  question: 'Question',
  example:  'Example',
};

const LANG_LABELS = { hi: 'हिन्दी', en: 'English', ma: 'मराठी' };

const ContentCard = ({ item, selectedTags, onTagClick }) => {
  const [expanded, setExpanded] = useState(false);
  const [hovered, setHovered]   = useState(false);

  const langLabel = LANG_LABELS[item.language] || item.language;

  return (
    <article
      className="fade-in"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:    hovered ? 'var(--bg-card-hover)' : 'var(--bg-card)',
        border:        `1px solid ${hovered ? 'rgba(192,132,252,0.3)' : 'var(--border-card)'}`,
        borderRadius:  'var(--radius-lg)',
        padding:       '24px',
        transition:    'var(--transition)',
        transform:     hovered ? 'translateY(-2px)' : 'translateY(0)',
        position:      'relative',
        overflow:      'hidden',
      }}
    >
      {/* Corner glow */}
      <div style={{
        position: 'absolute', top: 0, right: 0,
        width: '120px', height: '120px', pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(192,132,252,0.07) 0%, transparent 70%)',
      }} />

      {/* ── Header ── */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '20px', lineHeight: 1, filter: 'drop-shadow(0 0 6px rgba(192,132,252,0.5))' }}>
            {TYPE_ICONS[item.content_type] || '📄'}
          </span>
          <div>
            <div style={{
              fontSize: '11px', color: '#a78bfa',
              fontFamily: 'var(--font-mono)',
              textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '2px',
            }}>
              {TYPE_LABELS[item.content_type] || item.content_type}
            </div>
            <div style={{
              fontSize: '15px', fontWeight: 700,
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-serif)', lineHeight: 1.3,
            }}>
              {item.title}
            </div>
          </div>
        </div>

        {/* Language badge */}
        <div style={{
          padding: '3px 10px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(255,255,255,0.06)',
          fontSize: '10px', color: 'var(--text-muted)',
          fontFamily: 'var(--font-mono)', textTransform: 'uppercase',
          letterSpacing: '0.05em', flexShrink: 0,
        }}>
          {langLabel}
        </div>
      </div>

      {/* ── Book reference strip ── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '8px 12px', borderRadius: 'var(--radius-sm)',
        background: 'rgba(99,102,241,0.1)',
        border: '1px solid rgba(99,102,241,0.2)',
        marginBottom: '14px', flexWrap: 'wrap',
      }}>
        <span>📚</span>
        <span style={{ fontSize: '12px', color: '#818cf8', fontWeight: 600 }}>
          {item.book_name}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          {item.author}
        </span>
        {item.chapter && (
          <>
            <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{item.chapter}</span>
          </>
        )}
        <span style={{
          marginLeft: 'auto', fontSize: '12px', color: 'var(--accent-green)',
          fontFamily: 'var(--font-mono)', fontWeight: 700,
        }}>
          p.{item.page_number}
        </span>
      </div>

      {/* ── Content text ── */}
      <div style={{
        fontSize: '14px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.75,
        fontFamily: 'var(--font-body)',
        borderLeft: '2px solid rgba(192,132,252,0.4)',
        paddingLeft: '14px', marginBottom: '12px',
        display:           expanded ? 'block' : '-webkit-box',
        WebkitLineClamp:   expanded ? 'unset' : 3,
        WebkitBoxOrient:   'vertical',
        overflow:          expanded ? 'visible' : 'hidden',
      }}>
        {item.content}
      </div>

      {/* ── Summary (expanded only) ── */}
      {expanded && item.summary && (
        <div style={{
          fontSize: '13px', color: 'rgba(255,255,255,0.5)',
          lineHeight: 1.65, marginBottom: '14px', fontStyle: 'italic',
          padding: '10px 14px',
          background: 'rgba(255,255,255,0.03)',
          borderRadius: 'var(--radius-sm)',
        }}>
          💭 {item.summary}
        </div>
      )}

      {/* ── Hashtags ── */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
        {(item.hashtags || []).map(tag => (
          <TagPill
            key={tag}
            tag={tag}
            selected={selectedTags.includes(tag)}
            onClick={onTagClick}
            size="sm"
          />
        ))}
      </div>

      {/* ── Expand toggle ── */}
      <button
        onClick={() => setExpanded(e => !e)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: '11px', color: 'var(--accent-violet)',
          fontFamily: 'var(--font-mono)', padding: 0,
          letterSpacing: '0.05em',
        }}
      >
        {expanded ? '▲ Show less' : '▼ Read more'}
      </button>
    </article>
  );
};

export default ContentCard;
