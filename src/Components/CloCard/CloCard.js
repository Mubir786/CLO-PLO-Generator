import React from 'react';
import BloomLevel from '../BloomLevel/BloomLevel';
import './CloCard.css';

const CloCard = ({ clo }) => {
  return (
    <div className="clo-card">
      <div className="clo-header">
        <span className="clo-id">{clo.id}</span>
        <BloomLevel level={clo.bloomLevel} />
      </div>
      <p className="clo-description">{clo.description}</p>
      
      <div className="clo-mapping">
        <span className="mapping-label">Mapped PLOs:</span>
        <div className="plo-tags">
          {clo.mappedPLOs.map(plo => (
            <span key={plo} className="plo-tag">{plo}</span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CloCard;
