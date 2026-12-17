import React from 'react';
import { Calendar, Globe, Video } from 'lucide-react';

/**
 * Landing page view for Creators.app (Figma: Landing Page & 3a — Sign In / Sign Up trigger).
 * Matches the Figma header background (#F5F5F5), typography/button sizing, and 1000x460 hero slot
 * while keeping Creators.app copy, taglines, and local SVG assets.
 */
const LandingPage = ({ onOpenAuth }) => {
  return (
    <div>
      {/* Top Header Bar (#F5F5F5 background, 4 center links, Sign In + Join as a Creator) */}
      <header className="landing-nav">
        <a href="#overview" className="brand-mark" style={{ textDecoration: 'none' }}>
          <span className="brand-dot">C</span>
          Creators.app
        </a>

        <nav className="landing-links" aria-label="Primary navigation">
          <a href="#overview" className="landing-link">
            Overview
          </a>
          <a href="#features" className="landing-link">
            Features
          </a>
          <a href="#calls" className="landing-link">
            1:1 Calls
          </a>
          <a href="#pricing" className="landing-link">
            Pricing
          </a>
        </nav>

        <div className="landing-header-actions">
          <button
            type="button"
            className="header-signin-btn"
            onClick={() => onOpenAuth('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            className="header-join-btn"
            onClick={() => onOpenAuth('signup')}
          >
            Join as a Creator
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main id="overview" className="landing-hero">
        <p className="landing-eyebrow">CREATOR STUDIO &amp; CALLS</p>

        <h1 className="landing-title">
          Your creator page, content hub, and 1:1 calls in one place
        </h1>

        <p className="landing-subtitle">
          Build your creator profile, customize your public link, manage weekly availability, and
          host paid voice or video calls with fans and brands.
        </p>

        <div className="landing-actions">
          <button
            type="button"
            className="cta-primary-btn"
            onClick={() => onOpenAuth('signup')}
          >
            Get Started
          </button>
          <a href="#features" className="cta-secondary-btn">
            Learn More
          </a>
        </div>

        <div className="hero-media-frame">
          <img
            src="/images/hero-creator-studio.svg"
            alt="Creators.app storefront preview and upcoming call schedule"
            className="hero-media-img"
          />
        </div>
      </main>

      {/* Core Creator Features Section */}
      <section id="features" className="landing-section">
        <div className="section-head">
          <p className="section-eyebrow">BUILT FOR CREATORS</p>
          <h2 className="section-title">Everything you need from handle setup to live calls</h2>
          <p className="section-desc">
            Start with a clean profile link, preview your creator page, and run your call calendar
            without back-and-forth DMs.
          </p>
        </div>

        <div className="feature-grid">
          <article className="feature-card">
            <img
              src="/images/feature-storefront.svg"
              alt="Creator profile handle and website customizer preview"
              className="feature-img"
            />
            <div className="feature-card-body">
              <span className="feature-icon-row">
                <Globe size={15} />
                <span>Creator Page &amp; Handle</span>
              </span>
              <h3 className="feature-card-title">Claim creators.app/yourname</h3>
              <p className="feature-card-copy">
                Set up your display name, profile photo, unique handle, and visual theme before
                sharing your link.
              </p>
            </div>
          </article>

          <article id="calls" className="feature-card">
            <img
              src="/images/feature-calls.svg"
              alt="Weekly availability hours and one-on-one call booking requests"
              className="feature-img"
            />
            <div className="feature-card-body">
              <span className="feature-icon-row">
                <Video size={15} />
                <span>Bookings &amp; Availability</span>
              </span>
              <h3 className="feature-card-title">Control slots, rates &amp; call requests</h3>
              <p className="feature-card-copy">
                Configure weekly hours, block unavailable travel dates, review incoming requests,
                and join calls cleanly.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Session Formats Overview */}
      <section id="pricing" className="landing-section">
        <div className="pricing-banner">
          <div>
            <span className="feature-icon-row">
              <Calendar size={15} />
              <span>Flexible Session Formats</span>
            </span>
            <h2 className="section-title" style={{ marginTop: 8 }}>
              Offer 15-minute voice or 30-minute video calls
            </h2>
            <p className="section-desc" style={{ marginBottom: 0 }}>
              Set your own session durations and pricing, accept requests on your schedule, and
              keep fans informed automatically.
            </p>
          </div>

          <button
            type="button"
            className="cta-primary-btn"
            onClick={() => onOpenAuth('signup')}
          >
            Get Started
          </button>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;