import { useEffect, useState } from 'react';
import { LogOut, Sparkles } from 'lucide-react';
import { AuthModal } from './components/auth/AuthModal';
import { creatorsStorage } from './storage/creatorsStorage';
import './components/auth/auth.css';

/**
 * Main application shell for Phase 2:
 * - Renders the Landing screen & modal trigger (Figma: 3a — Sign In / Sign Up)
 * - Opens AuthModal across email/phone entry, password sign-in/recovery (3b, 3b-recovery-1/2),
 *   new account setup (3c), and mobile OTP (3e)
 * - Routes authenticated creators based on `profileCompleted` (false -> Profile setup next in Phase 3 [3f];
 *   true -> Creator workspace preview ready for Phases 3-5 [3g, C0-C51b])
 */
export function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Restore active creator session from localStorage on initial load.
  useEffect(() => {
    const sessionId = creatorsStorage.getSessionUserId();
    if (!sessionId) return;
    const found = creatorsStorage.getUsers().find((u) => u.id === sessionId);
    if (found) {
      setCurrentUser(found);
    }
  }, []);

  // Stores the authenticated creator in React state after sign-in, sign-up, or OTP verification.
  function handleAuthenticated(user) {
    setCurrentUser(user);
  }

  // Clears the stored session ID and returns to the logged-out landing view.
  function handleSignOut() {
    creatorsStorage.setSessionUserId(null);
    setCurrentUser(null);
  }

  return (
    <div className="landing-shell">
      <header className="landing-nav">
        <span className="brand-mark">
          <span className="brand-dot">C</span>
          Creators.app
        </span>

        {currentUser ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              {currentUser.email || currentUser.phone}
            </span>
            <button type="button" className="btn-secondary" onClick={handleSignOut}>
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={() => setAuthModalOpen(true)}>
              Log in
            </button>
            <button type="button" className="btn-primary" onClick={() => setAuthModalOpen(true)}>
              Get started
            </button>
          </div>
        )}
      </header>

      {/* Landing View (Figma: 3a) */}
      {!currentUser && (
        <main className="landing-hero">
          <div className="landing-badge">
            <Sparkles size={14} />
            Creator storefront &amp; 1:1 call bookings
          </div>
          <h1 className="landing-title">Your creator page, content hub, and 1:1 calls in one place</h1>
          <p className="landing-subtitle">
            Build your creator profile, customize your public link, manage weekly availability, and host
            paid voice or video calls with fans and brands.
          </p>
          <div className="landing-actions">
            <button type="button" className="btn-primary" onClick={() => setAuthModalOpen(true)}>
              Create your creator account
            </button>
            <button type="button" className="btn-secondary" onClick={() => setAuthModalOpen(true)}>
              Sign in
            </button>
          </div>
        </main>
      )}

      {/* New or Incomplete Account State (`profileCompleted === false` -> Phase 3 Profile Completion [3f]) */}
      {currentUser && !currentUser.profileCompleted && (
        <main className="landing-hero">
          <div className="landing-badge">Account ready · Profile setup next</div>
          <h1 className="landing-title">Finish setting up your creator profile</h1>
          <p className="landing-subtitle">
            Signed in as <strong>{currentUser.email || currentUser.phone}</strong>. Your profile is not
            complete yet—profile photo, name, and handle setup are coming up next.
          </p>
          <div className="landing-actions">
            <button type="button" className="btn-secondary" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </main>
      )}

      {/* Completed Account State (`profileCompleted === true` -> Website Preview [3g] & Bookings [C0-C51b]) */}
      {currentUser && currentUser.profileCompleted && (
        <main className="landing-hero">
          <div className="landing-badge">Signed in · Profile active</div>
          <h1 className="landing-title">
            Welcome back, {currentUser.firstName || currentUser.username}
          </h1>
          <p className="landing-subtitle">
            Your creator link <strong>creators.app/{currentUser.username || 'creator'}</strong> is active.
            Website preview/customizer and bookings management arrive in upcoming phases.
          </p>
          <div className="landing-actions">
            <button type="button" className="btn-secondary" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </main>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}

export default App;