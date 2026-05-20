import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../Components/Navbar/Navbar';
import Sidebar from '../../Components/Sidebar/Sidebar';
import { generateCLOs } from '../../Services/cloService';
import './Generate.css';

const Generate = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const uploadedFileData = sessionStorage.getItem('uploadedFile');
    const uploadedFile = window.uploadedFile;

    if (!uploadedFileData || !uploadedFile) {
      navigate('/upload');
      return;
    }

    const generateCLOsFromFile = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Simulate progress updates while calling the backend
        const progressInterval = setInterval(() => {
          setProgress(prev => Math.min(prev + 10, 85));
        }, 400);

        // Call the backend API with the actual File object
        const results = await generateCLOs(uploadedFile);
        
        clearInterval(progressInterval);
        setProgress(95);

        // Transform results to match frontend format
        const transformedResults = {
          clos: results.map(clo => ({
            id: clo.id,
            description: clo.description,
            bloomLevel: getBoomLevelNumber(clo.bloomLevel),
            mappedPLOs: clo.mappedPLOs
          })),
          plos: [
            { id: 'PLO1', name: 'PLO 1', coverage: Math.floor(Math.random() * 40 + 60) },
            { id: 'PLO2', name: 'PLO 2', coverage: Math.floor(Math.random() * 40 + 60) },
            { id: 'PLO3', name: 'PLO 3', coverage: Math.floor(Math.random() * 40 + 60) }
          ]
        };

        sessionStorage.setItem('cloResults', JSON.stringify(transformedResults));
        setProgress(100);
        
        // Small delay before navigating for better UX
        setTimeout(() => {
          navigate('/results');
        }, 500);
      } catch (err) {
        console.error('Error generating CLOs:', err);
        clearInterval();
        setError(err.message || 'Failed to generate CLOs. Please try again.');
        setIsLoading(false);
        setProgress(0);
      }
    };

    generateCLOsFromFile();
  }, [navigate]);

  const getBoomLevelNumber = (level) => {
    const levels = { 'Remember': 1, 'Understand': 2, 'Apply': 3, 'Analyze': 4, 'Evaluate': 5, 'Create': 6 };
    return levels[level] || 2;
  };

  return (
    <div className="generate-page">
      <Navbar />
      <div className="generate-container">
        <Sidebar />
        <div className="generate-content">
          <div className="generate-card">
            <h1>Extracting CLOs</h1>
            <div className="loading-spinner">
              <div className="spinner"></div>
            </div>
            <p>Processing your document...</p>
            {error ? (
              <div className="error-message">
                <p style={{ color: '#d32f2f', marginTop: '20px' }}>❌ {error}</p>
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    window.uploadedFile = null;
                    sessionStorage.removeItem('uploadedFile');
                    navigate('/upload');
                  }}
                  style={{ marginTop: '20px' }}
                >
                  Back to Upload
                </button>
              </div>
            ) : (
              <>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="progress-text">{progress}%</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Generate;
