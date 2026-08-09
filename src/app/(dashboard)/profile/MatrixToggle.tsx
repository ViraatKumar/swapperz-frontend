'use client';

import { useState, useEffect } from 'react';

export default function MatrixToggle() {
  const [enabled, setEnabled] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem('matrix-enabled');
    if (saved !== null) {
      setEnabled(saved === 'true');
    }
  }, []);

  const handleToggle = () => {
    const newState = !enabled;
    setEnabled(newState);
    
    // Dispatch custom event for MatrixBackground to listen to
    const event = new CustomEvent('matrix-toggle', { detail: { enabled: newState } });
    window.dispatchEvent(event);
  };

  if (!mounted) return null;

  return (
    <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 500 }}>Matrix Background Animation</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Turn the falling digital rain on or off</span>
      </div>
      <button 
        onClick={handleToggle}
        style={{
          position: 'relative',
          display: 'inline-flex',
          height: '1.5rem',
          width: '2.75rem',
          flexShrink: 0,
          cursor: 'pointer',
          borderRadius: '9999px',
          border: '2px solid transparent',
          transition: 'background-color 0.2s',
          backgroundColor: enabled ? 'var(--brand-primary)' : 'rgba(255, 255, 255, 0.2)'
        }}
      >
        <span 
          style={{
            pointerEvents: 'none',
            display: 'inline-block',
            height: '1.25rem',
            width: '1.25rem',
            transform: enabled ? 'translateX(1.25rem)' : 'translateX(0)',
            borderRadius: '9999px',
            backgroundColor: 'white',
            transition: 'transform 0.2s',
            boxShadow: '0 1px 3px rgba(0,0,0,0.3)'
          }}
        />
      </button>
    </div>
  );
}
