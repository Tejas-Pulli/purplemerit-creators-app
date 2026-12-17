import React, { useCallback, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import AuthModal from './components/auth/AuthModal';
import LandingPage from './components/landing/LandingPage';
import ProtectedRoute from './components/routing/ProtectedRoute';
import { creatorsStorage } from './storage/creatorsStorage';
import './components/auth/auth.css';

// Application routes:
// '/'           -> LandingPage (Figma: Landing Page & 3a trigger)
// '/onboarding' -> ProtectedRoute -> Profile completion (Figma: 3f Complete your profile)
// '/workspace'  -> ProtectedRoute -> Creator workspace (Figma: 3g Website Preview & C0-C51b Bookings)
const ROUTES = {
  landing: '/',
  onboarding: '/onboarding',
  workspace: '/workspace',
};

// Reads current pathname on load and normalizes unknown routes to '/'.
const getInitialRoute = () => {
  const path = window.location.pathname;
  if (path === ROUTES.onboarding || path === ROUTES.workspace) {
    return path;
  }
  return ROUTES.landing;
};

/**
 * Clean root router and session controller for Creators.app.
 */
const App = () => {
  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Navigates to a route and updates browser history.
  const navigate = useCallback((nextRoute) => {
    const target = Object.values(ROUTES).includes(nextRoute) ? nextRoute : ROUTES.landing;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentRoute(target);
  }, []);

  // Keeps React route state synced with browser Back/Forward buttons.
  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Validates stored session ID against real localStorage user records; clears stale IDs.
  useEffect(() => {
    const sessionId = creatorsStorage.getSessionUserId();
    if (!sessionId) {
      setCurrentUser(null);
      return;
    }

    const foundUser = creatorsStorage.getUsers().find((u) => u.id === sessionId);
    if (!foundUser) {
      creatorsStorage.setSessionUserId(null);
      setCurrentUser(null);
      setCurrentRoute(ROUTES.landing);
      return;
    }

    setCurrentUser(foundUser);
  }, []);

  // Routes authenticated accounts to '/onboarding' (3f) if incomplete or '/workspace' (3g) if active.
  const handleAuthenticated = (user) => {
    setCurrentUser(user);
    navigate(user.profileCompleted ? ROUTES.workspace : ROUTES.onboarding);
  };

  // Clears active session and returns to '/'.
  const handleSignOut = () => {
    creatorsStorage.setSessionUserId(null);
    setCurrentUser(null);
    navigate(ROUTES.landing);
  };

  const redirectToLanding = useCallback(() => {
    navigate(ROUTES.landing);
  }, [navigate]);

  const redirectToOnboarding = useCallback(() => {
    navigate(ROUTES.onboarding);
  }, [navigate]);

  return (
    <div className="landing-shell">
      {/* Public Landing Page */}
      {currentRoute === ROUTES.landing && (
        <LandingPage onOpenAuth={() => setAuthModalOpen(true)} />
      )}

      {/* Protected Onboarding Route ('/onboarding' — Figma: 3f) */}
      {currentRoute === ROUTES.onboarding && (
        <ProtectedRoute user={currentUser} onRedirectToLanding={redirectToLanding}>
          <header className="landing-nav">
            <span className="brand-mark">
              <span className="brand-dot">C</span>
              Creators.app
            </span>
            <div className="landing-header-actions">
              <span className="landing-link">{currentUser?.email || currentUser?.phone}</span>
              <button type="button" className="btn-secondary" onClick={handleSignOut}>
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </header>

          <main className="landing-hero">
            <div className="landing-badge">Account ready · Profile setup next</div>
            <h1 className="landing-title">Finish setting up your creator profile</h1>
            <p className="landing-subtitle">
              Signed in as <strong>{currentUser?.email || currentUser?.phone}</strong>. Your
              profile photo, display name, and unique handle setup arrive next in Phase 3.
            </p>
            <div className="landing-actions">
              <button type="button" className="btn-secondary" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          </main>
        </ProtectedRoute>
      )}

      {/* Protected Workspace Route ('/workspace' — requires auth + profileCompleted) */}
      {currentRoute === ROUTES.workspace && (
        <ProtectedRoute
          user={currentUser}
          requireCompletedProfile
          onRedirectToLanding={redirectToLanding}
          onRedirectToOnboarding={redirectToOnboarding}
        >
          <header className="landing-nav">
            <span className="brand-mark">
              <span className="brand-dot">C</span>
              Creators.app
            </span>
            <div className="landing-header-actions">
              <span className="landing-link">{currentUser?.email || currentUser?.phone}</span>
              <button type="button" className="btn-secondary" onClick={handleSignOut}>
                <LogOut size={15} />
                Sign out
              </button>
            </div>
          </header>

          <main className="landing-hero">
            <div className="landing-badge">Signed in · Profile active</div>
            <h1 className="landing-title">
              Welcome back, {currentUser?.firstName || currentUser?.username || 'Creator'}
            </h1>
            <p className="landing-subtitle">
              Your creator link <strong>creators.app/{currentUser?.username || 'creator'}</strong> is
              active. Full website preview/customizer and bookings workspace arrive next.
            </p>
            <div className="landing-actions">
              <button type="button" className="btn-secondary" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          </main>
        </ProtectedRoute>
      )}

      {/* Authentication Modal (Figma: 3a, 3b, 3b-recovery-1/2, 3c, 3e) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
};

export default App;