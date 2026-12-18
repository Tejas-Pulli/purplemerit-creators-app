import React, { useCallback, useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';
import AuthModal from './components/auth/AuthModal';
import LandingPage from './components/landing/LandingPage';
import ProfileModal from './components/profile/ProfileModal';
import ProtectedRoute from './components/routing/ProtectedRoute';
import { creatorsStorage } from './storage/creatorsStorage';

const ROUTES = {
  landing: '/',
  onboarding: '/onboarding',
  workspace: '/workspace',
};

const getInitialRoute = () => {
  const path = window.location.pathname;
  if (path === ROUTES.onboarding || path === ROUTES.workspace) {
    return path;
  }
  return ROUTES.landing;
};

const App = () => {
  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const navigate = useCallback((nextRoute) => {
    const target = Object.values(ROUTES).includes(nextRoute) ? nextRoute : ROUTES.landing;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentRoute(target);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentRoute(getInitialRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const sessionUser = creatorsStorage.getSessionUser();
    if (!sessionUser) {
      setCurrentUser(null);
      if (currentRoute !== ROUTES.landing) {
        navigate(ROUTES.landing);
      }
      return;
    }

    setCurrentUser(sessionUser);
    if (!sessionUser.profileCompleted) {
      setProfileModalOpen(true);
      if (currentRoute !== ROUTES.onboarding) {
        navigate(ROUTES.onboarding);
      }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAuthenticated = (user) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
    if (user.profileCompleted) {
      setProfileModalOpen(false);
      navigate(ROUTES.workspace);
    } else {
      setProfileModalOpen(true);
      navigate(ROUTES.onboarding);
    }
  };

  const handleProfileSaved = (updatedUser) => {
    setCurrentUser(updatedUser);
    setProfileModalOpen(false);
    navigate(ROUTES.workspace);
  };

  const handleSignOut = () => {
    creatorsStorage.clearSession();
    setCurrentUser(null);
    setProfileModalOpen(false);
    navigate(ROUTES.landing);
  };

  const redirectToLanding = useCallback(() => {
    navigate(ROUTES.landing);
  }, [navigate]);

  const redirectToOnboarding = useCallback(() => {
    setProfileModalOpen(true);
    navigate(ROUTES.onboarding);
  }, [navigate]);

  return (
    <div className="landing-shell">
      {currentRoute === ROUTES.landing && (
        <LandingPage
          currentUser={currentUser}
          onOpenAuth={() => setAuthModalOpen(true)}
          onEditProfile={() => setProfileModalOpen(true)}
          onSignOut={handleSignOut}
        />
      )}

      {currentRoute === ROUTES.onboarding && (
        <ProtectedRoute user={currentUser} onRedirectToLanding={redirectToLanding}>
          <header className="landing-nav">
            <span className="brand-mark">
              <span className="brand-dot">C</span>
              Creators.app
            </span>
            <div className="landing-header-actions">
              <span className="landing-link">{currentUser?.email || currentUser?.phone}</span>
              <button
                type="button"
                className="cta-secondary-btn"
                onClick={() => setProfileModalOpen(true)}
              >
                Complete Profile
              </button>
              <button type="button" className="cta-secondary-btn" onClick={handleSignOut}>
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </header>
        </ProtectedRoute>
      )}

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
              <span className="landing-link">creators.app/{currentUser?.username}</span>
              <button
                type="button"
                className="cta-secondary-btn"
                onClick={() => setProfileModalOpen(true)}
              >
                Edit Profile
              </button>
              <button type="button" className="cta-secondary-btn" onClick={handleSignOut}>
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </header>

          <main className="landing-hero">
            <p className="landing-eyebrow">CREATOR WORKSPACE</p>
            <h1 className="landing-title">
              Welcome, {currentUser?.firstName} {currentUser?.lastName}
            </h1>
            <p className="landing-subtitle">
              Your profile link creators.app/{currentUser?.username} is ready. Website preview &amp;
              customizer (3g) and 1:1 bookings (C0–C51b) are next.
            </p>
          </main>
        </ProtectedRoute>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      <ProfileModal
        isOpen={profileModalOpen}
        user={currentUser}
        onClose={() => setProfileModalOpen(false)}
        onSignOut={handleSignOut}
        onSaved={handleProfileSaved}
      />
    </div>
  );
};

export default App;