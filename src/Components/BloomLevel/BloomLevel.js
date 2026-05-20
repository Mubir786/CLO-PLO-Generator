import React from 'react';

const BloomLevel = ({ level }) => {
  const getLevelColor = (lvl) => {
    switch(lvl.toLowerCase()) {
      case 'remember': return { bg: '#e0f2fe', text: '#0284c7' }; // Sky
      case 'understand': return { bg: '#dcfce7', text: '#16a34a' }; // Green
      case 'apply': return { bg: '#fef9c3', text: '#ca8a04' }; // Yellow
      case 'analyze': return { bg: '#ffedd5', text: '#ea580c' }; // Orange
      case 'evaluate': return { bg: '#fee2e2', text: '#dc2626' }; // Red
      case 'create': return { bg: '#f3e8ff', text: '#9333ea' }; // Purple
      default: return { bg: '#f1f5f9', text: '#475569' }; // Slate
    }
  };

  const colors = getLevelColor(level);

  return (
    <span style={{
      backgroundColor: colors.bg,
      color: colors.text,
      padding: '0.25rem 0.75rem',
      borderRadius: 'var(--radius-full)',
      fontSize: '0.8rem',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    }}>
      {level}
    </span>
  );
};

export default BloomLevel;
