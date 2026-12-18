import React, { useEffect } from 'react';

const ProtectedRoute = ({
  user,
  isHydrating = false,
  requireCompletedProfile = false,
  onRedirectToLanding,
  onRedirectToOnboarding,
  children,
}) => {
  useEffect(() => {
    if (isHydrating) return;

    if (!user) {
      onRedirectToLanding?.();
      return;
    }

    if (requireCompletedProfile && !user.profileCompleted) {
      onRedirectToOnboarding?.();
    }
  }, [user, isHydrating, requireCompletedProfile, onRedirectToLanding, onRedirectToOnboarding]);

  if (isHydrating) {
    return null;
  }

  if (!user) {
    return null;
  }

  if (requireCompletedProfile && !user.profileCompleted) {
    return null;
  }

  return <div>{children}</div>;
};

export default ProtectedRoute;