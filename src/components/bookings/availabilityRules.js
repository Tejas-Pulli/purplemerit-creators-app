export const parseTimeToMinutes = (label) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(String(label || '').trim());
  if (!match) return 0;
  let hours = Number(match[1]) % 12;
  const minutes = Number(match[2]);
  if (match[3].toUpperCase() === 'PM') hours += 12;
  return hours * 60 + minutes;
};

export const getIsoDate = (item) =>
  item?.isoDate ||
  item?.date ||
  (item?.slotKey && String(item.slotKey).includes('T')
    ? String(item.slotKey).split('T')[0]
    : '');

const deriveWeekdayFromIso = (isoDate) => {
  const [y, m, d] = String(isoDate || '').split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', {
    weekday: 'long',
    timeZone: 'UTC',
  });
};

export const getRequestWindowMinutes = (item) => {
  if (item?.startLabel && item?.endLabel) {
    const start = parseTimeToMinutes(item.startLabel);
    const end = parseTimeToMinutes(item.endLabel);
    if (end > start) return { start, end };
  }
  const timeStr = String(item?.timeRange || item?.timeLabel || '');
  const parts = timeStr.split(/[–-]/).map((s) => s.trim());
  if (parts.length === 2) {
    const start = parseTimeToMinutes(parts[0]);
    const end = parseTimeToMinutes(parts[1]);
    if (end > start) return { start, end };
  }
  if (item?.slotKey && item.slotKey.includes('T')) {
    const hm = item.slotKey.split('T')[1] || '';
    const [h, m] = hm.split(':').map(Number);
    if (!Number.isNaN(h) && !Number.isNaN(m)) {
      const start = h * 60 + m;
      const dur = Number(item.durationMin) || 30;
      return { start, end: start + dur };
    }
  }
  return null;
};

export const checkBookingSlotConflict = (
  request,
  { availability = [], unavailableRanges = [], upcomingCalls = [] }
) => {
  if (!request) return { ok: false, reason: 'Missing request' };

  const isoDate = getIsoDate(request);
  if (isoDate) {
    const blocked = (unavailableRanges || []).find(
      (r) => isoDate >= r.startDate && isoDate <= r.endDate
    );
    if (blocked) {
      return {
        ok: false,
        reason: `Unavailable on ${isoDate} (${blocked.note || 'Blocked dates'})`,
      };
    }
  }

  const derivedDay = isoDate ? deriveWeekdayFromIso(isoDate) : '';
  const dayName = request.dayName || derivedDay;
  const reqWindow = getRequestWindowMinutes(request);

  if (dayName) {
    const dayObj = (availability || []).find(
      (d) => d.day.toLowerCase() === String(dayName).toLowerCase()
    );
    if (!dayObj || !dayObj.enabled || !(dayObj.slots || []).length) {
      return { ok: false, reason: `${dayName} is marked unavailable in your hours` };
    }
    if (reqWindow) {
      const fitsSlot = dayObj.slots.some((slot) => {
        const sStart = parseTimeToMinutes(slot.start);
        const sEnd = parseTimeToMinutes(slot.end);
        return reqWindow.start >= sStart && reqWindow.end <= sEnd;
      });
      if (!fitsSlot) {
        return {
          ok: false,
          reason: `${request.timeRange || 'Requested time'} is outside ${dayName}’s hours`,
        };
      }
    }
  }

  const activeCalls = (upcomingCalls || []).filter(
    (c) => c.status !== 'cancelled' && c.stage !== 'cancelled'
  );

  for (const call of activeCalls) {
    const callDate = getIsoDate(call);
    const callWindow = getRequestWindowMinutes(call);
    if (request.slotKey && call.slotKey && request.slotKey === call.slotKey) {
      if (!isoDate || !callDate || isoDate === callDate) {
        return {
          ok: false,
          reason: `Slot clash: ${request.timeRange || request.slotKey} is already booked with ${call.name}`,
        };
      }
    }
    if (isoDate && callDate && isoDate === callDate && reqWindow && callWindow) {
      const overlaps = reqWindow.start < callWindow.end && callWindow.start < reqWindow.end;
      if (overlaps) {
        return {
          ok: false,
          reason: `Slot clash: overlaps with ${call.name} (${call.timeRange || call.timeLabel})`,
        };
      }
    }
  }

  return { ok: true, reason: '' };
};