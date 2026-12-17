import React, { useEffect } from 'react';

/**
 * Route guard for authenticated Creators.app routes:
 * - Figma: 3f — Complete your profile
 * - Figma: 3g — Here's your website
 * - Figma: C0-C51b — Bookings & Availability
 * Blocks unauthenticated visitors from viewing protected pages and prevents incomplete
 * accounts (`profileCompleted === false`) from entering the main workspace early.
 */
const ProtectedRoute = ({
  user,
  requireCompletedProfile = false,
  onRedirectToLanding,
  onRedirectToOnboarding,
  children,
}) => {
  // Redirect unauthenticated users back to '/' or incomplete accounts to '/onboarding'.
  useEffect(() => {
    if (!user) {
      onRedirectToLanding();
      return;
    }

    if (requireCompletedProfile && !user.profileCompleted && onRedirectToOnboarding) {
      onRedirectToOnboarding();
    }
  }, [user, requireCompletedProfile, onRedirectToLanding, onRedirectToOnboarding]);

  // Render nothing while redirecting so restricted account UI never flashes.
  if (!user) {
    return null;
  }

  if (requireCompletedProfile && !user.profileCompleted) {
    return null;
  }

  return <div>{children}</div>;
};

export default ProtectedRoute;