import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import './addUnavailableModal.css';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const parseIsoLocal = (iso) => {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const toIsoLocal = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysIso = (iso, deltaDays) => {
  const dt = parseIsoLocal(iso);
  if (!dt) return iso;
  dt.setDate(dt.getDate() + deltaDays);
  return toIsoLocal(dt);
};

const diffDaysInclusive = (startIso, endIso) => {
  const a = parseIsoLocal(startIso);
  const b = parseIsoLocal(endIso);
  if (!a || !b) return 0;
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((utcB - utcA) / (1000 * 60 * 60 * 24)) + 1;
};

const formatShortDate = (iso) => {
  const dt = parseIsoLocal(iso);
  if (!dt) return iso;
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const formatMonthDay = (iso) => {
  const dt = parseIsoLocal(iso);
  if (!dt) return iso;
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const normalizeRange = (startDate, endDate) => {
  const a = parseIsoLocal(startDate);
  const b = parseIsoLocal(endDate);
  if (!a || !b) return null;
  return a <= b
    ? { start: toIsoLocal(a), end: toIsoLocal(b) }
    : { start: toIsoLocal(b), end: toIsoLocal(a) };
};

const getCallIsoDate = (call) =>
  call?.isoDate ||
  call?.date ||
  (call?.slotKey && String(call.slotKey).includes('T')
    ? String(call.slotKey).split('T')[0]
    : call?.startAt
      ? toIsoLocal(new Date(call.startAt))
      : '');

const findFirstAvailableRange = (existingRanges, year, month) => {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const blocked = new Set();

  (existingRanges || []).forEach((r) => {
    const norm = normalizeRange(r.startDate, r.endDate);
    if (!norm) return;
    let cur = norm.start;
    while (cur <= norm.end) {
      blocked.add(cur);
      cur = addDaysIso(cur, 1);
    }
  });

  let fallbackSingle = { start: '', end: '' };
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = toIsoLocal(new Date(year, month, d));
    if (blocked.has(iso)) continue;
    if (!fallbackSingle.start) fallbackSingle = { start: iso, end: iso };

    const candidateEnd = toIsoLocal(new Date(year, month, Math.min(d + 2, daysInMonth)));
    let overlaps = false;
    let cur = iso;
    while (cur <= candidateEnd) {
      if (blocked.has(cur)) {
        overlaps = true;
        break;
      }
      cur = addDaysIso(cur, 1);
    }
    if (!overlaps) return { start: iso, end: candidateEnd };
  }
  return fallbackSingle;
};

const AddUnavailableModal = ({
  open,
  existingRanges = [],
  upcomingCalls = [],
  onClose,
  onAddRange,
}) => {
  const now = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
  }));
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    const initial = findFirstAvailableRange(existingRanges, viewMonth.year, viewMonth.month);
    setRangeStart(initial.start);
    setRangeEnd(initial.end);
    setNote('');
    setErrorMsg('');
  }, [open, existingRanges, viewMonth.year, viewMonth.month]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const blockedMap = useMemo(() => {
    const map = new Map();
    (existingRanges || []).forEach((r) => {
      const norm = normalizeRange(r.startDate, r.endDate);
      if (!norm) return;
      let cur = norm.start;
      while (cur <= norm.end) {
        map.set(cur, r.note || 'Unavailable');
        cur = addDaysIso(cur, 1);
      }
    });
    return map;
  }, [existingRanges]);

  const calendarCells = useMemo(() => {
    const { year, month } = viewMonth;
    const firstOfMonth = new Date(year, month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i -= 1) {
      cells.push({
        iso: toIsoLocal(new Date(year, month - 1, prevMonthDays - i)),
        day: prevMonthDays - i,
        outside: true,
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({ iso: toIsoLocal(new Date(year, month, d)), day: d, outside: false });
    }
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= remaining; d += 1) {
      cells.push({ iso: toIsoLocal(new Date(year, month + 1, d)), day: d, outside: true });
    }
    return cells;
  }, [viewMonth]);

  const { startIso, endIso } = useMemo(() => {
    if (!rangeStart && !rangeEnd) return { startIso: '', endIso: '' };
    if (!rangeEnd) return { startIso: rangeStart, endIso: rangeStart };
    if (!rangeStart) return { startIso: rangeEnd, endIso: rangeEnd };
    return rangeStart <= rangeEnd
      ? { startIso: rangeStart, endIso: rangeEnd }
      : { startIso: rangeEnd, endIso: rangeStart };
  }, [rangeStart, rangeEnd]);

  const overlappingExisting = useMemo(() => {
    if (!startIso || !endIso) return [];
    return (existingRanges || []).filter((r) => {
      const norm = normalizeRange(r.startDate, r.endDate);
      if (!norm) return false;
      return startIso <= norm.end && endIso >= norm.start;
    });
  }, [existingRanges, startIso, endIso]);

  const affectedCalls = useMemo(() => {
    if (!startIso || !endIso) return [];
    return (upcomingCalls || [])
      .filter((c) => c.status !== 'cancelled' && c.stage !== 'cancelled')
      .filter((c) => {
        const callIso = getCallIsoDate(c);
        return callIso && callIso >= startIso && callIso <= endIso;
      })
      .map((c) => ({
        id: c.id,
        name: c.name,
        meta:
          c.meta ||
          `${c.timeLabel || c.timeRange || ''} · ${c.durationMin || 30} min`.replace(/^ · /, ''),
      }));
  }, [startIso, endIso, upcomingCalls]);

  if (!open) return null;

  const dayCount = startIso && endIso ? diffDaysInclusive(startIso, endIso) : 0;
  const monthLabel = new Date(viewMonth.year, viewMonth.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const rangeCrossesBlocked = (aIso, bIso) => {
    const s = aIso <= bIso ? aIso : bIso;
    const e = aIso <= bIso ? bIso : aIso;
    let cur = s;
    while (cur <= e) {
      if (blockedMap.has(cur)) return true;
      cur = addDaysIso(cur, 1);
    }
    return false;
  };

  const handleDayClick = (iso) => {
    if (blockedMap.has(iso)) {
      setErrorMsg(`${formatMonthDay(iso)} is already unavailable (${blockedMap.get(iso)}).`);
      return;
    }
    setErrorMsg('');
    if (!rangeStart || !rangeEnd || rangeStart !== rangeEnd) {
      setRangeStart(iso);
      setRangeEnd(iso);
      return;
    }
    if (rangeCrossesBlocked(rangeStart, iso)) {
      setRangeStart(iso);
      setRangeEnd(iso);
      setErrorMsg('Selection cannot span across already-unavailable days.');
      return;
    }
    if (iso < rangeStart) {
      setRangeEnd(rangeStart);
      setRangeStart(iso);
    } else {
      setRangeEnd(iso);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startIso || !endIso) {
      setErrorMsg('Select at least one available day.');
      return;
    }
    if (overlappingExisting.length > 0) {
      const first = overlappingExisting[0];
      setErrorMsg(
        `Overlaps with existing time off: ${formatMonthDay(first.startDate)}–${formatMonthDay(first.endDate)} (${first.note || 'Unavailable'}).`
      );
      return;
    }
    onAddRange?.({
      id: `unavail-${Date.now()}`,
      startDate: startIso,
      endDate: endIso,
      note: note.trim() || 'Unavailable',
    });
    onClose?.();
  };

  return (
    <div
      className="av-modal-scrim"
      role="dialog"
      aria-modal="true"
      aria-labelledby="av-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <form className="av-modal" onSubmit={handleSubmit}>
        <div className="av-modal-header">
          <div>
            <h2 id="av-modal-title" className="av-modal-title">Add unavailable days</h2>
            <p className="av-modal-subtitle">
              Pick the days you’re not available. No one can book you on these days.
            </p>
          </div>
          <button type="button" className="av-modal-close" aria-label="Close modal" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div className="av-cal-card">
          <div className="av-cal-nav">
            <button
              type="button"
              className="av-cal-arrow"
              aria-label="Previous month"
              onClick={() =>
                setViewMonth((prev) =>
                  prev.month === 0
                    ? { year: prev.year - 1, month: 11 }
                    : { year: prev.year, month: prev.month - 1 }
                )
              }
            >
              <ChevronLeft size={14} />
            </button>
            <span className="av-cal-month">{monthLabel}</span>
            <button
              type="button"
              className="av-cal-arrow"
              aria-label="Next month"
              onClick={() =>
                setViewMonth((prev) =>
                  prev.month === 11
                    ? { year: prev.year + 1, month: 0 }
                    : { year: prev.year, month: prev.month + 1 }
                )
              }
            >
              <ChevronRight size={14} />
            </button>
          </div>

          <div className="av-cal-weekdays">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="av-cal-weekday">{wd}</span>
            ))}
          </div>

          <div className="av-cal-grid">
            {calendarCells.map((cell) => {
              const blockedReason = blockedMap.get(cell.iso);
              const isStart = Boolean(startIso && cell.iso === startIso);
              const isEnd = Boolean(endIso && cell.iso === endIso);
              const inRange = Boolean(startIso && endIso && cell.iso > startIso && cell.iso < endIso);

              return (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={Boolean(blockedReason)}
                  title={blockedReason ? `Already off (${blockedReason})` : cell.iso}
                  className={[
                    'av-cal-day',
                    cell.outside ? 'is-outside' : '',
                    blockedReason ? 'is-blocked' : '',
                    inRange ? 'is-in-range' : '',
                    isStart ? 'is-range-start' : '',
                    isEnd ? 'is-range-end' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleDayClick(cell.iso)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          {(existingRanges || []).length > 0 && (
            <div className="av-cal-hint">
              {(existingRanges || [])
                .map(
                  (r) =>
                    `${formatMonthDay(r.startDate)}–${formatMonthDay(r.endDate)} is already unavailable (${r.note || 'Unavailable'})`
                )
                .join(' · ')}
            </div>
          )}
        </div>

        <div className="av-modal-summary">
          <CalendarIcon size={14} color="#353241" />
          <span>
            {startIso && endIso
              ? `${formatShortDate(startIso)} – ${formatShortDate(endIso)} · ${dayCount} ${
                  dayCount === 1 ? 'day' : 'days'
                } unavailable`
              : 'No available days selected'}
          </span>
        </div>

        {errorMsg && (
          <div className="av-affected-box" role="alert">
            <div className="av-affected-head">
              <AlertTriangle size={14} />
              <span>{errorMsg}</span>
            </div>
          </div>
        )}

        <div className="av-modal-field">
          <label htmlFor="av-note-input" className="av-modal-label">Note for yourself (optional)</label>
          <input
            id="av-note-input"
            type="text"
            className="av-modal-input"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. Travel / shoot"
          />
        </div>

        {affectedCalls.length > 0 && (
          <div className="av-affected-box" role="status">
            <div className="av-affected-head">
              <AlertTriangle size={14} />
              <span>{affectedCalls.length} booked calls fall on these days</span>
            </div>
            {affectedCalls.map((call) => (
              <div key={call.id} className="av-affected-row">
                <strong>{call.name}</strong>
                <span>{call.meta}</span>
              </div>
            ))}
            <p className="av-affected-foot">
              These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your
              booking link to pick another time.
            </p>
          </div>
        )}

        <div className="av-modal-footer">
          <button type="button" className="av-modal-cancel" onClick={onClose}>Cancel</button>
          <button
            type="submit"
            className="av-modal-submit"
            disabled={!startIso || !endIso || overlappingExisting.length > 0}
          >
            Add unavailable days
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddUnavailableModal;