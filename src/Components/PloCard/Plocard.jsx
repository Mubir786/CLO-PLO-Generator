import React from 'react';
import './PloCard.css';

const PloCard = ({ plo }) => {
  const getCoverageColor = (coverage) => {
    if (coverage >= 80) return '#4caf50';
    if (coverage >= 60) return '#ffc107';
    return '#f44336';
  };

  return (
    <div className="plo-card">
      <div className="plo-header">
        <h3>{plo.name}</h3>
      </div>
      <div className="plo-coverage">
        <div className="coverage-bar">
          <div 
            className="coverage-fill"
            style={{ width: `${plo.coverage}%`, backgroundColor: getCoverageColor(plo.coverage) }}
          ></div>
        </div>
        <span className="coverage-percentage">{plo.coverage}%</span>
      </div>
      <p className="coverage-label">CLO Coverage</p>
    </div>
  );
};

export default PloCard;
