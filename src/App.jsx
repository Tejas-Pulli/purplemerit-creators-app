import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import AuthModal from './components/auth/AuthModal';
import LandingPage from './components/landing/LandingPage';
import ProfileModal from './components/profile/ProfileModal';
import WebsitePreviewStep from './components/profile/WebsitePreviewStep';
import ProtectedRoute from './components/routing/ProtectedRoute';
import WorkspaceSidebar from './components/workspace/WorkspaceSidebar';
import BookingsPage from './components/bookings/BookingsPage';
import { creatorsStorage } from './storage/creatorsStorage';

const ROUTES = {
  landing: '/',
  onboarding: '/onboarding',
  customize: '/customize',
  workspace: '/workspace',
};

const getInitialRoute = () => {
  const path = window.location.pathname;
  if (
    path === ROUTES.onboarding ||
    path === ROUTES.customize ||
    path === ROUTES.workspace
  ) {
    return path;
  }
  return ROUTES.landing;
};

const App = () => {
  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);
  const [currentUser, setCurrentUser] = useState(null);
  const [authHydrated, setAuthHydrated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [idleToast, setIdleToast] = useState('');

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setIdleToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setIdleToast('');
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const navigate = useCallback((nextRoute) => {
    const target = Object.values(ROUTES).includes(nextRoute)
      ? nextRoute
      : ROUTES.landing;
    if (window.location.pathname !== target) {
      window.history.pushState({}, '', target);
    }
    setCurrentRoute(target);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextPath = getInitialRoute();
      const sessionUser = creatorsStorage.getSessionUser();
      setCurrentUser(sessionUser);
      setCurrentRoute(nextPath);
      if (!sessionUser) {
        setProfileModalOpen(false);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Hydrate user + session before ProtectedRoute guards evaluate.
  useEffect(() => {
    const sessionUser = creatorsStorage.getSessionUser();
    const initialPath = getInitialRoute();

    if (!sessionUser) {
      creatorsStorage.clearSession();
      setCurrentUser(null);
      setProfileModalOpen(false);
      if (initialPath !== ROUTES.landing) {
        navigate(ROUTES.landing);
      }
      setAuthHydrated(true);
      return;
    }

    setCurrentUser(sessionUser);
    if (!sessionUser.profileCompleted) {
      setProfileModalOpen(true);
      if (initialPath !== ROUTES.onboarding) {
        navigate(ROUTES.onboarding);
      }
    } else if (!sessionUser.websiteCustomized && initialPath === ROUTES.workspace) {
      navigate(ROUTES.customize);
    }
    setAuthHydrated(true);
  }, [navigate]);

  const handleAuthenticated = (user) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
    if (!user.profileCompleted) {
      setProfileModalOpen(true);
      navigate(ROUTES.onboarding);
    } else if (!user.websiteCustomized) {
      setProfileModalOpen(false);
      navigate(ROUTES.customize);
    } else {
      setProfileModalOpen(false);
      navigate(ROUTES.workspace);
    }
  };

  const handleProfileSaved = (updatedUser) => {
    setCurrentUser(updatedUser);
    setProfileModalOpen(false);
    if (updatedUser.websiteCustomized) {
      navigate(ROUTES.workspace);
    } else {
      navigate(ROUTES.customize);
    }
  };

  const handleWebsiteComplete = (updatedUser) => {
    setCurrentUser(updatedUser);
    navigate(ROUTES.workspace);
  };

  const handleSignOut = () => {
    creatorsStorage.clearSession();
    setCurrentUser(null);
    setProfileModalOpen(false);
    navigate(ROUTES.landing);
  };

  const redirectToLanding = useCallback(() => {
    setCurrentUser(null);
    setProfileModalOpen(false);
    navigate(ROUTES.landing);
  }, [navigate]);

  const redirectToOnboarding = useCallback(() => {
    setProfileModalOpen(true);
    navigate(ROUTES.onboarding);
  }, [navigate]);

  const allowProfileClose = Boolean(currentUser?.profileCompleted);

  const handleSidebarSection = (sectionId, isActiveSection) => {
    if (isActiveSection) return;
    showToast(
      `${sectionId.replace('-', ' ')} is idle for now — coming in a later phase.`
    );
  };

  return (
    <div className="landing-shell">
      {currentRoute === ROUTES.landing && (
        <LandingPage
          currentUser={currentUser}
          onOpenAuth={() => setAuthModalOpen(true)}
          onEditProfile={() => {
            if (currentUser) setProfileModalOpen(true);
          }}
          onSignOut={handleSignOut}
          onNavigate={navigate}
        />
      )}

      {currentRoute === ROUTES.onboarding && (
        <ProtectedRoute
          user={currentUser}
          isHydrating={!authHydrated}
          onRedirectToLanding={redirectToLanding}
        >
          <header className="landing-nav">
            <span className="brand-mark">
              <span className="brand-dot">C</span>
              Creators.app
            </span>
            <div className="landing-header-actions">
              <span className="landing-link">
                {currentUser?.email || currentUser?.phone}
              </span>
              <button
                type="button"
                className="cta-secondary-btn"
                onClick={handleSignOut}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </header>
        </ProtectedRoute>
      )}

      {currentRoute === ROUTES.customize && (
        <ProtectedRoute
          user={currentUser}
          isHydrating={!authHydrated}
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
              <span className="landing-link">
                creators.app/{currentUser?.username}
              </span>
              <button
                type="button"
                className="cta-secondary-btn"
                onClick={handleSignOut}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </header>

          <WebsitePreviewStep
            user={currentUser}
            onComplete={handleWebsiteComplete}
          />
        </ProtectedRoute>
      )}

      {currentRoute === ROUTES.workspace && (
        <ProtectedRoute
          user={currentUser}
          isHydrating={!authHydrated}
          requireCompletedProfile
          onRedirectToLanding={redirectToLanding}
          onRedirectToOnboarding={redirectToOnboarding}
        >
          <div className="ws-layout">
            <WorkspaceSidebar
              user={currentUser}
              activeSection="bookings"
              onSelectSection={handleSidebarSection}
              onOpenCustomize={() => navigate(ROUTES.customize)}
              onEditProfile={() => setProfileModalOpen(true)}
              onSignOut={handleSignOut}
            />
            <main className="ws-main">
              <BookingsPage
                user={currentUser}
                onOpenCustomize={() => navigate(ROUTES.customize)}
                onNotify={showToast}
              />
            </main>
          </div>
          {idleToast && <div className="ws-toast">{idleToast}</div>}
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
        allowClose={allowProfileClose}
        onClose={() => setProfileModalOpen(false)}
        onSaved={handleProfileSaved}
      />
    </div>
  );
};

export default App;