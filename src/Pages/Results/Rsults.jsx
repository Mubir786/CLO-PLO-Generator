import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import Sidebar from '../../Components/Sidebar/Sidebar';
import CloCard from '../../Components/CloCard/CloCard';
import PloCard from '../../Components/PloCard/Plocard';
import Charts from '../../Components/Charts/Charts';
import { Download } from 'lucide-react';
import './Results.css';

const Results = () => {
  const [results, setResults] = useState(null);
  const [processedResults, setProcessedResults] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const cloResults = sessionStorage.getItem('cloResults');
    if (!cloResults) {
      navigate('/upload');
      return;
    }
    const parsedResults = JSON.parse(cloResults);
    setResults(parsedResults);

    // Calculate PLOs based on CLO mappings
    const calculatePLOs = () => {
      const plos = {};
      const ploList = ['PLO1', 'PLO2', 'PLO3', 'PLO4', 'PLO5', 'PLO6'];
      
      // Initialize PLOs
      ploList.forEach(plo => {
        plos[plo] = {
          id: plo,
          name: plo,
          count: 0,
          associatedClos: []
        };
      });

      // Count CLO mappings and associate CLOs to PLOs
      if (parsedResults.clos) {
        parsedResults.clos.forEach(clo => {
          if (clo.mappedPLOs && Array.isArray(clo.mappedPLOs)) {
            clo.mappedPLOs.forEach(plo => {
              if (plos[plo]) {
                plos[plo].count += 1;
                plos[plo].associatedClos.push({
                  id: clo.id,
                  description: clo.description
                });
              }
            });
          }
        });
      }

      // Calculate coverage percentage (based on proportion of CLOs mapped)
      const totalClos = parsedResults.clos ? parsedResults.clos.length : 1;
      const processedPlos = ploList.map(plo => ({
        ...plos[plo],
        coverage: Math.round((plos[plo].count / totalClos) * 100)
      }));

      return processedPlos;
    };

    const calculatedPlos = calculatePLOs();
    setProcessedResults({
      clos: parsedResults.clos,
      plos: calculatedPlos
    });
  }, [navigate]);

  const handleDownload = () => {
    alert('Download functionality will be implemented soon');
  };

  if (!processedResults) {
    return <div>Loading...</div>;
  }

  return (
    <div className="results-page">
      <Navbar />
      <div className="results-container">
        <Sidebar />
        <div className="results-content">
          <div className="results-header">
            <h1>Generated Outcomes</h1>
            <button className="btn btn-secondary" onClick={handleDownload}>
              <Download size={20} />
              Export Report
            </button>
          </div>

          <div className="results-section">
            <h2>Course Learning Outcomes ({processedResults.clos.length})</h2>
            <div className="clo-grid">
              {processedResults.clos.map(clo => (
                <CloCard key={clo.id} clo={clo} />
              ))}
            </div>
          </div>

          <div className="results-section">
            <h2>Program Outcomes Mapped</h2>
            <div className="plo-details">
              {processedResults.plos.map(plo => (
                <div key={plo.id} className="plo-details-card">
                  <div className="plo-header-section">
                    <h3>{plo.id}</h3>
                    <p className="plo-title">
                      {plo.id === 'PLO1' && 'Engineering Knowledge: Apply knowledge of mathematics, science, engineering fundamentals.'}
                      {plo.id === 'PLO2' && 'Problem Analysis: Identify, formulate, research literature, and analyze complex engineering problems.'}
                      {plo.id === 'PLO3' && 'Design/Development of Solutions: Design solutions for complex engineering problems.'}
                      {plo.id === 'PLO4' && 'Investigation: Conduct investigations of complex problems using research-based knowledge.'}
                      {plo.id === 'PLO5' && 'Modern Tool Usage: Create, select, and apply appropriate techniques, resources, and modern IT tools.'}
                      {plo.id === 'PLO6' && 'The Engineer and Society: Apply reasoning informed by contextual knowledge.'}
                    </p>
                  </div>
                  
                  <div className="plo-coverage-section">
                    <p className="coverage-label">Coverage in this course</p>
                    <div className="coverage-bar">
                      <div 
                        className="coverage-fill"
                        style={{ width: `${plo.coverage}%`, backgroundColor: getCoverageColor(plo.coverage) }}
                      ></div>
                    </div>
                    <p className="coverage-percentage">{plo.coverage}%</p>
                  </div>

                  <div className="associated-clos">
                    <p className="associated-label">Associated CLOs ({plo.associatedClos.length}):</p>
                    {plo.associatedClos.length > 0 ? (
                      <ul className="clo-list">
                        {plo.associatedClos.map((clo, idx) => (
                          <li key={idx} className="clo-item">
                            <strong>{clo.id}:</strong> {clo.description}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="no-clos">No CLOs mapped to this PLO</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="results-actions">
            <button className="btn btn-primary" onClick={() => navigate('/upload')}>
              Generate New
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const getCoverageColor = (coverage) => {
  if (coverage >= 80) return '#4caf50';
  if (coverage >= 60) return '#ffc107';
  return '#f44336';
};

export default Results;
