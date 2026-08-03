import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateCLOsFromCourse } from '../../Services/cloService';
import { Cpu, BookOpen, Compass, Layers, Sparkles } from 'lucide-react';
import './Generate.css';

const Generate = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get course variables from route state or fallback to sessionStorage
  const courseName = location.state?.courseName || sessionStorage.getItem('courseName');
  const industry = location.state?.industry || sessionStorage.getItem('industryContext');
  
  const [step, setStep] = useState(0);
  const [error, setError] = useState(null);
  
  const steps = [
    { text: "Analyzing course scope & requirements...", icon: <BookOpen size={24} /> },
    { text: "Searching industry-showcasing projects...", icon: <Compass size={24} /> },
    { text: "Generating curriculum syllabus...", icon: <Layers size={24} /> },
    { text: "Determining Course Learning Outcomes...", icon: <Cpu size={24} /> },
    { text: "Mapping outcomes to program standards...", icon: <Sparkles size={24} /> }
  ];

  useEffect(() => {
    if (!courseName) {
      setError("No course specified. Please enter a course title first.");
      return;
    }

    // Progress through steps visually
    const interval = setInterval(() => {
      setStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1800); // Progress matches backend/AI speed

    // Actual API call
    const processData = async () => {
      try {
        const data = await generateCLOsFromCourse(courseName, industry || 'Outerspace Industries');
        clearInterval(interval);
        setStep(4);
        
        // Save transformed outcomes in session storage for compatibility
        const transformedResults = {
          courseName: data.courseName,
          industry: data.industry,
          projects: data.projects,
          syllabus: data.syllabus,
          clos: data.clos.map(clo => ({
            id: clo.id,
            description: clo.description,
            bloomLevel: getBloomLevelNumber(clo.bloomLevel),
            mappedPLOs: clo.mappedPLOs
          })),
          plos: [
            { id: 'PLO1', name: 'PLO 1', coverage: Math.floor(Math.random() * 40 + 60) },
            { id: 'PLO2', name: 'PLO 2', coverage: Math.floor(Math.random() * 40 + 60) },
            { id: 'PLO3', name: 'PLO 3', coverage: Math.floor(Math.random() * 40 + 60) }
          ]
        };
        sessionStorage.setItem('cloResults', JSON.stringify(transformedResults));
        
        setTimeout(() => navigate('/results', { state: { generatedClos: transformedResults } }), 500);
      } catch (error) {
        console.error("Failed to generate course and outcomes:", error);
        setError(error.message || "Failed to generate course content and learning outcomes.");
        clearInterval(interval);
      }
    };

    processData();

    return () => clearInterval(interval);
  }, [navigate, courseName, industry, steps.length]);

  const getBloomLevelNumber = (level) => {
    const levels = { 'Remember': 1, 'Understand': 2, 'Apply': 3, 'Analyze': 4, 'Evaluate': 5, 'Create': 6 };
    return levels[level] || 2;
  };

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
            
            <h2 className="mt-4 mb-4 text-center">Designing Your Course</h2>
            <p className="text-muted text-center" style={{ marginTop: '-10px', marginBottom: '30px' }}>
              Building syllabus for <strong>{courseName}</strong> aligned with the <strong>{industry}</strong> domain
            </p>
            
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
