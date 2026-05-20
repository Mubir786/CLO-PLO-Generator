import React from 'react';
import './BloomLevel.css';

const BloomLevel = ({ level, count }) => {
  const levels = ['Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
  const colors = ['#e8f4f8', '#b3e5fc', '#81d4fa', '#4fc3f7', '#29b6f6', '#1e88e5'];
  const textColors = ['#0277bd', '#0277bd', '#0277bd', '#0277bd', '#0277bd', '#fff'];

  return (
    <div 
      className="bloom-level"
      style={{ 
        backgroundColor: colors[level - 1],
        color: textColors[level - 1]
      }}
    >
      <div className="bloom-level-number">{level}</div>
      <div className="bloom-level-name">{levels[level - 1]}</div>
      <div className="bloom-level-count">{count} CLOs</div>
    </div>
  );
};

export default BloomLevel;
