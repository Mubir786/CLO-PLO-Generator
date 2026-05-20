import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateCLOs } from '../../Services/cloService';
import { Cpu, FileSearch, Sparkles } from 'lucide-react';
import './Generate.css';

const Generate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const file = location.state?.file;
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);
  
  const steps = [
    { text: "Extracting text from document...", icon: <FileSearch size={24} /> },
    { text: "Analyzing educational taxonomy...", icon: <Cpu size={24} /> },
    { text: "Generating Course Learning Outcomes...", icon: <Sparkles size={24} /> },
    { text: "Formatting Course Learning Outcomes...", icon: <Cpu size={24} /> },
    { text: "Finalizing results...", icon: <Sparkles size={24} /> }
  ];

  useEffect(() => {
    if (!file) {
      setError("No file found. Please upload a document first.");
      return;
    }

    // Progress through steps visually
    const interval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1500); // Slower progress to match real API wait times

    // Actual "API" call
    const processData = async () => {
      try {
        const data = await generateCLOs(file);
        // We could store data in context or pass to results, but for now our mock
        // getCLOs will need to be updated to rely on a real DB, 
        // OR we just pass the results via state. Let's pass via state!
        clearInterval(interval);
        setStep(4);
        setTimeout(() => navigate('/results', { state: { generatedClos: data } }), 500);
      } catch (error) {
        console.error("Failed to generate", error);
        setError(error.message || "Failed to generate outcomes.");
        clearInterval(interval);
      }
    };

    processData();

    return () => clearInterval(interval);
  }, [navigate, file, steps.length]);

  return (
    <div className="generate-container">
      <div className="processing-card">
        {error ? (
          <div className="text-center">
            <h2 className="mb-4" style={{ color: 'var(--danger)' }}>Error</h2>
            <p>{error}</p>
            <button className="btn btn-primary mt-4" onClick={() => navigate('/upload')}>Go Back</button>
          </div>
        ) : (
          <>
            <div className="loader-ring">
              <div className="loader-ring-inner"></div>
            </div>
            
            <h2 className="mt-4 mb-4 text-center">Processing Document</h2>
            
            <div className="step-container">
              {steps.map((s, index) => (
                <div 
                  key={index} 
                  className={`process-step ${index === step ? 'active' : ''} ${index < step ? 'completed' : ''}`}
                >
                  <div className="step-icon">
                    {s.icon}
                  </div>
                  <span>{s.text}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Generate;
