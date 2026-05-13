// src/components/Header.jsx
import React from 'react';

const Badge = ({ label, color }) => (
  <div style={{
    padding: '4px 12px', borderRadius: '6px',
    background: color, fontSize: '10px', fontWeight: 700,
    fontFamily: 'var(--font-mono)', color: 'rgba(255,255,255,0.9)',
    letterSpacing: '0.07em', textTransform: 'uppercase', whiteSpace: 'nowrap',
  }}>
    {label}
  </div>
);

const Header = ({ activeTab, setActiveTab }) => (
  <header style={{
    padding: '20px 40px',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    borderBottom: '1px solid rgba(255,255,255,0.06)',
    backdropFilter: 'blur(10px)',
    position: 'sticky', top: 0, zIndex: 100,
    background: 'var(--bg-glass)',
    gap: '16px', flexWrap: 'wrap',
  }}>
    {/* Brand */}
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <div style={{
        width: '38px', height: '38px', borderRadius: '10px',
        background: 'linear-gradient(135deg, #6366f1, #c084fc)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '18px',
        boxShadow: '0 0 20px rgba(99,102,241,0.4)',
        animation: 'pulse-glow 3s ease-in-out infinite',
      }}>
        📖
      </div>
      <div>
        <div style={{ fontSize: '18px', fontWeight: 700, fontFamily: 'var(--font-serif)', lineHeight: 1 }}>
          Read By Interest
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
          Book Discovery · Tag Search
        </div>
      </div>
    </div>

    {/* Tech stack badges */}
    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
      <Badge label="React"         color="rgba(97,218,251,0.15)"  />
      <Badge label="FastAPI"       color="rgba(16,185,129,0.15)"  />
      <Badge label="PostgreSQL"    color="rgba(99,102,241,0.15)"  />
      <Badge label="Elasticsearch" color="rgba(234,179,8,0.15)"   />
    </div>

    {/* Navigation */}
    <nav style={{ display: 'flex', gap: '4px' }}>
      {[
        { id: 'search', icon: '🔍', label: 'Search' },
        { id: 'arch',   icon: '🏗',  label: 'Architecture' },
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          style={{
            padding: '8px 18px', borderRadius: 'var(--radius-sm)',
            border:  activeTab === tab.id ? '1px solid rgba(192,132,252,0.4)' : '1px solid transparent',
            background: activeTab === tab.id ? 'rgba(192,132,252,0.1)' : 'transparent',
            color:   activeTab === tab.id ? '#e879f9' : 'rgba(255,255,255,0.45)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            transition: 'var(--transition)',
          }}
        >
          {tab.icon} {tab.label}
        </button>
      ))}
    </nav>
  </header>
);

export default Header;
