import React from 'react';
import './PloCard.css';

const PloCard = ({ plo }) => {
  return (
    <div className="plo-card">
      <div className="plo-header">
        <span className="plo-id">{plo.id}</span>
      </div>
      <p className="plo-description">{plo.description}</p>
      
      <div className="coverage-bar-container">
        <div className="coverage-label">
          <span>Coverage in this course</span>
          <span className="coverage-value">{plo.coverage}%</span>
        </div>
        <div className="coverage-bar-bg">
          <div 
            className="coverage-bar-fill" 
            style={{ 
              width: `${plo.coverage}%`,
              backgroundColor: plo.coverage > 75 ? 'var(--success)' : plo.coverage > 40 ? 'var(--warning)' : 'var(--danger)'
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default PloCard;
