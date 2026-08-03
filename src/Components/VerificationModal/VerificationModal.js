import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Sparkles } from 'lucide-react';
import './VerificationModal.css';

/**
 * VerificationModal
 * 
 * Props:
 *  - pendingMappings: CLO[] — AI-mapped CLOs (with mappedPLOs filled)
 *  - originalClos: CLO[]   — original CLOs before mapping (with empty mappedPLOs)
 *  - plos: PLO[]           — full list of PLOs for descriptions
 *  - onConfirm: (verifiedClos: CLO[]) => void
 *  - onCancel: () => void
 */
const VerificationModal = ({ pendingMappings, originalClos, plos, onConfirm, onCancel }) => {
  // Build decision state: { [cloId]: { [ploId]: 'accepted' | 'rejected' } }
  const buildInitialDecisions = () => {
    const d = {};
    pendingMappings.forEach(clo => {
      d[clo.id] = {};
      (clo.mappedPLOs || []).forEach(ploId => {
        d[clo.id][ploId] = 'accepted'; // default all to accepted
      });
    });
    return d;
  };

  const [decisions, setDecisions] = useState(buildInitialDecisions);

  const getPloDescription = (ploId) => {
    const plo = plos.find(p => p.id === ploId);
    return plo ? plo.description : ploId;
  };

  const toggle = (cloId, ploId) => {
    setDecisions(prev => ({
      ...prev,
      [cloId]: {
        ...prev[cloId],
        [ploId]: prev[cloId][ploId] === 'accepted' ? 'rejected' : 'accepted'
      }
    }));
  };

  const acceptAll = () => {
    const d = {};
    pendingMappings.forEach(clo => {
      d[clo.id] = {};
      (clo.mappedPLOs || []).forEach(ploId => { d[clo.id][ploId] = 'accepted'; });
    });
    setDecisions(d);
  };

  const rejectAll = () => {
    const d = {};
    pendingMappings.forEach(clo => {
      d[clo.id] = {};
      (clo.mappedPLOs || []).forEach(ploId => { d[clo.id][ploId] = 'rejected'; });
    });
    setDecisions(d);
  };

  const handleConfirm = () => {
    // Build verified CLOs: start from original CLOs, apply only accepted mappings + their justifications
    const verifiedClos = originalClos.map(origClo => {
      const pending = pendingMappings.find(p => p.id === origClo.id);
      if (!pending) return origClo;
      const acceptedPLOs = Object.entries(decisions[origClo.id] || {})
        .filter(([, status]) => status === 'accepted')
        .map(([ploId]) => ploId);
      // Keep only justifications for accepted PLOs
      const justifications = {};
      acceptedPLOs.forEach(ploId => {
        if (pending.mappingJustifications?.[ploId]) {
          justifications[ploId] = pending.mappingJustifications[ploId];
        }
      });
      return { ...pending, mappedPLOs: acceptedPLOs, mappingJustifications: justifications };
    });
    onConfirm(verifiedClos);
  };

  // Stats
  const allSuggestions = pendingMappings.flatMap(clo =>
    (clo.mappedPLOs || []).map(ploId => ({ cloId: clo.id, ploId }))
  );
  const acceptedCount = allSuggestions.filter(s => decisions[s.cloId]?.[s.ploId] === 'accepted').length;
  const rejectedCount = allSuggestions.length - acceptedCount;

  return (
    <div className="vm-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="vm-modal">
        {/* Header */}
        <div className="vm-header">
          <div className="vm-header-title">
            <div className="vm-header-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <h2>Verify PLO Mappings</h2>
              <p>Review each AI-suggested mapping. Accept or reject before finalizing.</p>
            </div>
          </div>
          <button className="vm-close-btn" onClick={onCancel}>&#x2715;</button>
        </div>

        {/* Stats bar */}
        <div className="vm-stats-bar">
          <div className="vm-stat vm-stat--total">
            <span className="vm-stat-num">{allSuggestions.length}</span>
            <span className="vm-stat-label">Total Suggestions</span>
          </div>
          <div className="vm-stat vm-stat--accepted">
            <CheckCircle size={16} />
            <span className="vm-stat-num">{acceptedCount}</span>
            <span className="vm-stat-label">Accepted</span>
          </div>
          <div className="vm-stat vm-stat--rejected">
            <XCircle size={16} />
            <span className="vm-stat-num">{rejectedCount}</span>
            <span className="vm-stat-label">Rejected</span>
          </div>
          <div className="vm-bulk-actions">
            <button className="vm-bulk-btn vm-bulk-btn--accept" onClick={acceptAll}>Accept All</button>
            <button className="vm-bulk-btn vm-bulk-btn--reject" onClick={rejectAll}>Reject All</button>
          </div>
        </div>

        {/* Mapping cards */}
        <div className="vm-body">
          {pendingMappings.map(clo => {
            const suggestions = clo.mappedPLOs || [];
            if (suggestions.length === 0) return null;
            return (
              <div key={clo.id} className="vm-clo-block">
                <div className="vm-clo-header">
                  <span className="vm-clo-id">{clo.id}</span>
                  <span className="vm-clo-bloom">{clo.bloomLevel}</span>
                  <p className="vm-clo-desc">{clo.description}</p>
                </div>
                <div className="vm-suggestions">
                  {suggestions.map(ploId => {
                    const status = decisions[clo.id]?.[ploId] || 'accepted';
                    const isAccepted = status === 'accepted';
                    return (
                      <div
                        key={ploId}
                        className={`vm-suggestion-row ${isAccepted ? 'vm-suggestion-row--accepted' : 'vm-suggestion-row--rejected'}`}
                      >
                        <div className="vm-suggestion-main">
                          <div className="vm-suggestion-info">
                            <span className="vm-plo-id">{ploId}</span>
                            <span className="vm-plo-desc">{getPloDescription(ploId)}</span>
                          </div>
                          {clo.mappingJustifications?.[ploId] && (
                            <p className="vm-justification">
                              <span className="vm-justification-label">AI Rationale:</span>
                              {' '}{clo.mappingJustifications[ploId]}
                            </p>
                          )}
                        </div>
                        <button
                          className={`vm-toggle-btn ${isAccepted ? 'vm-toggle-btn--accept' : 'vm-toggle-btn--reject'}`}
                          onClick={() => toggle(clo.id, ploId)}
                          title={isAccepted ? 'Click to reject' : 'Click to accept'}
                        >
                          {isAccepted
                            ? <><CheckCircle size={16} /> Accepted</>
                            : <><XCircle size={16} /> Rejected</>
                          }
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {allSuggestions.length === 0 && (
            <div className="vm-empty">
              <AlertTriangle size={40} />
              <p>No PLO suggestions were generated. Try clicking "Map to PLOs" again.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="vm-footer">
          <button className="vm-btn vm-btn--cancel" onClick={onCancel}>Cancel</button>
          <button
            className="vm-btn vm-btn--confirm"
            onClick={handleConfirm}
            disabled={acceptedCount === 0}
          >
            <CheckCircle size={16} />
            Confirm {acceptedCount} Mapping{acceptedCount !== 1 ? 's' : ''}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerificationModal;
