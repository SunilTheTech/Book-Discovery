// src/components/SearchBar.jsx
import React, { useRef, useEffect } from 'react';

const SearchBar = ({ value, onChange, placeholder, autoFocus }) => {
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      {/* Search icon */}
      <span style={{
        position: 'absolute', left: '20px', top: '50%',
        transform: 'translateY(-50%)',
        fontSize: '18px', pointerEvents: 'none',
        userSelect: 'none',
      }}>
        🔍
      </span>

      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || 'Search by question, quote, topic, hashtag, author...'}
        aria-label="Search books"
        style={{
          width: '100%',
          padding: '18px 52px 18px 54px',
          borderRadius: 'var(--radius-lg)',
          border: '1.5px solid var(--border-purple)',
          background: 'rgba(255,255,255,0.05)',
          color: 'var(--text-primary)',
          fontSize: '15px',
          fontFamily: 'var(--font-sans)',
          boxShadow: 'var(--shadow-glow)',
          transition: 'var(--transition)',
        }}
        onFocus={e => {
          e.target.style.borderColor = '#c084fc';
          e.target.style.boxShadow = 'var(--shadow-glow-active)';
        }}
        onBlur={e => {
          e.target.style.borderColor = 'var(--border-purple)';
          e.target.style.boxShadow = 'var(--shadow-glow)';
        }}
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={() => onChange('')}
          aria-label="Clear search"
          style={{
            position: 'absolute', right: '16px', top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(255,255,255,0.1)', border: 'none',
            cursor: 'pointer', width: '28px', height: '28px',
            borderRadius: '50%', color: 'rgba(255,255,255,0.6)',
            fontSize: '13px', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            transition: 'var(--transition)',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBar;
