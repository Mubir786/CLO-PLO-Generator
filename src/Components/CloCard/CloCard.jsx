import React from 'react';
import './CloCard.css';

const CloCard = ({ clo }) => {
  const bloomLevels = ['', 'Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'];
  const bloomColors = ['', '#e8f4f8', '#b3e5fc', '#81d4fa', '#4fc3f7', '#29b6f6', '#1e88e5'];

  return (
    <div className="clo-card" style={{ borderTopColor: bloomColors[clo.bloomLevel] }}>
      <div className="clo-header">
        <h3>CLO {clo.id}</h3>
        <span 
          className="bloom-badge"
          style={{ backgroundColor: bloomColors[clo.bloomLevel] }}
        >
          {bloomLevels[clo.bloomLevel]}
        </span>
      </div>
      <p className="clo-description">{clo.description}</p>
      <div className="clo-footer">
        <small>Bloom's Level: {clo.bloomLevel}/6</small>
      </div>
    </div>
  );
};

export default CloCard;
