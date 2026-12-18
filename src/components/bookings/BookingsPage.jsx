import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Handshake,
  Mic,
  Radio,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Video,
} from 'lucide-react';
import { creatorsStorage } from '../../storage/creatorsStorage';
import AvailabilityPage from './AvailabilityPage';
import { checkBookingSlotConflict } from './availabilityRules';
import RequestDetailsDrawer from './RequestDetailsDrawer';
import DeclineRequestModal from './DeclineRequestModal';
import '../workspace/workspaceShell.css';
import './bookingsPage.css';

const cloneSnapshot = (obj) => {
  if (typeof structuredClone === 'function') return structuredClone(obj);
  return JSON.parse(JSON.stringify(obj));
};

const formatCountdown = (call) => {
  if (!call?.startAt) {
    return { kind: 'later', label: call?.statusText || 'in 2h 15m', minsLeft: 135 };
  }
  const diffMins = Math.round((new Date(call.startAt).getTime() - Date.now()) / 60000);
  if (diffMins <= 0) {
    const ago = Math.max(1, Math.abs(diffMins));
    return { kind: 'live', label: `Started ${ago} min ago`, minsLeft: diffMins };
  }
  if (diffMins < 60) {
    return { kind: 'soon', label: `Starts in ${diffMins} min`, minsLeft: diffMins };
  }
  const h = Math.floor(diffMins / 60);
  const m = diffMins % 60;
  return { kind: 'later', label: `in ${h}h ${m}m`, minsLeft: diffMins };
};

const BookingsDashboardView = ({
  user,
  onOpenAvailability,
  onBackToIntro,
  onNotify,
}) => {
  const [state, setState] = useState(() => creatorsStorage.getBookingsState());
  const [segment, setSegment] = useState('fans');
  const [showPastCalls, setShowPastCalls] = useState(false);
  const [showDeclined, setShowDeclined] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [declineTargetId, setDeclineTargetId] = useState(null);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const persist = (next) => {
    setState(next);
    creatorsStorage.saveBookingsState(next);
    window.dispatchEvent(new Event('creators:bookings-updated'));
  };

  const triggerToast = (message, canUndo = false) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, canUndo });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      setUndoSnapshot(null);
    }, 5000);
  };

  useEffect(() => () => toastTimerRef.current && clearTimeout(toastTimerRef.current), []);

  const availability = useMemo(() => creatorsStorage.getAvailability(), [state]);
  const unavailableRanges = useMemo(() => creatorsStorage.getUnavailableDays(), [state]);

  const activeUpcoming = useMemo(
    () =>
      [...(state.upcomingCalls || [])]
        .filter((c) => c.status !== 'cancelled' && c.stage !== 'cancelled')
        .sort((a, b) => new Date(a.startAt || 0) - new Date(b.startAt || 0)),
    [state.upcomingCalls]
  );

  const requestsForSegment = useMemo(
    () =>
      state.requests.filter(
        (r) =>
          (r.segment || 'fans') === segment &&
          r.status !== 'declined' &&
          r.status !== 'accepted'
      ),
    [state.requests, segment]
  );

  const declinedRequests = useMemo(
    () => state.requests.filter((r) => r.status === 'declined'),
    [state.requests]
  );

  const pendingResponseCount = useMemo(
    () => state.requests.filter((r) => r.status === 'pending' && !r.expired).length,
    [state.requests]
  );

  const nextCall = activeUpcoming[0] || null;
  const nextCountdown = nextCall ? formatCountdown(nextCall) : null;
  const nextIsLive =
    nextCall &&
    (nextCall.status === 'live' ||
      nextCall.stage === 'live' ||
      nextCountdown?.kind === 'live');
  const nextCanJoin =
    nextCall && (nextIsLive || (nextCountdown?.minsLeft ?? 999) <= 10);

  const getCompetingCount = (req) =>
    state.requests.filter(
      (other) =>
        other.id !== req.id &&
        other.slotKey &&
        other.slotKey === req.slotKey &&
        other.status === 'pending' &&
        !other.expired
    ).length;

  const getConflictInfo = (req) =>
    checkBookingSlotConflict(req, {
      availability,
      unavailableRanges,
      upcomingCalls: activeUpcoming,
    });

  const handleAccept = (req) => {
    const conflict = getConflictInfo(req);
    if (!conflict.ok) {
      triggerToast(conflict.reason, false);
      return;
    }

    const snapshot = cloneSnapshot(state);
    setUndoSnapshot(snapshot);
    const amount = req.amountInr ?? req.amount ?? 0;

    let autoRefundedSum = 0;
    const updatedRequests = state.requests.map((r) => {
      if (r.id === req.id) return { ...r, status: 'accepted' };
      if (
        r.slotKey &&
        r.slotKey === req.slotKey &&
        r.status === 'pending' &&
        !r.expired
      ) {
        const refundAmt = r.amountInr ?? r.amount ?? 0;
        autoRefundedSum += refundAmt;
        return {
          ...r,
          status: 'declined',
          declineMeta: {
            reason: 'Slot already booked',
            note: '',
            sendBookingLink: true,
            refundedAmount: refundAmt,
          },
        };
      }
      return r;
    });

    const newUpcoming = {
      id: `call-${req.id}`,
      segment: req.segment || 'fans',
      name: req.name,
      handle: req.handle,
      dayShort: 'THU',
      dayBadgeTop: 'THU',
      dayNumber: '8',
      dayBadgeNum: '8',
      mode: req.mode || (req.callType === 'audio' ? 'Voice' : 'Video'),
      callType:
        req.callType || (String(req.mode).toLowerCase() === 'voice' ? 'audio' : 'video'),
      timeRange: req.timeRange || '4:00 – 4:30 PM',
      timeLabel: req.timeRange || '4:00 – 4:30 PM',
      slotKey: req.slotKey || '',
      isoDate: req.isoDate || (req.slotKey ? req.slotKey.slice(0, 10) : ''),
      startAt: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      durationMin: req.durationMin,
      amountInr: amount,
      amount,
      statusText: '',
      isCurrentWeek: true,
      stage: 'scheduled',
      status: 'scheduled',
      guestWaiting: false,
      message: req.message,
    };

    const nextMetrics = {
      ...state.metrics,
      totalBookings: {
        ...state.metrics.totalBookings,
        total: state.metrics.totalBookings.total + 1,
      },
      earnedThisMonth: (state.metrics.earnedThisMonth || 0) + amount,
      refundedTotal: (state.metrics.refundedTotal || 0) + autoRefundedSum,
    };

    persist({
      ...state,
      metrics: nextMetrics,
      requests: updatedRequests,
      upcomingCalls: [...state.upcomingCalls, newUpcoming],
    });
    setSelectedRequestId(null);
    triggerToast(
      autoRefundedSum > 0
        ? `Accepted ${req.name} · Refunded ₹${autoRefundedSum.toLocaleString('en-IN')} on clash`
        : `Accepted ${req.name} · Slot locked`,
      true
    );
  };

  const handleConfirmDecline = ({ requestId, reason, note, sendBookingLink }) => {
    const target = state.requests.find((r) => r.id === requestId);
    if (!target) return;

    const snapshot = cloneSnapshot(state);
    setUndoSnapshot(snapshot);
    const amount = target.amountInr ?? target.amount ?? 0;

    const nextRequests = state.requests.map((r) =>
      r.id === requestId
        ? {
            ...r,
            status: 'declined',
            declineMeta: { reason, note, sendBookingLink, refundedAmount: amount },
          }
        : r
    );

    const nextMetrics = {
      ...state.metrics,
      refundedTotal: (state.metrics.refundedTotal || 0) + amount,
    };

    persist({ ...state, metrics: nextMetrics, requests: nextRequests });
    setDeclineTargetId(null);
    setSelectedRequestId(null);
    const firstName = target.name.split(' ')[0];
    triggerToast(
      `Request declined · ${firstName} is refunded ₹${amount.toLocaleString('en-IN')}`,
      true
    );
  };

  const handleUndo = () => {
    if (!undoSnapshot) return;
    persist(undoSnapshot);
    setUndoSnapshot(null);
    setToast(null);
  };

  const handleCancelAllThisWeek = () => {
    const targets = state.upcomingCalls.filter(
      (c) => c.isCurrentWeek !== false && c.status !== 'cancelled' && c.stage !== 'cancelled'
    );
    if (targets.length === 0) return;

    const snapshot = cloneSnapshot(state);
    setUndoSnapshot(snapshot);

    const refundedSum = targets.reduce(
      (sum, c) => sum + (c.amountInr ?? c.amount ?? 0),
      0
    );

    const nextCalls = state.upcomingCalls.map((c) =>
      c.isCurrentWeek !== false ? { ...c, status: 'cancelled', stage: 'cancelled' } : c
    );

    const nextMetrics = {
      ...state.metrics,
      earnedThisMonth: Math.max(0, (state.metrics.earnedThisMonth || 0) - refundedSum),
      refundedTotal: (state.metrics.refundedTotal || 0) + refundedSum,
    };

    persist({ ...state, metrics: nextMetrics, upcomingCalls: nextCalls });
    triggerToast(
      `Cancelled ${targets.length} calls · Refunded ₹${refundedSum.toLocaleString('en-IN')}`,
      true
    );
  };

  const handleSimulateLive = (callId) => {
    const nextCalls = state.upcomingCalls.map((c) =>
      c.id === callId
        ? {
            ...c,
            status: 'live',
            stage: 'live',
            guestWaiting: true,
            startAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
          }
        : c
    );
    persist({ ...state, upcomingCalls: nextCalls });
  };

  const selectedRequest = state.requests.find((r) => r.id === selectedRequestId) || null;
  const declineTarget = state.requests.find((r) => r.id === declineTargetId) || null;

  const fanPending = state.requests.filter(
    (r) => (r.segment || 'fans') === 'fans' && r.status === 'pending' && !r.expired
  ).length;
  const brandPending = state.requests.filter(
    (r) => r.segment === 'brands' && r.status === 'pending' && !r.expired
  ).length;

  const kpiItems = [
    { label: 'Total live streams', data: state.metrics.liveStreams, Icon: Radio },
    { label: 'Total video calls', data: state.metrics.videoCalls, Icon: Video },
    { label: 'Total audio calls', data: state.metrics.audioCalls, Icon: Mic },
    { label: 'Total bookings', data: state.metrics.totalBookings, Icon: Calendar },
  ];

  return (
    <div className="bk-page">
      <div className="bk-top">
        <div>
          <h1 className="bk-title">Bookings</h1>
          <p className="bk-sub">
            Manage 1:1 call requests from fans and brands, and your upcoming calls.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onBackToIntro && (
            <button type="button" className="bk-manage-btn" onClick={onBackToIntro}>
              Intro view
            </button>
          )}
          <button type="button" className="bk-manage-btn" onClick={onOpenAvailability}>
            <Calendar size={16} />
            <span>Manage availability &amp; Pricing</span>
          </button>
        </div>
      </div>

      <div className="bk-kpis">
        {kpiItems.map(({ label, data, Icon }) => {
          const isDown = data.deltaFromLastWeek < 0;
          return (
            <div className="bk-kpi-card" key={label}>
              <div className="bk-kpi-top">
                <span className="bk-kpi-icon">
                  <Icon size={14} strokeWidth={2} />
                </span>
                <div>
                  <div className="bk-kpi-label">{label}</div>
                  <div className="bk-kpi-val">{data.total.toLocaleString('en-IN')}</div>
                </div>
              </div>
              <div className={`bk-kpi-delta ${isDown ? 'is-down' : ''}`}>
                {isDown ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                <span>
                  {isDown ? '' : '+'}
                  {data.deltaFromLastWeek} from last week
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bk-divider" />

      <div className="bk-grid">
        <div>
          <div className="bk-seg-row">
            <div className="bk-pill-toggle" role="tablist" aria-label="Audience segment">
              <button
                type="button"
                role="tab"
                aria-selected={segment === 'brands'}
                className={`bk-pill-btn ${segment === 'brands' ? 'is-active' : ''}`}
                onClick={() => setSegment('brands')}
              >
                Brands
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={segment === 'fans'}
                className={`bk-pill-btn ${segment === 'fans' ? 'is-active' : ''}`}
                onClick={() => setSegment('fans')}
              >
                Fans
              </button>
            </div>

            <div style={{ display: 'flex', gap: 14 }}>
              <button
                type="button"
                className="bk-link-btn"
                onClick={() => setShowDeclined((d) => !d)}
              >
                <span>{showDeclined ? 'Hide declined' : `Declined (${declinedRequests.length})`}</span>
              </button>
              <button
                type="button"
                className="bk-link-btn"
                onClick={() => setShowPastCalls((p) => !p)}
              >
                <span>{showPastCalls ? 'Hide past calls' : 'Past calls'}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          <div className="bk-section-head">
            <div className="bk-section-left">
              <span className="bk-section-title">NEEDS YOUR RESPONSE</span>
              <span className="bk-count-badge">
                {requestsForSegment.filter((r) => !r.expired).length}
              </span>
            </div>
            <span style={{ fontSize: 12, color: '#8a8a96' }}>
              Unanswered requests expire after 48h, or 2h before the call
            </span>
          </div>

          <section className="bk-card">
            {requestsForSegment.length === 0 ? (
              <div style={{ fontSize: 13, color: '#6c6c77', padding: 20 }}>
                No pending {segment} requests right now.
              </div>
            ) : (
              requestsForSegment.map((req) => {
                const conflicts = getCompetingCount(req);
                const slotCheck = getConflictInfo(req);
                const amount = req.amountInr ?? req.amount ?? 0;
                const isVideo =
                  req.callType === 'video' || String(req.mode || '').toLowerCase() === 'video';
                const whenLabel =
                  req.whenLabel ||
                  `${req.dateLabel || ''} · ${req.timeRange || ''}`.replace(/^ · | · $/g, '');
                const initial = (req.name || '?')[0].toUpperCase();

                return (
                  <div className="bk-req-item" key={req.id}>
                    <div className="bk-req-top">
                      <div style={{ display: 'flex', gap: 10, minWidth: 0, flex: 1 }}>
                        <span className="bk-avatar-sm">{initial}</span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <span className="bk-req-name">{req.name}</span>
                            <span className="bk-mode-chip">
                              {isVideo ? <Video size={12} /> : <Mic size={12} />}
                              {isVideo ? 'Video' : 'Voice'} · {req.durationMin} min
                            </span>
                          </div>
                          <div className="bk-req-sub">
                            {req.handle} · {req.badgeLabel || req.historyLabel}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                        <strong style={{ fontSize: 15, color: '#18171d' }}>
                          ₹{amount.toLocaleString('en-IN')}
                        </strong>
                        {req.expired ? (
                          <span className="bk-badge-expired">Expired</span>
                        ) : (
                          <span className="bk-badge-warn">
                            <Clock size={11} />
                            {req.respondInLabel || `Respond in ${req.respondInHours}h`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bk-req-when">
                      <Calendar size={14} color="#5f5f69" />
                      <span>{whenLabel}</span>
                    </div>

                    {!req.expired && !slotCheck.ok && (
                      <div className="bk-req-conflict">
                        <Clock size={12} />
                        <span>{slotCheck.reason}</span>
                      </div>
                    )}

                    {conflicts > 0 && !req.expired && (
                      <div className="bk-req-conflict">
                        <Clock size={12} />
                        <span>
                          {conflicts} other request for this time · the first one you accept gets the slot
                        </span>
                      </div>
                    )}

                    <div className="bk-req-actions">
                      <button
                        type="button"
                        className="bk-link-btn"
                        onClick={() => setSelectedRequestId(req.id)}
                      >
                        <span>View details</span>
                        <ChevronRight size={13} />
                      </button>

                      {!req.expired && (
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="bk-btn-sm-outline"
                            onClick={() => setDeclineTargetId(req.id)}
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            className="bk-btn-sm-dark"
                            disabled={!slotCheck.ok}
                            title={!slotCheck.ok ? slotCheck.reason : 'Accept request'}
                            onClick={() => handleAccept(req)}
                          >
                            Accept
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {showDeclined && (
            <section className="bk-card" style={{ marginTop: 14 }}>
              <div style={{ padding: '12px 20px', borderBottom: '1px solid #e2e0e6' }}>
                <span className="bk-section-title">DECLINED &amp; REFUNDED</span>
              </div>
              {declinedRequests.length === 0 ? (
                <div style={{ fontSize: 13, color: '#6c6c77', padding: 18 }}>
                  No declined requests yet.
                </div>
              ) : (
                declinedRequests.map((d) => (
                  <div className="bk-up-row" key={d.id}>
                    <div>
                      <strong style={{ fontSize: 13.5, color: '#18171d' }}>{d.name}</strong>
                      <div style={{ fontSize: 12, color: '#5f5f69' }}>
                        {d.whenLabel || d.timeRange} · {d.declineMeta?.reason || 'Declined'}
                      </div>
                    </div>
                    <span className="bk-badge-expired">
                      Refunded · ₹{(d.declineMeta?.refundedAmount ?? d.amountInr ?? 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </section>
          )}

          <div className="bk-section-head" style={{ marginTop: 22 }}>
            <div className="bk-section-left">
              <span className="bk-section-title">UPCOMING</span>
              <span className="bk-count-badge">{activeUpcoming.length}</span>
            </div>
          </div>

          <section className="bk-card">
            {activeUpcoming.length === 0 ? (
              <div style={{ fontSize: 13, color: '#6c6c77', padding: 20 }}>
                No upcoming calls this week.
              </div>
            ) : (
              activeUpcoming.map((call, idx) => {
                const cd = formatCountdown(call);
                const isLive = call.status === 'live' || call.stage === 'live' || cd.kind === 'live';
                const dayTop = call.dayBadgeTop || call.dayShort || 'DAY';
                const dayNum = call.dayBadgeNum || call.dayNumber || '';
                const timeLabel = call.timeLabel || call.timeRange || '';
                const isVideo =
                  call.callType === 'video' || String(call.mode || '').toLowerCase() === 'video';
                const amount = call.amountInr ?? call.amount ?? 0;

                return (
                  <div className="bk-up-row" key={call.id}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                      <div className={`bk-date-box ${idx === 0 ? 'is-active' : ''}`}>
                        <span className="bk-date-top">{dayTop}</span>
                        <span className="bk-date-num">{dayNum}</span>
                      </div>
                      <span className="bk-avatar-sm">{(call.name || '?')[0].toUpperCase()}</span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#18171d' }}>
                          {call.name}
                        </div>
                        <div style={{ fontSize: 13, color: '#5f5f69', display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          {isVideo ? <Video size={13} /> : <Mic size={13} />}
                          <span>
                            {timeLabel} · {isVideo ? 'Video' : 'Voice'} · {call.durationMin} min · ₹{amount.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      {isLive ? (
                        <>
                          <span className="bk-live-pill">
                            <span className="bk-live-dot" />
                            <span>Live</span>
                          </span>
                          <button
                            type="button"
                            className="bk-join-live"
                            onClick={() => {
                              triggerToast(`Joined live room with ${call.name}`);
                              onNotify?.(`Joined live room with ${call.name}`);
                            }}
                          >
                            <Video size={14} />
                            <span>Join now</span>
                          </button>
                        </>
                      ) : (
                        <>
                          {idx === 0 && cd.label && (
                            <span className="bk-soon-text">
                              <Clock size={13} color="#5f5f69" />
                              <span>
                                {cd.label.startsWith('Starts in') ? cd.label : `Starts ${cd.label}`}
                              </span>
                            </span>
                          )}
                          {idx > 0 && (
                            <button
                              type="button"
                              className="bk-btn-sm-outline"
                              onClick={() => triggerToast(`Viewing details for ${call.name}`)}
                            >
                              Details
                            </button>
                          )}
                        </>
                      )}
                      <button
                        type="button"
                        className="bk-more-btn"
                        aria-label={`More actions for ${call.name}`}
                        onClick={() =>
                          idx === 0 && !isLive
                            ? handleSimulateLive(call.id)
                            : triggerToast(`Options for ${call.name}`)
                        }
                      >
                        ⋯
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>

          {showPastCalls && (
            <section className="bk-card" style={{ marginTop: 14 }}>
              <div style={{ padding: '12px 20px', borderBottom: '1px solid #e2e0e6' }}>
                <span className="bk-section-title">PAST CALLS</span>
              </div>
              {state.pastCalls.map((p) => (
                <div className="bk-up-row" key={p.id}>
                  <div>
                    <strong style={{ fontSize: 13.5, color: '#18171d' }}>{p.name}</strong>
                    <div style={{ fontSize: 12, color: '#5f5f69' }}>
                      {p.whenLabel} · {p.callType} · {p.durationMin} min
                    </div>
                  </div>
                  <span className="bk-badge-expired">
                    {p.outcome} · ₹{p.amount.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </section>
          )}

          {activeUpcoming.some((c) => c.isCurrentWeek !== false) && (
            <div className="bk-cancel-all-wrap">
              <button
                type="button"
                className="bk-cancel-all-btn"
                onClick={handleCancelAllThisWeek}
              >
                Cancel all upcoming calls
              </button>
            </div>
          )}
        </div>

        <aside className="bk-rail">
          {nextCall && (
            <div className="bk-next-card">
              <div className="bk-next-head">
                <span className="bk-next-chip">
                  {nextIsLive ? 'Live now' : 'Next call'}
                </span>
                <span className="bk-next-time">
                  {nextCountdown?.label || nextCall.statusText}
                </span>
              </div>

              <div className="bk-next-who">
                <span className="bk-next-avatar">
                  {(nextCall.name || 'K')[0].toUpperCase()}
                </span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{nextCall.name}</div>
                  <div style={{ fontSize: 12, color: '#c8c7d0', marginTop: 2 }}>
                    Today · {(nextCall.timeLabel || nextCall.timeRange || '').split('–')[0].trim()} ·{' '}
                    {nextCall.callType === 'video' || String(nextCall.mode).toLowerCase() === 'video'
                      ? 'Video'
                      : 'Voice'}{' '}
                    · {nextCall.durationMin} min
                  </div>
                </div>
              </div>

              <button
                type="button"
                className={`bk-next-btn ${nextIsLive ? 'is-live' : ''}`}
                onClick={() =>
                  nextIsLive
                    ? triggerToast(`Joined live room with ${nextCall.name}`)
                    : handleSimulateLive(nextCall.id)
                }
              >
                {nextIsLive
                  ? 'Join now'
                  : nextCanJoin
                  ? 'Open lobby'
                  : 'Opens at 3:50 PM'}
              </button>

              <div className="bk-next-hint">
                {nextIsLive
                  ? `${nextCall.name.split(' ')[0]} is waiting for you.`
                  : 'You can join 10 minutes before the call.'}
              </div>
            </div>
          )}

          <div className="bk-ai-banner">
            <Sparkles size={16} color="#18171d" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: 13, fontWeight: 500, color: '#18171d', lineHeight: 1.35, flex: 1 }}>
              Your AI agent spoke with {state.aiAgentSummary.brandCount} brands —{' '}
              {state.aiAgentSummary.brands.join(' and ')}
            </div>
            <button
              type="button"
              className="bk-link-btn"
              style={{ flexShrink: 0 }}
              onClick={() => setSegment('brands')}
            >
              <span>View all</span>
              <ChevronRight size={13} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="bk-mini-stat">
              <div style={{ fontSize: 11.5, color: '#6c6c77' }}>Needs your response</div>
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#18171d' }}>
                {String(pendingResponseCount).padStart(2, '0')}
              </div>
              <div style={{ fontSize: 11.5, color: '#6c6c77', marginTop: 2 }}>
                {fanPending} from fans · {brandPending} from brands
              </div>
            </div>

            <div className="bk-mini-stat">
              <div style={{ fontSize: 11.5, color: '#6c6c77' }}>Upcoming this week</div>
              <div style={{ fontSize: 20, fontWeight: 600, marginTop: 4, color: '#18171d' }}>
                {String(activeUpcoming.filter((c) => c.isCurrentWeek !== false).length).padStart(2, '0')}
              </div>
              <div style={{ fontSize: 11.5, color: '#6c6c77', marginTop: 2 }}>
                {nextCall
                  ? `Next: Today, ${(nextCall.timeLabel || nextCall.timeRange || '').split('–')[0].trim()}`
                  : 'None left'}
              </div>
            </div>
          </div>

          <div className="bk-mini-stat">
            <div style={{ fontSize: 11.5, color: '#6c6c77' }}>
              Earned from calls · {state.metrics.monthLabel}
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4, color: '#18171d' }}>
              ₹{(state.metrics.earnedThisMonth || 0).toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 12, color: '#2e9260', marginTop: 2 }}>
              {state.metrics.earnedDeltaVsLastMonth >= 0 ? '+' : ''}
              {state.metrics.earnedDeltaVsLastMonth}% vs {state.metrics.prevMonthLabel}
              {(state.metrics.refundedTotal || 0) > 0 && (
                <span style={{ color: '#6c6c77', marginLeft: 8 }}>
                  · Refunded ₹{state.metrics.refundedTotal.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        </aside>
      </div>

      <RequestDetailsDrawer
        request={selectedRequest}
        competingCount={selectedRequest ? getCompetingCount(selectedRequest) : 0}
        onClose={() => setSelectedRequestId(null)}
        onAccept={handleAccept}
        onDecline={(req) => {
          setSelectedRequestId(null);
          setDeclineTargetId(req.id);
        }}
      />

      <DeclineRequestModal
        request={declineTarget}
        onClose={() => setDeclineTargetId(null)}
        onConfirmDecline={handleConfirmDecline}
      />

      {toast && (
        <div className="bk-toast-wrap" role="status" aria-live="polite">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Check size={16} />
            <span>{toast.message}</span>
          </span>
          {toast.canUndo && undoSnapshot && (
            <button type="button" className="bk-toast-undo" onClick={handleUndo}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const BookingsPage = ({ user, onOpenCustomize, onNotify }) => {
  const requests = creatorsStorage.getCallRequests();
  const upcoming = creatorsStorage.getUpcomingCalls();

  const hasConfiguredBookings = Boolean(
    user?.websiteCustomized &&
      window.localStorage.getItem('creators_app_availability_v1')
  );

  const [setupStarted, setSetupStarted] = useState(false);
  const [view, setView] = useState(() =>
    hasConfiguredBookings ? 'dashboard' : 'intro'
  );
  const [settingsTab, setSettingsTab] = useState('availability');
  const [previewState, setPreviewState] = useState('pending');

  const handleOpenAvailability = () => {
    setSetupStarted(true);
    setSettingsTab('availability');
    setView('availability');
    onNotify?.('Opened Availability — set your weekly hours, rules, and booking link.');
  };

  if (view === 'availability') {
    return (
      <AvailabilityPage
        user={user}
        initialTab={settingsTab}
        onBack={() => setView('dashboard')}
        onSwitchToPricing={() => setSettingsTab('pricing')}
        onOpenCustomize={onOpenCustomize}
        onNotify={onNotify}
      />
    );
  }

  if (view === 'dashboard') {
    return (
      <BookingsDashboardView
        user={user}
        onOpenAvailability={handleOpenAvailability}
        onBackToIntro={() => setView('intro')}
        onNotify={onNotify}
      />
    );
  }

  return (
    <div className="bk-page">
      <div className="bk-header">
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>
      </div>

      <section className="bk-hero" aria-label="Bookings overview">
        <div>
          <div className="bk-hero-kicker">BOOKINGS · 1:1 CALLS</div>
          <h2>Get paid for your time, and let brands come to you</h2>
          <p>
            Fans book paid video or voice calls with you. Brands book calls to talk
            collabs. You set the hours and prices — and approve every request.
          </p>
          <button
            type="button"
            className="bk-hero-cta"
            onClick={handleOpenAvailability}
          >
            <span>Set up bookings</span>
            <ArrowUpRight size={15} />
          </button>
          <div className="bk-hero-note">
            Takes about 3 minutes. Nothing goes live until you share your link.
          </div>
        </div>

        <div className="bk-visual" aria-label="Incoming call request preview">
          <span className="bk-radar-ring is-outer" aria-hidden="true" />
          <span className="bk-radar-ring is-mid" aria-hidden="true" />
          <span className="bk-radar-ring is-inner" aria-hidden="true" />

          <div className="bk-preview-card">
            <div className="bk-preview-top">
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="bk-preview-avatar">P</span>
                <div>
                  <div className="bk-preview-name">Priya Sharma</div>
                  <div className="bk-preview-meta">Video · 30 min · Thu 4:00 PM</div>
                </div>
              </div>
              <span className="bk-preview-price">₹1,500</span>
            </div>

            <div className="bk-preview-actions">
              <button
                type="button"
                className="bk-preview-decline"
                onClick={() => {
                  setPreviewState('declined');
                  onNotify?.('Preview: request declined (sample only).');
                }}
              >
                {previewState === 'declined' ? 'Declined' : 'Decline'}
              </button>
              <button
                type="button"
                className="bk-preview-accept"
                onClick={() => {
                  setPreviewState('accepted');
                  onNotify?.('Preview: request accepted (sample only).');
                }}
              >
                {previewState === 'accepted' ? 'Accepted' : 'Accept'}
              </button>
            </div>
          </div>

          <div className="bk-preview-tag">
            <Handshake size={12} />
            <span>Nike wants a collab call</span>
          </div>
        </div>
      </section>

      <section className="bk-steps-card" aria-label="Get started steps">
        <div className="bk-steps-head">
          <span className="bk-steps-kicker">
            GET STARTED · 2 STEPS + 2 OPTIONAL
          </span>
          <span className="bk-steps-progress">
            <span className="bk-progress-bars" aria-hidden="true">
              <span className={setupStarted ? 'is-done' : ''} />
              <span />
            </span>
            <span>{setupStarted ? '1 of 2 done' : '0 of 2 done'}</span>
          </span>
        </div>

        <div className="bk-steps-grid">
          <div className="bk-step-box">
            <span className="bk-step-num">1</span>
            <div className="bk-step-title">Set your hours &amp; prices</div>
            <p className="bk-step-copy">
              Pick when people can book you and what each call costs — all on one page.
            </p>
            <button
              type="button"
              className="bk-step-btn"
              onClick={handleOpenAvailability}
            >
              <Calendar size={13} />
              <span>Set hours &amp; prices</span>
            </button>
          </div>

          <div className="bk-step-box">
            <span className="bk-step-num">2</span>
            <div className="bk-step-title">
              <span>Let AI take brand calls</span>
              <span className="bk-step-optional">Optional</span>
            </div>
            <p className="bk-step-copy">
              Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.
            </p>
          </div>
        </div>

        {setupStarted && (
          <div
            style={{
              margin: '0 28px 24px',
              padding: '10px 14px',
              borderRadius: 10,
              background: '#f5f6f9',
              fontSize: 12,
              color: '#353241',
            }}
          >
            Seeded demo state ready: <strong>{requests.length}</strong> pending requests and{' '}
            <strong>{upcoming.length}</strong> upcoming calls in storage.
          </div>
        )}
      </section>
    </div>
  );
};

export default BookingsPage;