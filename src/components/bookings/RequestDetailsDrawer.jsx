import React, { useEffect, useState } from 'react';
import { Calendar, Clock, MessageSquare, Mic, Video, Wallet, X } from 'lucide-react';
import './requestDetailsDrawer.css';

/**
 * Slide-over booking request inspector with Escape dismissal and duplicate-submit protection.
 */
const RequestDetailsDrawer = ({
  request,
  competingCount = 0,
  onClose,
  onAccept,
  onDecline,
}) => {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSubmitting(false);
  }, [request?.id]);

  useEffect(() => {
    if (!request) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [request, onClose]);

  if (!request) return null;

  const isVideo =
    request.callType === 'video' || String(request.mode || '').toLowerCase() === 'video';
  const amount = request.amountInr ?? request.amount ?? 0;
  const firstName = (request.name || 'Guest').split(' ')[0];
  const initial = (request.name || '?')[0].toUpperCase();
  const whenLabel =
    request.whenLabel ||
    `${request.dateLabel || ''} · ${request.timeRange || ''}`.replace(/^ · | · $/g, '');
  const canRespond = request.status === 'pending' && !request.expired;

  const runAction = async (fn) => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await fn?.(request);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="rd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${request.name} request details`}
      onClick={onClose}
    >
      <aside className="rd-panel" onClick={(e) => e.stopPropagation()}>
        <div className="rd-head">
          <span className="rd-avatar">{initial}</span>
          <div className="rd-head-info">
            <h2 className="rd-name">{request.name}</h2>
            <div className="rd-handle">
              {request.handle}
              {request.memberSince ? ` · ${request.memberSince}` : ''}
            </div>
            <div className="rd-chips">
              <span className="rd-chip-neutral">
                {request.badgeLabel || request.historyLabel || 'Booking request'}
              </span>
              {request.expired ? (
                <span className="rd-chip-neutral">Expired</span>
              ) : (
                <span className="rd-chip-warn">
                  <Clock size={11} />
                  <span>{request.respondInLabel || `Respond in ${request.respondInHours ?? 22}h`}</span>
                </span>
              )}
            </div>
          </div>
          <button type="button" className="rd-close" aria-label="Close details" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="rd-divider" />

        <div className="rd-details">
          <div className="rd-row">
            <span className="rd-icon-box">{isVideo ? <Video size={15} /> : <Mic size={15} />}</span>
            <div className="rd-row-body">
              <span className="rd-row-label">Call</span>
              <span className="rd-row-value">
                {isVideo ? 'Video call' : 'Voice call'} · {request.durationMin} min
              </span>
            </div>
          </div>

          <div className="rd-row">
            <span className="rd-icon-box"><Calendar size={15} /></span>
            <div className="rd-row-body">
              <span className="rd-row-label">When</span>
              <span className="rd-row-value">{whenLabel}</span>
              {competingCount > 0 && !request.expired && (
                <span className="rd-row-sub">
                  {competingCount} {competingCount === 1 ? 'other request' : 'other requests'} for this
                  time — the first one you accept gets the slot.
                </span>
              )}
            </div>
          </div>

          <div className="rd-row">
            <span className="rd-icon-box"><Wallet size={15} /></span>
            <div className="rd-row-body">
              <span className="rd-row-label">Payment</span>
              <span className="rd-row-value">₹{amount.toLocaleString('en-IN')} paid</span>
              <span className="rd-row-sub">
                Held safely until you accept. Refunded to {firstName} automatically if you decline.
              </span>
            </div>
          </div>

          <div className="rd-row">
            <span className="rd-icon-box"><MessageSquare size={15} /></span>
            <div className="rd-message-card">
              <span className="rd-message-label">Message from {firstName}</span>
              <p className="rd-message-text">
                {request.message ? `“${request.message}”` : 'No message included.'}
              </p>
            </div>
          </div>
        </div>

        <div className="rd-spacer" />

        {canRespond && (
          <div className="rd-footer">
            <button
              type="button"
              className="rd-decline-btn"
              disabled={submitting}
              onClick={() => runAction(onDecline)}
            >
              Decline
            </button>
            <button
              type="button"
              className="rd-accept-btn"
              disabled={submitting}
              onClick={() => runAction(onAccept)}
            >
              Accept
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};

export default RequestDetailsDrawer;