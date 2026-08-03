import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import html2pdf from 'html2pdf.js';
import { getCLOs, generatePLOMapping } from '../../Services/cloService';
import { getPLOs } from '../../Services/ploService';
import CloCard from '../../Components/CloCard/CloCard';
import PloCard from '../../Components/PloCard/PloCard';
import VerificationModal from '../../Components/VerificationModal/VerificationModal';
import { exportNCEACPDF } from '../../Utils/nceacExport';
import { 
  Download, 
  FileEdit, 
  BookOpen, 
  Brain,
  Code2,
  Shield,
  Monitor,
  Cpu, 
  Compass,
  FileText,
  Rocket
} from 'lucide-react';
import './Results.css';

const Results = () => {
  const [clos, setClos] = useState([]);
  const [plos, setPlos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editedClos, setEditedClos] = useState([]);
  const [mappingLoading, setMappingLoading] = useState(false);
  const [pendingMappings, setPendingMappings] = useState(null);
  const [showVerification, setShowVerification] = useState(false);
  // reviewStates: { [cloId]: { status: 'pending'|'approved'|'flagged', comment, reviewerName } }
  const [reviewStates, setReviewStates] = useState({});

  const [courseName, setCourseName] = useState('');
  const [industry, setIndustry] = useState('');
  const [projects, setProjects] = useState([]);
  const [syllabus, setSyllabus] = useState([]);

  // NCEAC Export Modal state
  const [showNCEACModal, setShowNCEACModal] = useState(false);
  const [nceacForm, setNceacForm] = useState({
    courseCode: '',
    creditHours: '3+0',
    prerequisites: 'Nil',
    instructor: '',
    institution: 'Sir Syed CASE Institute of Technology',
    programs: 'BSCS, ADCS',
    textbook: '',
    referenceList: '',
    url: 'Nil',
    labWork: 'Nil',
    programmingAssignments: 'Nil',
    assessmentAssignments: '10%',
    assessmentQuizzes: '10%',
    assessmentMidterm: '30%',
    assessmentProject: 'N/A',
    assessmentFinal: '50%',
    theoryHours: '0.75',
    problemAnalysisHours: '1',
    solutionDesignHours: '1.25',
    socialEthicalHours: '-',
    oralWritten: 'Assignments & Quizzes'
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      let fetchedData = await getCLOs();
      const fetchedPlos = await getPLOs();
      
      // Try to load from sessionStorage if cachedCLOs in service is empty (e.g. page refresh)
      const sessionResultsStr = sessionStorage.getItem('cloResults');
      if ((!fetchedData || Array.isArray(fetchedData)) && sessionResultsStr) {
        try {
          fetchedData = JSON.parse(sessionResultsStr);
        } catch (e) {
          console.error("Failed to parse cloResults from sessionStorage:", e);
        }
      }
      
      if (fetchedData && fetchedData.clos) {
        setCourseName(fetchedData.courseName || '');
        setIndustry(fetchedData.industry || '');
        setProjects(fetchedData.projects || []);
        setSyllabus(fetchedData.syllabus || []);
        setClos(fetchedData.clos);
        setEditedClos(JSON.parse(JSON.stringify(fetchedData.clos)));
      } else {
        // Fallback for old / simple array format (like mock data)
        const closArray = Array.isArray(fetchedData) ? fetchedData : (fetchedData?.clos || []);
        setClos(closArray);
        setEditedClos(JSON.parse(JSON.stringify(closArray)));
        setCourseName('Programming Fundamentals');
        setIndustry('Outerspace Industries');
        setProjects([
          {
            title: "Mars Rover Grid Navigation Simulator",
            description: "A coordinates tracker for a robotic rover maneuvering on Martian terrain, checking boundary and sensor metrics.",
            concepts: ["2D Arrays", "Structures", "Control Flow Loops"]
          },
          {
            title: "Rocket Telemetry Decoder",
            description: "A binary data parsing utility that decodes live sensor signals from engine thrust diagnostics and saves parsed streams to files.",
            concepts: ["Structures", "File Handling", "Pointers", "Bitwise Operations"]
          }
        ]);
        setSyllabus([
          {
            module: "Module 1: Code Structure & Basic Operations",
            topics: ["Variables", "Operators", "Conditional Logic"],
            projectConnection: "Provides the underlying conditional checks for checking rocket thruster state limits."
          },
          {
            module: "Module 2: Arrays & Structural Control",
            topics: ["Loops", "1D & 2D Arrays", "Grid Mapping"],
            projectConnection: "Essential for storing grid coordinate plots for rover path simulation."
          },
          {
            module: "Module 3: Modular Programming & File Systems",
            topics: ["Functions", "File I/O", "Structures"],
            projectConnection: "Allows writing logs and saving coordinates of rover path logs to secondary memory files."
          }
        ]);
      }
      setPlos(fetchedPlos);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  const handleExport = () => {
    try {
      const workbook = XLSX.utils.book_new();
      const ploIds = plos.map(p => p.id);

      // Build a unified sheet with the Matrix at the top
      const sheetData = [
        ['CLO-PLO MAPPING REPORT'],
        [`Generated: ${new Date().toLocaleDateString()}`],
        [],
        ['CLO-PLO MAPPING MATRIX'],
        ['CLO ID', 'CLO Description', ...ploIds],
        ...clos.map(clo => [
          clo.id,
          clo.description,
          ...ploIds.map(ploId =>
            (clo.mappedPLOs && clo.mappedPLOs.includes(ploId)) ? '\u2713' : ''
          )
        ]),
        [],
        [],
        ['PROGRAM LEARNING OUTCOMES (PLOs) REFERENCE'],
        ['PLO ID', 'PLO Description'],
        ...plos.map(plo => [plo.id, plo.description]),
        [],
        [],
        ['COURSE LEARNING OUTCOMES (CLOs) DETAILS'],
        ['CLO ID', 'CLO Description', "Bloom's Level", 'Mapped PLOs', 'AI Mapping Justifications', 'Review Status', 'Reviewer', 'Review Comment'],
        ...clos.map(clo => {
          const rv = reviewStates[clo.id] || {};
          const justificationText = clo.mappingJustifications
            ? Object.entries(clo.mappingJustifications)
                .map(([ploId, reason]) => `${ploId}: ${reason}`)
                .join(' | ')
            : '';
          return [
            clo.id,
            clo.description,
            clo.bloomLevel,
            (clo.mappedPLOs || []).join(', '),
            justificationText,
            rv.status || 'pending',
            rv.reviewerName || '',
            rv.comment || ''
          ];
        })
      ];

      const sheet = XLSX.utils.aoa_to_sheet(sheetData);

      // Set responsive column widths
      const colWidths = [
        { wch: 12 }, { wch: 70 },
        ...ploIds.map(() => ({ wch: 8 })),
      ];
      sheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, sheet, 'CLO-PLO Mapping');
      XLSX.writeFile(workbook, `CLO_PLO_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    }
  };

  const handleExportPDF = () => {
    // Create a printable element
    const element = document.createElement('div');
    element.style.padding = '35px';
    element.style.color = '#1e293b';
    element.style.fontFamily = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    element.style.backgroundColor = '#ffffff';
    
    element.innerHTML = `
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #4f46e5; padding-bottom: 15px;">
        <h1 style="color: #4f46e5; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">Course Syllabus & Outcomes Report</h1>
        <p style="color: #64748b; margin: 6px 0 0 0; font-size: 13px; font-weight: 500;">Generated on ${new Date().toLocaleDateString()}</p>
      </div>

      <div style="margin-bottom: 25px; background: linear-gradient(135deg, rgba(79, 70, 229, 0.04), rgba(14, 165, 233, 0.04)); padding: 18px 24px; border-radius: 8px; border: 1px solid #e2e8f0;">
        <h2 style="margin: 0; font-size: 20px; color: #0f172a; font-weight: 700;">Course: ${courseName}</h2>
        <p style="margin: 6px 0 0 0; font-size: 13px; color: #4f46e5; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px;">Industry Context: ${industry}</p>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; font-size: 16px; font-weight: 700; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Showcased Industry Projects</h3>
        ${projects.map(proj => `
          <div style="margin-bottom: 15px; padding: 16px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.02);">
            <h4 style="margin: 0 0 6px 0; color: #4f46e5; font-size: 14px; font-weight: 700;">${proj.title}</h4>
            <p style="margin: 0 0 10px 0; font-size: 12px; color: #475569; line-height: 1.5;">${proj.description}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${proj.concepts.map(concept => `
                <span style="background-color: #f8fafc; color: #0f172a; padding: 3px 8px; border-radius: 4px; font-size: 10px; font-weight: 600; border: 1px solid #e2e8f0; text-transform: uppercase;">
                  ${concept}
                </span>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>

      <div style="margin-bottom: 35px;">
        <h3 style="color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; font-size: 16px; font-weight: 700; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Project-Mapped Syllabus (Course Content)</h3>
        <div style="display: flex; flex-direction: column; gap: 15px; border-left: 2px solid #e2e8f0; padding-left: 15px; margin-left: 10px;">
          ${syllabus.map(mod => `
            <div style="padding: 14px; border: 1px solid #e2e8f0; border-radius: 6px; background-color: #ffffff; position: relative;">
              <h4 style="margin: 0 0 6px 0; color: #0f172a; font-size: 13px; font-weight: 700;">${mod.module}</h4>
              <p style="margin: 0 0 8px 0; font-size: 12px; color: #475569; line-height: 1.4;"><strong>Key Topics:</strong> ${mod.topics.join(', ')}</p>
              <div style="font-size: 11px; color: #4338ca; background-color: #f5f3ff; padding: 8px 12px; border-radius: 4px; border-left: 3px solid #6366f1; margin-top: 6px; line-height: 1.4;">
                <strong>Project Connection:</strong> ${mod.projectConnection}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div style="margin-bottom: 35px; page-break-before: always;">
        <h3 style="color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; font-size: 16px; font-weight: 700; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">Course Learning Outcomes (CLOs)</h3>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; text-align: left;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1;">
              <th style="padding: 12px; font-weight: 700; width: 80px; color: #475569;">CLO ID</th>
              <th style="padding: 12px; font-weight: 700; color: #475569;">Description</th>
              <th style="padding: 12px; font-weight: 700; width: 120px; color: #475569;">Bloom's Level</th>
            </tr>
          </thead>
          <tbody>
            ${clos.map(clo => `
              <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 12px; font-weight: 700; color: #4f46e5;">${clo.id}</td>
                <td style="padding: 12px; line-height: 1.5; color: #1e293b;">${clo.description}</td>
                <td style="padding: 12px; color: #475569; font-weight: 500;">${clo.bloomLevel}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; font-size: 16px; font-weight: 700; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 0.5px;">CLO-PLO Mapping Matrix</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: center; border: 1px solid #e2e8f0;">
          <thead>
            <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1;">
              <th style="padding: 10px; text-align: left; font-weight: 700; color: #475569; border-right: 1px solid #e2e8f0;">CLOs \\ PLOs</th>
              ${plos.map(plo => `<th style="padding: 10px; font-weight: 700; color: #475569; border-right: 1px solid #e2e8f0;">${plo.id}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${clos.map(clo => `
              <tr style="border-bottom: 1px solid #e2e8f0;">
                <td style="padding: 10px; text-align: left; font-weight: 700; color: #0f172a; border-right: 1px solid #e2e8f0; background-color: #f8fafc;">${clo.id}</td>
                ${plos.map(plo => `
                  <td style="padding: 10px; color: #4f46e5; font-size: 13px; font-weight: bold; border-right: 1px solid #e2e8f0;">
                    ${(clo.mappedPLOs && clo.mappedPLOs.includes(plo.id)) ? '✓' : ''}
                  </td>
                `).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      
      <div style="margin-top: 40px; font-size: 10px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 15px;">
        Generated automatically by the CLO-PLO Mapping & Syllabus Generator.
      </div>
    `;

    const opt = {
      margin:       12,
      filename:     `Syllabus_Report_${courseName.replace(/\s+/g, '_')}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().from(element).set(opt).save();
  };

  const handleMapPLOs = async () => {
    setMappingLoading(true);
    try {
      const mappedClos = await generatePLOMapping(clos);
      // Don't apply yet — open verification modal
      setPendingMappings(mappedClos);
      setShowVerification(true);
    } catch (error) {
      console.error('Error generating PLO mapping:', error);
      alert(error.message || 'Failed to generate PLO mapping.');
    } finally {
      setMappingLoading(false);
    }
  };

  const handleConfirmMappings = (verifiedClos) => {
    setClos(verifiedClos);
    setEditedClos(JSON.parse(JSON.stringify(verifiedClos)));
    setPendingMappings(null);
    setShowVerification(false);
  };

  const handleCancelVerification = () => {
    setPendingMappings(null);
    setShowVerification(false);
  };

  const handleReview = (cloId, status, comment, reviewerName) => {
    setReviewStates(prev => ({
      ...prev,
      [cloId]: { status, comment, reviewerName }
    }));
  };

  const handleEditClick = () => {
    setEditMode(true);
  };

  const handleSaveEdit = () => {
    setClos(editedClos);
    setEditMode(false);
    alert('Outcomes updated successfully!');
  };

  const handleCancelEdit = () => {
    setEditedClos(JSON.parse(JSON.stringify(clos)));
    setEditMode(false);
  };

  const handleCloChange = (index, field, value) => {
    const updated = [...editedClos];
    updated[index][field] = value;
    setEditedClos(updated);
  };

  const getCLOsForPLO = (ploId) => {
    return clos.filter(clo => clo.mappedPLOs && clo.mappedPLOs.includes(ploId));
  };

  if (loading) {
    return <div className="page-container flex justify-center items-center">Loading results...</div>;
  }

  const getIndustryIcon = (indName) => {
    if (!indName) return <Cpu size={18} />;
    const n = indName.toLowerCase();
    if (n.includes('artificial intelligence') || n.includes('ai')) return <Brain size={18} />;
    if (n.includes('software engineering') || n.includes('se')) return <Code2 size={18} />;
    if (n.includes('cyber security') || n.includes('cybersecurity')) return <Shield size={18} />;
    if (n.includes('computer science') || n.includes('cs')) return <Monitor size={18} />;
    return <Cpu size={18} />;
  };

  const handleOpenNCEACModal = () => setShowNCEACModal(true);
  const handleCloseNCEACModal = () => setShowNCEACModal(false);

  const handleNCEACFormChange = (field, value) => {
    setNceacForm(prev => ({ ...prev, [field]: value }));
  };

  const handleExportNCEAC = () => {
    const refs = nceacForm.referenceList
      ? nceacForm.referenceList.split('\n').map(r => r.trim()).filter(r => r)
      : [];
    exportNCEACPDF({
      courseName,
      courseCode: nceacForm.courseCode,
      creditHours: nceacForm.creditHours,
      prerequisites: nceacForm.prerequisites,
      instructor: nceacForm.instructor,
      domain: industry,
      textbook: nceacForm.textbook,
      referenceList: refs,
      url: nceacForm.url,
      labWork: nceacForm.labWork,
      programmingAssignments: nceacForm.programmingAssignments,
      institution: nceacForm.institution,
      programs: nceacForm.programs,
      assessmentWeights: {
        assignments: nceacForm.assessmentAssignments,
        quizzes: nceacForm.assessmentQuizzes,
        midterm: nceacForm.assessmentMidterm,
        project: nceacForm.assessmentProject,
        final: nceacForm.assessmentFinal
      },
      classTime: {
        theory: nceacForm.theoryHours,
        problemAnalysis: nceacForm.problemAnalysisHours,
        solutionDesign: nceacForm.solutionDesignHours,
        socialEthical: nceacForm.socialEthicalHours
      },
      oralWritten: nceacForm.oralWritten,
      clos,
      syllabus,
      projects
    });
    setShowNCEACModal(false);
  };

  return (
    <div className="page-container results-page">
      <div className="results-header">
        <div>
          <h1>Generated Outcomes</h1>
          <p className="text-muted">Review the generated CLOs and their mapping to PLOs.</p>
        </div>
        <div className="results-actions">
          {!editMode ? (
            <>
              <button className="btn btn-primary" onClick={handleMapPLOs} disabled={mappingLoading} style={{ marginRight: '10px' }}>
                {mappingLoading ? "Mapping..." : "Map to PLOs"}
              </button>
              <button className="btn btn-outline" onClick={handleEditClick}>
                <FileEdit size={18} /> Edit Outcomes
              </button>
              <button className="btn btn-outline" onClick={handleExportPDF}>
                <Download size={18} /> Export PDF
              </button>
              <button className="btn btn-primary" onClick={handleOpenNCEACModal} style={{ background: 'linear-gradient(135deg, #0f172a, #334155)' }}>
                <FileText size={18} /> Export University Form
              </button>
            </>
          ) : (
            <>
              <button className="btn btn-success" onClick={handleSaveEdit}>
                Save Changes
              </button>
              <button className="btn btn-outline" onClick={handleCancelEdit}>
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Review Summary Bar */}
      {clos.length > 0 && (() => {
        const approved = clos.filter(c => reviewStates[c.id]?.status === 'approved').length;
        const flagged  = clos.filter(c => reviewStates[c.id]?.status === 'flagged').length;
        const pending  = clos.length - approved - flagged;
        return (
          <div className="review-summary-bar">
            <div className="review-summary-stat review-summary-stat--approved">
              <span className="rs-num">{approved}</span>
              <span className="rs-label">Approved</span>
            </div>
            <div className="review-summary-stat review-summary-stat--flagged">
              <span className="rs-num">{flagged}</span>
              <span className="rs-label">Flagged</span>
            </div>
            <div className="review-summary-stat review-summary-stat--pending">
              <span className="rs-num">{pending}</span>
              <span className="rs-label">Pending Review</span>
            </div>
            <div className="review-summary-progress">
              <div className="rs-progress-bar">
                <div className="rs-progress-fill rs-progress-fill--approved" style={{ width: `${(approved / clos.length) * 100}%` }} />
                <div className="rs-progress-fill rs-progress-fill--flagged"  style={{ width: `${(flagged  / clos.length) * 100}%` }} />
              </div>
              <span className="rs-progress-label">
                {Math.round(((approved + flagged) / clos.length) * 100)}% reviewed
              </span>
            </div>
          </div>
        );
      })()}

      {/* Course & Industry Banner */}
      <div className="course-context-banner">
        <div className="course-context-info">
          <h2>{courseName}</h2>
          <p>Project-Driven Curriculum Syllabus & Outcomes</p>
        </div>
        <div className="industry-badge flex items-center gap-2">
          {getIndustryIcon(industry)}
          <span>{industry}</span>
        </div>
      </div>

      {/* Course Details (Projects and Syllabus) */}
      <div className="course-details-section">
        
        {/* Showcase Projects Column */}
        <div className="projects-column">
          <h3 className="column-header">
            <Compass size={20} className="text-primary" />
            Showcased Industry Projects
          </h3>
          {projects.map((proj, idx) => (
            <div key={idx} className="project-item-card">
              <div className="project-title-row">
                <Rocket size={18} />
                <span>{proj.title}</span>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                {proj.description}
              </p>
              <div>
                {proj.concepts.map((concept, cIdx) => (
                  <span key={cIdx} className="project-concept-tag">
                    {concept}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Course Syllabus Timeline Column */}
        <div className="syllabus-column">
          <h3 className="column-header">
            <BookOpen size={20} className="text-primary" />
            Project-Mapped Syllabus (Course Content)
          </h3>
          <div className="syllabus-timeline">
            {syllabus.map((module, idx) => (
              <div key={idx} className="syllabus-timeline-item">
                <div className="syllabus-module-card">
                  <h4 className="syllabus-module-title">{module.module}</h4>
                  <div className="syllabus-module-topics">
                    <strong>Key Topics: </strong>
                    {module.topics.join(', ')}
                  </div>
                  <div className="syllabus-module-connection">
                    <strong>Project Application: </strong>
                    {module.projectConnection}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="results-grid">
        <div className="clos-section">
          <h3 className="section-title">Course Learning Outcomes ({editMode ? editedClos.length : clos.length})</h3>
          {editMode ? (
            <div className="edit-clos-form">
              {editedClos.map((clo, index) => (
                <div key={index} className="edit-clo-item" style={{
                  padding: '1.5rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: '1rem',
                  backgroundColor: 'var(--bg-card)'
                }}>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>CLO ID</label>
                    <input
                      type="text"
                      value={clo.id}
                      onChange={(e) => handleCloChange(index, 'id', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        fontFamily: 'monospace'
                      }}
                    />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>Description</label>
                    <textarea
                      value={clo.description}
                      onChange={(e) => handleCloChange(index, 'description', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)',
                        minHeight: '80px',
                        fontFamily: 'inherit'
                      }}
                    />
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>Bloom's Level</label>
                    <select
                      value={clo.bloomLevel}
                      onChange={(e) => handleCloChange(index, 'bloomLevel', e.target.value)}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    >
                      <option>Remember</option>
                      <option>Understand</option>
                      <option>Apply</option>
                      <option>Analyze</option>
                      <option>Evaluate</option>
                      <option>Create</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontWeight: '500', display: 'block', marginBottom: '0.5rem' }}>Mapped PLOs (comma-separated)</label>
                    <input
                      type="text"
                      value={(clo.mappedPLOs || []).join(', ')}
                      onChange={(e) => handleCloChange(index, 'mappedPLOs', e.target.value.split(',').map(p => p.trim()).filter(p => p))}
                      style={{
                        width: '100%',
                        padding: '0.5rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: 'var(--radius-md)'
                      }}
                      placeholder="e.g., PLO1, PLO2, PLO3"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="clos-list">
              {clos.map(clo => (
                <CloCard
                  key={clo.id}
                  clo={clo}
                  reviewState={reviewStates[clo.id]}
                  onReview={handleReview}
                />
              ))}
            </div>
          )}
        </div>

        {clos.some(clo => clo.mappedPLOs && clo.mappedPLOs.length > 0) && (
          <div className="mapping-matrix-section" style={{ marginTop: '2rem', marginBottom: '2rem', width: '100%' }}>
            <h3 className="section-title">CLO-PLO Mapping Matrix</h3>
            <div className="matrix-table-container" style={{ overflowX: 'auto', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center', backgroundColor: 'var(--bg-card)' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(79, 70, 229, 0.05)' }}>
                    <th style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', borderRight: '1px solid var(--border-color)', textAlign: 'left' }}>CLOs \ PLOs</th>
                    {plos.map(plo => (
                      <th key={plo.id} style={{ padding: '1rem', borderBottom: '2px solid var(--border-color)', borderRight: '1px solid var(--border-color)' }} title={plo.description}>{plo.id}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {clos.map(clo => (
                    <tr key={clo.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', textAlign: 'left', fontWeight: '500' }}>
                        <span title={clo.description}>{clo.id}</span>
                      </td>
                      {plos.map(plo => (
                        <td key={plo.id} style={{ padding: '1rem', borderRight: '1px solid var(--border-color)', fontSize: '1.2rem', color: 'var(--primary-color)' }}>
                          {(clo.mappedPLOs && clo.mappedPLOs.includes(plo.id)) ? '✓' : ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="plos-section">
          <h3 className="section-title">Program Outcomes Mapped</h3>
          <div className="plos-grid">
            {plos.map(plo => {
              const mappedCLOs = getCLOsForPLO(plo.id);
              return (
                <div key={plo.id} style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                  <div style={{ flexGrow: 1 }}>
                    <PloCard plo={plo} />
                  </div>
                  <div style={{
                    padding: '1.25rem',
                    backgroundColor: 'rgba(79, 70, 229, 0.03)',
                    borderTop: '1px solid var(--border-color)'
                  }}>
                    <h4 style={{
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      marginBottom: '1rem',
                      color: 'var(--text-main)'
                    }}>
                      Associated CLOs ({mappedCLOs.length}):
                    </h4>
                    {mappedCLOs.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {mappedCLOs.map(clo => (
                          <div key={clo.id} style={{
                            padding: '0.75rem',
                            backgroundColor: 'var(--bg-card)',
                            borderRadius: '6px',
                            fontSize: '0.85rem',
                            color: 'var(--text-main)',
                            border: '1px solid var(--border-color)',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                          }}>
                            <strong style={{ color: 'var(--primary-color)' }}>{clo.id}:</strong> <span style={{ marginLeft: '0.5rem' }}>{clo.description}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0, fontStyle: 'italic' }}>No CLOs mapped to this PLO</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* PLO Verification Modal */}
      {showVerification && pendingMappings && (
        <VerificationModal
          pendingMappings={pendingMappings}
          originalClos={clos}
          plos={plos}
          onConfirm={handleConfirmMappings}
          onCancel={handleCancelVerification}
        />
      )}

      {/* NCEAC Export Modal */}
      {showNCEACModal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: '20px'
        }}>
          <div style={{
            background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)',
            padding: '2rem', maxWidth: '680px', width: '100%',
            maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.4)',
            border: '1px solid var(--border-color)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>University Course Description Form</h2>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>Fill in the details below to generate the official CASE Course Description Form PDF</p>
              </div>
              <button onClick={handleCloseNCEACModal} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>

            {/* Form fields */}
            {[
              { label: 'Institution Name', field: 'institution', type: 'text' },
              { label: 'Program(s) to be Evaluated', field: 'programs', type: 'text', placeholder: 'e.g. BSCS, ADCS' },
              { label: 'Course Code', field: 'courseCode', type: 'text', placeholder: 'e.g. CS1001' },
              { label: 'Credit Hours', field: 'creditHours', type: 'text', placeholder: 'e.g. 3+0' },
              { label: 'Prerequisites', field: 'prerequisites', type: 'text', placeholder: 'Nil or course name' },
              { label: 'Course Instructor', field: 'instructor', type: 'text' },
              { label: 'URL (if any)', field: 'url', type: 'text', placeholder: 'Nil' },
            ].map(({ label, field, type, placeholder }) => (
              <div key={field} style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px', color: 'var(--text-main)' }}>{label}</label>
                <input
                  type={type}
                  value={nceacForm[field]}
                  onChange={e => handleNCEACFormChange(field, e.target.value)}
                  placeholder={placeholder || ''}
                  style={{
                    width: '100%', padding: '0.5rem 0.75rem',
                    border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)',
                    fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)'
                  }}
                />
              </div>
            ))}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Textbook</label>
              <input
                type="text"
                value={nceacForm.textbook}
                onChange={e => handleNCEACFormChange('textbook', e.target.value)}
                placeholder="e.g. Introduction to Programming by XYZ, 3rd Edition"
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
              />
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Reference Material <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(one per line)</span></label>
              <textarea
                value={nceacForm.referenceList}
                onChange={e => handleNCEACFormChange('referenceList', e.target.value)}
                placeholder="Reference 1&#10;Reference 2"
                rows={3}
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)', fontFamily: 'inherit' }}
              />
            </div>

            {/* Assessment Weights */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '8px' }}>Assessment Weights</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                {[
                  { label: 'Assignments', field: 'assessmentAssignments' },
                  { label: 'Quizzes', field: 'assessmentQuizzes' },
                  { label: 'Midterm', field: 'assessmentMidterm' },
                  { label: 'Project', field: 'assessmentProject' },
                  { label: 'Final', field: 'assessmentFinal' },
                ].map(({ label, field }) => (
                  <div key={field}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>{label}</label>
                    <input
                      type="text"
                      value={nceacForm[field]}
                      onChange={e => handleNCEACFormChange(field, e.target.value)}
                      style={{ width: '100%', padding: '0.4rem 0.6rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Lab & Programming */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Lab Projects/Experiments</label>
                <input type="text" value={nceacForm.labWork} onChange={e => handleNCEACFormChange('labWork', e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }} />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Programming Assignments</label>
                <input type="text" value={nceacForm.programmingAssignments} onChange={e => handleNCEACFormChange('programmingAssignments', e.target.value)}
                  style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }} />
              </div>
            </div>

            {/* Class Time */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '8px' }}>Class Time Spent (credit hours)</label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '0.5rem' }}>
                {[
                  { label: 'Theory', field: 'theoryHours' },
                  { label: 'Problem Analysis', field: 'problemAnalysisHours' },
                  { label: 'Solution Design', field: 'solutionDesignHours' },
                  { label: 'Social & Ethical', field: 'socialEthicalHours' },
                ].map(({ label, field }) => (
                  <div key={field}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>{label}</label>
                    <input
                      type="text"
                      value={nceacForm[field]}
                      onChange={e => handleNCEACFormChange(field, e.target.value)}
                      style={{ width: '100%', padding: '0.4rem 0.6rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: '0.85rem', marginBottom: '4px' }}>Oral and Written Communications</label>
              <input type="text" value={nceacForm.oralWritten} onChange={e => handleNCEACFormChange('oralWritten', e.target.value)}
                style={{ width: '100%', padding: '0.5rem 0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.9rem', backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }} />
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={handleCloseNCEACModal}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleExportNCEAC}
                style={{ background: 'linear-gradient(135deg, #0f172a, #334155)' }}
              >
                <FileText size={16} style={{ marginRight: '6px' }} />
                Generate University PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Results;
