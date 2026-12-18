import React, { useState } from 'react';
import { Check, CreditCard, Link2, Sparkles } from 'lucide-react';
import { creatorsStorage } from '../../storage/creatorsStorage';
import './profileModal.css';

const THEME_COLORS = [
  { id: 'purple', label: 'Purple', hex: '#592EFF', soft: '#EDE9FE' },
  { id: 'charcoal', label: 'Charcoal', hex: '#17171C', soft: '#F4F4F5' },
  { id: 'orange', label: 'Orange', hex: '#EA580C', soft: '#FFEDD5' },
  { id: 'red', label: 'Red', hex: '#DC2626', soft: '#FEE2E2' },
];

const THEME_FONTS = [
  { id: 'Geist', label: 'Geist', family: "'Inter', 'Geist', sans-serif" },
  { id: 'Figtree', label: 'Figtree', family: "'Inter', sans-serif" },
  { id: 'DM Sans', label: 'DM Sans', family: "'Inter', sans-serif" },
  { id: 'Urbanist', label: 'Urbanist', family: "'Inter', sans-serif" },
];

const FEED_POSTS = [
  {
    id: 'post-1',
    visibility: 'public',
    badge: 'Pinned · 1h ago',
    title: "Sunday market haul + what's in my studio bag this week",
    copy: 'Morning session notes, gear picks, and calm routines for creators.',
    hasGrid: true,
  },
  {
    id: 'post-2',
    visibility: 'members',
    badge: '2h ago',
    title: 'Three things I wish someone told me before my first year of teaching',
    copy: 'Full breakdown inside the Community tier with Q&A prompts.',
    hasGrid: false,
  },
];

const WebsitePreviewStep = ({ user, onComplete }) => {
  const [themeColor, setThemeColor] = useState(user?.themeColor || 'purple');
  const [themeFont, setThemeFont] = useState(user?.themeFont || 'Geist');
  const [feedFilter, setFeedFilter] = useState('all');

  const activeColor =
    THEME_COLORS.find((c) => c.id === themeColor) || THEME_COLORS[0];
  const activeFont =
    THEME_FONTS.find((f) => f.id === themeFont) || THEME_FONTS[0];

  const fullName =
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Aanya Kapoor';
  const handle = user?.username || 'creator';

  const visiblePosts = FEED_POSTS.filter((post) => {
    if (feedFilter === 'all') return true;
    return post.visibility === feedFilter;
  });

  const handleFinish = () => {
    const updated = creatorsStorage.updateUser(user.id, {
      themeColor,
      themeFont,
      websiteCustomized: true,
    });
    onComplete(updated || { ...user, themeColor, themeFont, websiteCustomized: true });
  };

  return (
    <section className="website-stage" aria-label="Website preview and customizer">
      <div className="website-header">
        <h1>Here&apos;s your website</h1>
        <p>Preview and customize the look — you can always change this later.</p>
      </div>

      <div className="website-grid">
        <div className="browser-frame" style={{ fontFamily: activeFont.family }}>
          <div className="browser-bar">
            <div className="browser-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="browser-url-pill">creators.app/{handle}</div>
          </div>

          <div className="site-topbar">
            <div className="site-nav-links">
              <span style={{ color: '#17171c' }}>Home</span>
              <span>Exclusive</span>
            </div>
            <div className="site-nav-actions">
              <button type="button" className="site-login-btn">
                Log in
              </button>
              <button
                type="button"
                className="site-join-btn"
                style={{ background: activeColor.hex }}
              >
                Join
              </button>
            </div>
          </div>

          <div className="site-body">
            <div className="site-left-col">
              <div className="site-profile-card">
                <div className="site-cover" />
                <div className="site-profile-body">
                  <div className="site-avatar-ring">
                    {user?.avatarUrl ? (
                      <img src={user.avatarUrl} alt={fullName} />
                    ) : (
                      fullName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <h2 className="site-name">{fullName}</h2>
                  <p className="site-bio">
                    Creator &amp; mentor sharing 1:1 sessions, guides, and member drops.
                  </p>
                  <div className="site-profile-btns">
                    <button
                      type="button"
                      className="site-enquiry-btn"
                      style={{ background: activeColor.hex }}
                    >
                      Send Enquiry
                    </button>
                    <button type="button" className="site-connect-btn">
                      Connect
                    </button>
                  </div>
                </div>
              </div>

              <div className="site-highlights-card">
                <div className="site-highlights-title">Highlights</div>
                <div className="site-highlights-pills">
                  <span className="site-pill">Calls</span>
                  <span className="site-pill">Guides</span>
                  <span className="site-pill">Q&amp;A</span>
                </div>
              </div>
            </div>

            <div className="site-feed-col">
              <div className="site-tabs" role="tablist" aria-label="Preview posts filter">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'members', label: 'Members Only' },
                  { id: 'public', label: 'Public' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={feedFilter === tab.id}
                    className={`site-tab ${feedFilter === tab.id ? 'is-active' : ''}`}
                    onClick={() => setFeedFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {visiblePosts.map((post) => (
                <article key={post.id} className="site-post-card">
                  <div style={{ fontSize: 10, color: '#8a8e99', marginBottom: 6 }}>
                    {post.badge}
                  </div>
                  {post.hasGrid && (
                    <div className="site-photo-grid">
                      <div className="site-photo-main" />
                      <div className="site-photo-side">
                        <div className="site-photo-sub" />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                          <div className="site-photo-sub" />
                          <div className="site-photo-more">+3</div>
                        </div>
                      </div>
                    </div>
                  )}
                  <h3 className="site-post-title">{post.title}</h3>
                  <p className="site-post-copy">{post.copy}</p>
                </article>
              ))}
            </div>

            <div className="site-right-col">
              <div
                className="site-event-card"
                style={{
                  background: `linear-gradient(160deg, ${activeColor.hex} 0%, #17171c 100%)`,
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em' }}>
                  UPCOMING EVENT
                </span>
                <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.35 }}>
                  Live Q&amp;A: Building a Slow Morning Routine
                </div>
                <button
                  type="button"
                  style={{
                    border: 'none',
                    borderRadius: 6,
                    padding: '5px 8px',
                    fontSize: 10,
                    fontWeight: 600,
                    background: '#ffffff',
                    color: '#17171c',
                    cursor: 'pointer',
                  }}
                >
                  Set Reminder
                </button>
              </div>

              <div className="site-sub-card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#17171c' }}>
                  Community
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                  ₹199 <span style={{ fontSize: 10, fontWeight: 400, color: '#6c6c77' }}>/mo</span>
                </div>
                <button
                  type="button"
                  className="site-sub-btn"
                  style={{ background: activeColor.hex }}
                >
                  Subscribe
                </button>
              </div>

              <div className="site-sub-card">
                <div style={{ fontSize: 12, fontWeight: 700, color: '#17171c' }}>
                  Inner Circle
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>
                  ₹599 <span style={{ fontSize: 10, fontWeight: 400, color: '#6c6c77' }}>/mo</span>
                </div>
                <button
                  type="button"
                  className="site-sub-btn"
                  style={{ background: activeColor.hex }}
                >
                  Subscribe
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="customizer-col">
          <div className="customizer-panel">
            <div>
              <h2 className="profile-title" style={{ fontSize: 16, textAlign: 'left' }}>
                Make it yours
              </h2>
              <p className="profile-subtitle" style={{ textAlign: 'left' }}>
                Pick a look for your site. You can change this anytime.
              </p>
            </div>

            <div className="profile-field">
              <span className="profile-label">Color</span>
              <div className="swatch-row">
                {THEME_COLORS.map((swatch) => {
                  const active = swatch.id === themeColor;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      className={`swatch-btn ${active ? 'is-active' : ''}`}
                      onClick={() => setThemeColor(swatch.id)}
                    >
                      <span
                        className="swatch-circle"
                        style={{ background: swatch.hex }}
                      >
                        {active && <Check size={14} color="#ffffff" />}
                      </span>
                      <span>{swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="profile-field">
              <span className="profile-label">Font</span>
              <div className="font-list">
                {THEME_FONTS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    className={`font-option ${font.id === themeFont ? 'is-active' : ''}`}
                    onClick={() => setThemeFont(font.id)}
                  >
                    <span style={{ marginRight: 10, color: '#6c6c77' }}>Aa</span>
                    {font.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="website-perks-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} />
              <span>Post exclusive content for your subscribers</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CreditCard size={14} />
              <span>Sell memberships &amp; one-off unlocks</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Link2 size={14} />
              <span>Replace every other bio link with this one</span>
            </div>
          </div>
        </div>
      </div>

      <div className="website-footer-actions">
        <button
          type="button"
          className="website-complete-btn"
          style={{ background: activeColor.hex }}
          onClick={handleFinish}
        >
          Complete Building the Website
        </button>
        <button
          type="button"
          className="website-skip-btn"
          onClick={handleFinish}
        >
          Skip to Dashboard
        </button>
      </div>
    </section>
  );
};

export default WebsitePreviewStep;