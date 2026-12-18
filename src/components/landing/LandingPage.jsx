import React, { useState } from 'react';
import { Calendar, Globe, Layers, Sparkles } from 'lucide-react';
import './landingPage.css';

const HERO_MEDIA_IMAGE = '/images/hero-creator-workspace.png';

const FEATURE_CARDS = [
  {
    id: 'website-builder',
    title: 'Instant Creator Website',
    copy: 'Turn your handle into a clean personal site with live preview and instant theme customization.',
    image: '/images/feature-website-builder.png',
    icon: Globe,
  },
  {
    id: 'booking-slots',
    title: '1:1 Call & Session Bookings',
    copy: 'Let supporters book 1:1 chats, portfolio reviews, or coaching sessions with clear availability.',
    image: '/images/feature-booking-slots.png',
    icon: Calendar,
  },
  {
    id: 'digital-drops',
    title: 'Digital Products & Drops',
    copy: 'Sell guides, presets, templates, and member resources directly from your creator link.',
    image: '/images/feature-digital-drops.png',
    icon: Layers,
  },
  {
    id: 'creator-analytics',
    title: 'Clear Fan & Revenue Insights',
    copy: 'Track page visits, booking demand, and payouts in one calm workspace without clutter.',
    image: '/images/feature-creator-analytics.png',
    icon: Sparkles,
  },
];

const LandingMediaFrame = ({ src, alt, className, fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={className}
        role="img"
        aria-label={alt}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#D9D9D9',
          color: '#5F5F69',
          fontSize: '13px',
          fontWeight: 500,
        }}
      >
        {fallbackLabel}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

const LandingPage = ({
  onOpenAuth,
  currentUser = null,
  onEditProfile,
  onSignOut,
  onNavigate,
}) => {
  const isSignedIn = Boolean(currentUser);
  const canEditProfile = Boolean(currentUser?.profileCompleted && onEditProfile);

  const handleOpenAuth = () => {
    onOpenAuth?.();
  };

  const handleGoToWorkspace = () => {
    if (onNavigate) {
      onNavigate('/workspace');
      return;
    }
    window.history.pushState({}, '', '/workspace');
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <span className="brand-mark">
          <span className="brand-dot">C</span>
          Creators.app
        </span>

        <nav className="landing-links" aria-label="Primary navigation">
          <a href="#features" className="landing-link">
            Features
          </a>
          <a href="#sessions" className="landing-link">
            Sessions
          </a>
          <a href="#pricing" className="landing-link">
            Pricing
          </a>
          <a href="#faq" className="landing-link">
            FAQ
          </a>
        </nav>

        <div className="landing-header-actions">
          {isSignedIn ? (
            <>
              <span className="landing-link">
                creators.app/{currentUser.username || 'complete-profile'}
              </span>
              {canEditProfile && (
                <button
                  type="button"
                  className="header-signin-btn"
                  onClick={onEditProfile}
                >
                  Edit Profile
                </button>
              )}
              {onSignOut && (
                <button
                  type="button"
                  className="header-join-btn"
                  onClick={onSignOut}
                >
                  Sign Out
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                className="header-signin-btn"
                onClick={handleOpenAuth}
              >
                Sign In
              </button>
              <button
                type="button"
                className="header-join-btn"
                onClick={handleOpenAuth}
              >
                Join as a Creator
              </button>
            </>
          )}
        </div>
      </header>

      <main className="landing-hero">
        <p className="landing-eyebrow">CREATOR WORKSPACE &amp; SITE</p>

        <h1 className="landing-title">
          Your creator website, bookings, and drops in one place
        </h1>

        <p className="landing-subtitle">
          Claim your link, customize your page in real time, and host paid 1:1 sessions without stitching five tools together.
        </p>

        <div className="landing-actions">
          {isSignedIn ? (
            <>
              <button
                type="button"
                className="cta-primary-btn"
                onClick={handleGoToWorkspace}
              >
                Go to Workspace
              </button>
              {canEditProfile && (
                <button
                  type="button"
                  className="cta-secondary-btn"
                  onClick={onEditProfile}
                >
                  Edit Profile
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="cta-primary-btn"
              onClick={handleOpenAuth}
            >
              Get Started
            </button>
          )}
          <a href="#features" className="cta-secondary-btn">
            Learn More
          </a>
        </div>

        <div className="hero-media-frame">
          <LandingMediaFrame
            src={HERO_MEDIA_IMAGE}
            alt="Creators.app website builder and booking workspace preview"
            className="hero-media-img"
            fallbackLabel="Place hero image at public/images/hero-creator-workspace.png"
          />
        </div>
      </main>

      <section id="features" className="landing-section">
        <div className="section-head">
          <p className="section-eyebrow">CORE WORKFLOWS</p>
          <h2 className="section-title">Everything you need to launch and host</h2>
          <p className="section-desc">
            Start with a focused creator page, set your availability, and share a single link with your audience.
          </p>
        </div>

        <div className="feature-grid">
          {FEATURE_CARDS.map((item) => {
            const IconComponent = item.icon;
            return (
              <article key={item.id} className="feature-card">
                <LandingMediaFrame
                  src={item.image}
                  alt={item.title}
                  className="feature-img"
                  fallbackLabel={item.title}
                />
                <div className="feature-card-body">
                  <span className="feature-icon-row">
                    <IconComponent size={14} />
                    <span>Creators.app</span>
                  </span>
                  <h3 className="feature-card-title">{item.title}</h3>
                  <p className="feature-card-copy">{item.copy}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="sessions" className="landing-section">
        <div id="pricing" className="pricing-banner">
          <div>
            <p className="section-eyebrow" style={{ textAlign: 'left', marginBottom: 6 }}>
              GET STARTED FREE
            </p>
            <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
              Claim your handle and set up your creator profile
            </h2>
            <p className="section-desc" id="faq" style={{ marginTop: 6, fontSize: 14 }}>
              Sign in or create a new account with email or mobile verification to open your workspace.
            </p>
          </div>

          <button
            type="button"
            className="cta-primary-btn"
            onClick={isSignedIn ? handleGoToWorkspace : handleOpenAuth}
          >
            {isSignedIn ? 'Open Workspace' : 'Join as a Creator'}
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;