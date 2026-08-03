import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Book, 
  Compass, 
  Brain,
  Code2,
  Shield,
  Monitor,
  Sparkles 
} from 'lucide-react';
import './Upload.css';

const Upload = () => {
  const navigate = useNavigate();
  const [courseName, setCourseName] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('Artificial Intelligence (AI)');

  const courseSuggestions = [
    'Programming Fundamentals',
    'Object Oriented Programming',
    'Database Systems',
    'Software Engineering',
    'Data Structures & Algorithms'
  ];

  // Academic domains — add more entries here to expand the list
  const domains = [
    {
      id: 'Artificial Intelligence (AI)',
      title: 'Artificial Intelligence (AI)',
      description: 'Machine learning, neural networks, computer vision, NLP, and intelligent systems.',
      icon: Brain,
      recommended: true
    },
    {
      id: 'Software Engineering (SE)',
      title: 'Software Engineering (SE)',
      description: 'Software design, development life cycles, architecture patterns, and DevOps.',
      icon: Code2,
      recommended: false
    },
    {
      id: 'Cyber Security',
      title: 'Cyber Security',
      description: 'Network security, cryptography, ethical hacking, threat analysis, and secure systems.',
      icon: Shield,
      recommended: false
    },
    {
      id: 'Computer Science (CS)',
      title: 'Computer Science (CS)',
      description: 'Algorithms, data structures, operating systems, computer architecture, and theory.',
      icon: Monitor,
      recommended: false
    }
  ];

  const handleGenerate = () => {
    if (!courseName.trim()) {
      alert('Please enter or select a course name first.');
      return;
    }
    
    // Store in sessionStorage and navigation state for retrieval on generate page
    sessionStorage.setItem('courseName', courseName);
    sessionStorage.setItem('industryContext', selectedDomain);
    
    navigate('/generate', { 
      state: { 
        courseName: courseName.trim(), 
        industry: selectedDomain 
      } 
    });
  };

  return (
    <div className="page-container upload-page">
      <div className="upload-header">
        <h1>Course Syllabus & Outcomes Generator</h1>
        <p className="text-muted">Enter a course name and select an academic domain to generate project-based course content, CLOs, and PLOs.</p>
      </div>

      <div className="upload-body">
        <div className="course-input-card">
          
          {/* Course Name Input Section */}
          <div className="input-section">
            <label className="input-label" htmlFor="course-name">
              <Book size={18} className="text-primary" />
              Course Title / Name
            </label>
            <input 
              id="course-name"
              type="text" 
              className="course-name-field"
              placeholder="e.g. Programming Fundamentals"
              value={courseName}
              onChange={(e) => setCourseName(e.target.value)}
            />
            
            <div className="suggestions-container">
              {courseSuggestions.map((suggestion) => (
                <button 
                  key={suggestion}
                  type="button"
                  className="suggestion-chip"
                  onClick={() => setCourseName(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Academic Domain Selection Section */}
          <div className="input-section">
            <label className="input-label">
              <Compass size={18} className="text-primary" />
              Academic Domain / Specialization
            </label>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '1rem' }}>
              Select the academic domain. The system will find real-world industry projects from that domain and design a domain-aligned curriculum around them.
            </p>
            
            <div className="industry-grid">
              {domains.map((domain) => {
                const IconComponent = domain.icon;
                return (
                  <div 
                    key={domain.id}
                    className={`industry-card ${selectedDomain === domain.id ? 'selected' : ''} ${domain.recommended ? 'recommended' : ''}`}
                    onClick={() => setSelectedDomain(domain.id)}
                  >
                    <div className="industry-icon">
                      <IconComponent size={20} />
                    </div>
                    <div>
                      <h4 className="industry-title">{domain.title}</h4>
                      <p className="industry-description">{domain.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Button */}
          <div className="generate-btn-container">
            <button className="btn btn-primary submit-btn" onClick={handleGenerate}>
              <Sparkles size={18} /> Generate Course & CLOs
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Upload;
