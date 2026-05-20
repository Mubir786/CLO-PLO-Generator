import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { getCLOs, generatePLOMapping } from '../../Services/cloService';
import { getPLOs } from '../../Services/ploService';
import CloCard from '../../Components/CloCard/CloCard';
import PloCard from '../../Components/PloCard/PloCard';
import { Download, FileEdit } from 'lucide-react';
import './Results.css';

const Results = () => {
  const [clos, setClos] = useState([]);
  const [plos, setPlos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editedClos, setEditedClos] = useState([]);
  const [mappingLoading, setMappingLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [fetchedClos, fetchedPlos] = await Promise.all([
        getCLOs(),
        getPLOs()
      ]);
      setClos(fetchedClos);
      setEditedClos(JSON.parse(JSON.stringify(fetchedClos)));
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
            (clo.mappedPLOs && clo.mappedPLOs.includes(ploId)) ? '✓' : ''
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
        ['CLO ID', 'CLO Description', "Bloom's Level", 'Mapped PLOs'],
        ...clos.map(clo => [
          clo.id,
          clo.description,
          clo.bloomLevel,
          (clo.mappedPLOs || []).join(', ')
        ])
      ];

      const sheet = XLSX.utils.aoa_to_sheet(sheetData);

      // Set responsive column widths
      const colWidths = [
        { wch: 12 }, // CLO ID / PLO ID
        { wch: 70 }, // CLO Description / PLO Description
        ...ploIds.map(() => ({ wch: 8 })) // PLO columns
      ];
      sheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, sheet, 'CLO-PLO Mapping');

      // Download
      XLSX.writeFile(workbook, `CLO_PLO_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report. Please try again.');
    }
  };

  const handleMapPLOs = async () => {
    setMappingLoading(true);
    try {
      const mappedClos = await generatePLOMapping(clos);
      setClos(mappedClos);
      setEditedClos(JSON.parse(JSON.stringify(mappedClos)));
      alert('PLO mapping generated successfully!');
    } catch (error) {
      console.error('Error generating PLO mapping:', error);
      alert(error.message || 'Failed to generate PLO mapping.');
    } finally {
      setMappingLoading(false);
    }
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
              <button className="btn btn-primary" onClick={handleExport}>
                <Download size={18} /> Export Report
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
                      value={clo.mappedPLOs.join(', ')}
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
                <CloCard key={clo.id} clo={clo} />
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
    </div>
  );
};

export default Results;
