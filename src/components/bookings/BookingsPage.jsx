import React, { useState } from 'react';
import { ArrowUpRight, Calendar, Handshake} from 'lucide-react';
import { creatorsStorage } from '../../storage/creatorsStorage';
import AvailabilityPage from './AvailabilityPage';
import '../workspace/workspaceShell.css';

const BookingsPage = ({ user, onOpenCustomize, onNotify }) => {
  const [setupStarted, setSetupStarted] = useState(false);
  const [view, setView] = useState('intro');
  const [previewState, setPreviewState] = useState('pending');

  const requests = creatorsStorage.getCallRequests();
  const upcoming = creatorsStorage.getUpcomingCalls();

  const handleOpenAvailability = () => {
    setSetupStarted(true);
    setView('availability');
    onNotify?.('Opened Availability — set your weekly hours, rules, and booking link.');
  };

  if (view === 'availability') {
    return (
      <AvailabilityPage
        user={user}
        onBack={() => setView('intro')}
        onOpenCustomize={onOpenCustomize}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="bk-page">
      <div className="bk-header">
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </div>

      <section className="bk-hero" aria-label="Bookings overview">
        <div>
          <div className="bk-hero-kicker">BOOKINGS · 1:1 CALLS</div>
          <h2>Get paid for your time, and let brands come to you</h2>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to talk
            collabs. You set the hours and prices — and approve every request.
          </p>
          <button
            type="button"
            className="bk-hero-cta"
            onClick={handleOpenAvailability}
          >
            <span>Set up bookings</span>
            <ArrowUpRight size={15} />
          </button>
          <div className="bk-hero-note">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </div>
        </div>

        <div className="bk-visual" aria-label="Incoming call request preview">
          <span className="bk-radar-ring is-outer" aria-hidden="true" />
          <span className="bk-radar-ring is-mid" aria-hidden="true" />
          <span className="bk-radar-ring is-inner" aria-hidden="true" />

          <div className="bk-preview-card">
            <div className="bk-preview-top">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="bk-preview-avatar">P</span>
                <div>
                  <div className="bk-preview-name">Priya Sharma</div>
                  <div className="bk-preview-meta">Video · 30 min · Thu 4:00 PM</div>
                </div>
              </div>
              <span className="bk-preview-price">₹1,500</span>
            </div>

            <div className="bk-preview-actions">
              <button
                type="button"
                className="bk-preview-decline"
                onClick={() => {
                  setPreviewState('declined');
                  onNotify?.('Preview: request declined (sample only).');
                }}
              >
                {previewState === 'declined' ? 'Declined' : 'Decline'}
              </button>
              <button
                type="button"
                className="bk-preview-accept"
                onClick={() => {
                  setPreviewState('accepted');
                  onNotify?.('Preview: request accepted (sample only).');
                }}
              >
                {previewState === 'accepted' ? 'Accepted' : 'Accept'}
              </button>
            </div>
          </div>

          <div className="bk-preview-tag">
            <Handshake size={12} />
            <span>Nike wants a collab call</span>
          </div>
        </div>
      </section>

      <section className="bk-steps-card" aria-label="Get started steps">
        <div className="bk-steps-head">
          <span className="bk-steps-kicker">
            GET STARTED · 2 STEPS + 2 OPTIONAL
          </span>
          <span className="bk-steps-progress">
            <span className="bk-progress-bars" aria-hidden="true">
              <span className={setupStarted ? 'is-done' : ''} />
              <span />
            </span>
            <span>{setupStarted ? '1 of 2 done' : '0 of 2 done'}</span>
          </span>
        </div>

        <div className="bk-steps-grid">
          <div className="bk-step-box">
            <span className="bk-step-num">1</span>
            <div className="bk-step-title">Set your hours &amp; prices</div>
            <p className="bk-step-copy">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <button
              type="button"
              className="bk-step-btn"
              onClick={handleOpenAvailability}
            >
              <Calendar size={13} />
              <span>Set hours &amp; prices</span>
            </button>
          </div>

          <div className="bk-step-box">
            <span className="bk-step-num">2</span>
            <div className="bk-step-title">
              <span>Let AI take brand calls</span>
              <span className="bk-step-optional">Optional</span>
            </div>
            <p className="bk-step-copy">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>

        {setupStarted && (
          <div
            style={{
              margin: '0 28px 24px',
              padding: '10px 14px',
              borderRadius: 10,
              background: '#f5f6f9',
              fontSize: 12,
              color: '#353241',
            }}
          >
            Seeded demo state ready: <strong>{requests.length}</strong> pending requests and{' '}
            <strong>{upcoming.length}</strong> upcoming calls in storage.
          </div>
        )}
      </section>
    </div>
  );
};

export default BookingsPage;