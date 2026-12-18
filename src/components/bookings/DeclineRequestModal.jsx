import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import './declineRequestModal.css';

const REASONS = [
  "I'm not available then",
  'Not something I offer',
  'Fully booked this week',
  'Other',
];

const DeclineRequestModal = ({ request, onClose, onConfirmDecline }) => {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');
  const [sendBookingLink, setSendBookingLink] = useState(true);

  useEffect(() => {
    setReason(REASONS[0]);
    setNote('');
    setSendBookingLink(true);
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

  const firstName = (request.name || 'Guest').split(' ')[0];
  const amount = request.amountInr ?? request.amount ?? 0;
  const isVideo =
    request.callType === 'video' || String(request.mode || '').toLowerCase() === 'video';
  const whenLabel =
    request.whenLabel ||
    `${request.dateLabel || ''} · ${request.timeRange || ''}`.replace(/^ · | · $/g, '');

  return (
    <div
      className="bk-dec-scrim"
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className="bk-dec-modal">
        <div className="bk-dec-head">
          <div>
            <h2 className="bk-dec-title">Decline {firstName}’s request?</h2>
            <p className="bk-dec-sub">
              {whenLabel} · {isVideo ? 'Video' : 'Voice'} · {request.durationMin} min · ₹
              {amount.toLocaleString('en-IN')}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close decline modal"
            onClick={onClose}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#6c6c77' }}
          >
            <X size={18} />
          </button>
        </div>

        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 8 }}>Reason</div>
          <div className="bk-dec-reasons">
            {REASONS.map((r) => (
              <button
                key={r}
                type="button"
                className={`bk-dec-chip ${reason === r ? 'is-active' : ''}`}
                onClick={() => setReason(r)}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>
            Message for {firstName}{' '}
            <span style={{ fontWeight: 400, color: '#6c6c77' }}>(optional)</span>
          </div>
          <textarea
            className="bk-dec-textarea"
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`e.g. "So sorry ${firstName}, I'm travelling that day — would love to chat another time!"`}
          />
          <div style={{ textAlign: 'right', fontSize: 11, color: '#8a8a96' }}>{note.length}/300</div>
        </div>

        <label className="bk-dec-check">
          <input
            type="checkbox"
            checked={sendBookingLink}
            onChange={(e) => setSendBookingLink(e.target.checked)}
          />
          <div>
            <div style={{ fontWeight: 600 }}>
              Send my booking link so {firstName} can pick another time
            </div>
            <div style={{ fontSize: 12, color: '#6c6c77' }}>
              They’ll see your open times for the next 30 days.
            </div>
          </div>
        </label>

        <div className="bk-dec-refund-box">
          {firstName} gets their ₹{amount.toLocaleString('en-IN')} back automatically. The slot opens up
          for others.
        </div>

        <div className="bk-dec-foot">
          <button type="button" className="bk-dec-cancel" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="bk-dec-submit"
            onClick={() =>
              onConfirmDecline?.({
                requestId: request.id,
                reason,
                note: note.trim(),
                sendBookingLink,
              })
            }
          >
            Decline request
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeclineRequestModal;