import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import AuthModal from './components/auth/AuthModal';
import LandingPage from './components/landing/LandingPage';
import ProfileModal from './components/profile/ProfileModal';
import WebsitePreviewStep from './components/profile/WebsitePreviewStep';
import ProtectedRoute from './components/routing/ProtectedRoute';
import WorkspaceSidebar from './components/workspace/WorkspaceSidebar';
import BookingsPage from './components/bookings/BookingsPage';
import CallNotificationOverlay from './components/bookings/CallNotificationOverlay';
import { creatorsStorage } from './storage/creatorsStorage';

const ROUTES = {
  landing: '/',
  onboarding: '/onboarding',
  customize: '/customize',
  workspace: '/workspace',
};

const TERMINAL_STATUSES = new Set(['completed', 'cancelled', 'missed', 'ended']);
const LIVE_GRACE_MINUTES = -60;
const CLOCK_TICK_MS = 30000;
const CALL_SYNC_MS = 15000;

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

const getMinutesUntil = (startAtIso, nowMs) => {
  if (!startAtIso) return null;
  const ts = new Date(startAtIso).getTime();
  if (Number.isNaN(ts)) return null;
  return Math.round((ts - nowMs) / 60000);
};

const isTerminalCall = (call) =>
  TERMINAL_STATUSES.has(call?.status) || TERMINAL_STATUSES.has(call?.stage);

const App = () => {
  const [currentRoute, setCurrentRoute] = useState(getInitialRoute);
  const [currentUser, setCurrentUser] = useState(null);
  const [authHydrated, setAuthHydrated] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [idleToast, setIdleToast] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  const [upcomingCalls, setUpcomingCalls] = useState(() =>
    creatorsStorage.getUpcomingCalls() || []
  );
  const [snoozedUntil, setSnoozedUntil] = useState({});
  const [dismissedAlerts, setDismissedAlerts] = useState({});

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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, CLOCK_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const syncCalls = () => {
      setUpcomingCalls(creatorsStorage.getUpcomingCalls() || []);
      setNowMs(Date.now());
    };
    syncCalls();
    window.addEventListener('storage', syncCalls);
    window.addEventListener('creators:bookings-updated', syncCalls);
    const interval = window.setInterval(syncCalls, CALL_SYNC_MS);
    return () => {
      window.removeEventListener('storage', syncCalls);
      window.removeEventListener('creators:bookings-updated', syncCalls);
      window.clearInterval(interval);
    };
  }, [currentRoute, currentUser]);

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
    setSnoozedUntil({});
    setDismissedAlerts({});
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

  const activeUpcoming = useMemo(
    () =>
      [...(upcomingCalls || [])]
        .filter((c) => !isTerminalCall(c))
        .sort((a, b) => new Date(a.startAt || 0) - new Date(b.startAt || 0)),
    [upcomingCalls]
  );

  const upcomingAlert = useMemo(() => {
    if (!currentUser) return null;
    const next = activeUpcoming.find((c) => {
      if (!c?.id) return false;
      if (c.status === 'live' || c.stage === 'live') return false;
      const minsLeft = getMinutesUntil(c.startAt, nowMs);
      if (minsLeft === null || minsLeft <= 0 || minsLeft > 10) return false;
      if (dismissedAlerts[`up-${c.id}`]) return false;
      if (nowMs < (snoozedUntil[c.id] || 0)) return false;
      return true;
    });
    if (!next) return null;
    return { call: next, minsLeft: getMinutesUntil(next.startAt, nowMs) };
  }, [currentUser, activeUpcoming, dismissedAlerts, snoozedUntil, nowMs]);

  const liveAlert = useMemo(() => {
    if (!currentUser) return null;

    const liveCall = activeUpcoming.find((c) => {
      if (!c?.id) return false;
      if (dismissedAlerts[`live-${c.id}`]) return false;
      if (isTerminalCall(c)) return false;

      if (c.status === 'live' || c.stage === 'live') {
        return true;
      }

      const mins = getMinutesUntil(c.startAt, nowMs);
      if (mins === null) return false;

      if (c.endAt) {
        const endTs = new Date(c.endAt).getTime();
        if (!Number.isNaN(endTs)) {
          return mins <= 0 && nowMs <= endTs;
        }
      }

      return mins <= 0 && mins >= LIVE_GRACE_MINUTES;
    });

    return liveCall ? { call: liveCall } : null;
  }, [currentUser, activeUpcoming, dismissedAlerts, nowMs]);

  const handleOpenLobby = (call) => {
    setDismissedAlerts((prev) => ({ ...prev, [`up-${call.id}`]: true }));
    if (currentUser?.profileCompleted && currentUser?.websiteCustomized) {
      navigate(ROUTES.workspace);
    }
    showToast(`Opened lobby for ${call.name}`);
  };

  const handleJoinNow = (call) => {
    setDismissedAlerts((prev) => ({ ...prev, [`live-${call.id}`]: true }));
    if (currentUser?.profileCompleted && currentUser?.websiteCustomized) {
      navigate(ROUTES.workspace);
    }
    showToast(`Joined live call with ${call.name}`);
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
        </ProtectedRoute>
      )}

      {idleToast && <div className="ws-toast">{idleToast}</div>}

      <CallNotificationOverlay
        upcomingAlert={upcomingAlert}
        liveAlert={liveAlert}
        onDismissUpcoming={(id) =>
          setDismissedAlerts((prev) => ({ ...prev, [`up-${id}`]: true }))
        }
        onSnooze5Min={(id) =>
          setSnoozedUntil((prev) => ({
            ...prev,
            [id]: Date.now() + 5 * 60 * 1000,
          }))
        }
        onOpenLobby={handleOpenLobby}
        onDismissLive={(id) =>
          setDismissedAlerts((prev) => ({ ...prev, [`live-${id}`]: true }))
        }
        onJoinNow={handleJoinNow}
      />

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