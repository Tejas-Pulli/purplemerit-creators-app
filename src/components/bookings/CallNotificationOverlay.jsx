import React from 'react';
import { X } from 'lucide-react';
import './callNotificationOverlay.css';

/**
 * Call alert overlay. Only renders when `user` is authenticated and an alert has a valid call.
 */
const CallNotificationOverlay = ({
  user = null,
  upcomingAlert,
  liveAlert,
  onDismissUpcoming,
  onSnooze5Min,
  onOpenLobby,
  onDismissLive,
  onJoinNow,
}) => {
  if (!user?.id) return null;
  const hasUpcoming = Boolean(upcomingAlert?.call?.id);
  const hasLive = Boolean(liveAlert?.call?.id);
  if (!hasUpcoming && !hasLive) return null;

  const getCallModeLabel = (call) =>
    call.callType === 'video' || String(call.mode || '').toLowerCase() === 'video'
      ? 'Video'
      : 'Voice';

  const getInitial = (call) => (call?.name || '?')[0].toUpperCase();
  const getFirstName = (call) => (call?.name || 'Guest').split(' ')[0];

  return (
    <div className="bk-notify-stack" role="region" aria-label="Call notifications">
      {hasUpcoming && (
        <div className="bk-notify-card">
          <div className="bk-notify-avatar">{getInitial(upcomingAlert.call)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="bk-notify-eyebrow">
                {upcomingAlert.minsLeft <= 0
                  ? 'STARTING NOW'
                  : `STARTS IN ${upcomingAlert.minsLeft} MIN`}
              </span>
              <button
                type="button"
                aria-label="Close notification"
                onClick={() => onDismissUpcoming?.(upcomingAlert.call.id)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#8a8a96' }}
              >
                <X size={14} />
              </button>
            </div>
            <div className="bk-notify-title">
              Your call with {getFirstName(upcomingAlert.call)} is coming up
            </div>
            <div className="bk-notify-meta">
              {upcomingAlert.call.name} · {getCallModeLabel(upcomingAlert.call)} ·{' '}
              {upcomingAlert.call.durationMin} min
            </div>
            <div className="bk-notify-actions">
              <button
                type="button"
                className="bk-notify-sec"
                onClick={() => onSnooze5Min?.(upcomingAlert.call.id)}
              >
                Remind me in 5 min
              </button>
              <button
                type="button"
                className="bk-notify-pri"
                onClick={() => onOpenLobby?.(upcomingAlert.call)}
              >
                Open lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {hasLive && (
        <div className="bk-notify-card">
          <div className="bk-notify-avatar">{getInitial(liveAlert.call)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="bk-notify-eyebrow is-live">● LIVE NOW</span>
              <button
                type="button"
                aria-label="Dismiss live notification"
                onClick={() => onDismissLive?.(liveAlert.call.id)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#8a8a96' }}
              >
                <X size={14} />
              </button>
            </div>
            <div className="bk-notify-title">
              {getFirstName(liveAlert.call)} is waiting — your call has started
            </div>
            <div className="bk-notify-meta">
              {liveAlert.call.name} · {getCallModeLabel(liveAlert.call)} ·{' '}
              {liveAlert.call.durationMin} min
            </div>
            <div className="bk-notify-actions">
              <button
                type="button"
                className="bk-notify-sec"
                onClick={() => onDismissLive?.(liveAlert.call.id)}
              >
                Dismiss
              </button>
              <button
                type="button"
                className="bk-notify-pri is-live"
                onClick={() => onJoinNow?.(liveAlert.call)}
              >
                Join now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CallNotificationOverlay;