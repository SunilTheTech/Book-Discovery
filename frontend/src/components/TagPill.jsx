// src/components/TagPill.jsx
import React from 'react';

const TagPill = ({ tag, selected, onClick, size = 'md' }) => {
  const isSmall = size === 'sm';
  return (
    <button
      onClick={() => onClick(tag)}
      title={tag}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: isSmall ? '3px 10px' : '5px 14px',
        borderRadius: '999px',
        fontSize: isSmall ? '11px' : '12px',
        fontWeight: 600,
        cursor: 'pointer',
        fontFamily: 'var(--font-mono)',
        border: selected
          ? '1.5px solid #c084fc'
          : '1.5px solid rgba(255,255,255,0.12)',
        background: selected
          ? 'linear-gradient(135deg, rgba(192,132,252,0.25), rgba(99,102,241,0.25))'
          : 'rgba(255,255,255,0.04)',
        color: selected ? '#e879f9' : 'rgba(255,255,255,0.55)',
        transition: 'var(--transition)',
        letterSpacing: '0.01em',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'rgba(192,132,252,0.4)';
          e.currentTarget.style.color = 'rgba(255,255,255,0.8)';
        }
      }}
      onMouseLeave={e => {
        if (!selected) {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
          e.currentTarget.style.color = 'rgba(255,255,255,0.55)';
        }
      }}
    >
      {tag}
    </button>
  );
};

export default TagPill;
