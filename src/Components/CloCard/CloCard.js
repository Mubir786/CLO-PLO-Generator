import React, { useState } from 'react';
import BloomLevel from '../BloomLevel/BloomLevel';
import { ChevronDown, ChevronUp, CheckCircle, Flag, MessageSquare, User } from 'lucide-react';
import './CloCard.css';

/**
 * CloCard
 * Props:
 *  - clo: CLO object (may include mappingJustifications)
 *  - reviewState: { status: 'pending'|'approved'|'flagged', comment: string, reviewerName: string }
 *  - onReview: (cloId, status, comment, reviewerName) => void
 */
const CloCard = ({ clo, reviewState, onReview }) => {
  const [showRationale, setShowRationale] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [comment, setComment] = useState(reviewState?.comment || '');
  const [reviewerName, setReviewerName] = useState(reviewState?.reviewerName || '');

  const hasJustifications =
    clo.mappingJustifications &&
    Object.keys(clo.mappingJustifications).length > 0;

  const hasMappings = clo.mappedPLOs && clo.mappedPLOs.length > 0;

  const status = reviewState?.status || 'pending';

  const handleApprove = () => {
    onReview && onReview(clo.id, 'approved', comment, reviewerName);
    setShowReview(false);
  };

  const handleFlag = () => {
    onReview && onReview(clo.id, 'flagged', comment, reviewerName);
    setShowReview(false);
  };

  const statusBadge = {
    pending:  { label: 'Pending Review', cls: 'review-badge--pending' },
    approved: { label: '✓ Approved',     cls: 'review-badge--approved' },
    flagged:  { label: '⚑ Flagged',      cls: 'review-badge--flagged' },
  }[status];

  return (
    <div className={`clo-card clo-card--${status}`}>
      {/* ── Header ── */}
      <div className="clo-header">
        <div className="clo-header-left">
          <span className="clo-id">{clo.id}</span>
          <BloomLevel level={clo.bloomLevel} />
        </div>
        <span className={`review-badge ${statusBadge.cls}`}>{statusBadge.label}</span>
      </div>

      {/* ── Description ── */}
      <p className="clo-description">{clo.description}</p>

      {/* ── Mapped PLOs ── */}
      <div className="clo-mapping">
        <span className="mapping-label">Mapped PLOs:</span>
        <div className="plo-tags">
          {hasMappings ? (
            clo.mappedPLOs.map(plo => (
              <span key={plo} className="plo-tag">{plo}</span>
            ))
          ) : (
            <span className="plo-tag plo-tag--empty">
              Not mapped yet — click "Map to PLOs"
            </span>
          )}
        </div>
      </div>

      {/* ── AI Rationale (collapsible) ── */}
      {hasJustifications && (
        <div className="clo-rationale">
          <button
            className="rationale-toggle"
            onClick={() => setShowRationale(v => !v)}
          >
            {showRationale ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            AI Rationale
          </button>
          {showRationale && (
            <div className="rationale-body">
              {clo.mappedPLOs.map(ploId =>
                clo.mappingJustifications[ploId] ? (
                  <div key={ploId} className="rationale-item">
                    <span className="rationale-plo-id">{ploId}</span>
                    <p className="rationale-text">{clo.mappingJustifications[ploId]}</p>
                  </div>
                ) : null
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Reviewer comment (read-only display if already reviewed) ── */}
      {status !== 'pending' && reviewState?.comment && (
        <div className="review-comment-display">
          <MessageSquare size={13} />
          <div>
            <span className="review-comment-reviewer">
              {reviewState.reviewerName || 'Reviewer'}:
            </span>
            {' '}{reviewState.comment}
          </div>
        </div>
      )}

      {/* ── Review actions ── */}
      {onReview && (
        <div className="clo-review-section">
          <button
            className="review-toggle-btn"
            onClick={() => setShowReview(v => !v)}
          >
            <MessageSquare size={13} />
            {showReview ? 'Hide Review' : (status === 'pending' ? 'Leave Review' : 'Update Review')}
          </button>

          {showReview && (
            <div className="review-panel">
              <div className="review-field">
                <label><User size={12} /> Your Name</label>
                <input
                  type="text"
                  value={reviewerName}
                  onChange={e => setReviewerName(e.target.value)}
                  placeholder="e.g. Dr. Smith"
                  className="review-input"
                />
              </div>
              <div className="review-field">
                <label><MessageSquare size={12} /> Comment (optional)</label>
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Add a comment or justification for your decision…"
                  className="review-textarea"
                  rows={2}
                />
              </div>
              <div className="review-btns">
                <button className="review-btn review-btn--approve" onClick={handleApprove}>
                  <CheckCircle size={14} /> Approve
                </button>
                <button className="review-btn review-btn--flag" onClick={handleFlag}>
                  <Flag size={14} /> Flag Issue
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CloCard;
