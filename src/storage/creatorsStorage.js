const STORAGE_KEYS = {
  users: 'creators_app_users_v1',
  sessionUserId: 'creators_app_session_user_v1',
  availability: 'creators_app_availability_v1',
  unavailableDays: 'creators_app_unavailable_days_v1',
  callRequests: 'creators_app_call_requests_v1',
  upcomingCalls: 'creators_app_upcoming_calls_v1',
  bookingsMeta: 'creators_app_bookings_meta_v1',
};

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase().replace(/^@+/, '');
}

export function normalizePhone(phone) {
  return String(phone || '').replace(/[^\d+]/g, '').trim();
}

const SEED_USERS = [
  {
    id: 'usr-aanya',
    email: 'aanya@example.com',
    phone: '+919876543210',
    password: 'Password@123',
    firstName: 'Aanya',
    lastName: 'Kapoor',
    username: 'aanya',
    avatarUrl: '',
    profileCompleted: true,
    websiteCustomized: true,
    themeColor: 'purple',
    themeFont: 'Geist',
  },
];

const SEED_AVAILABILITY = [
  {
    day: 'Monday',
    enabled: true,
    slots: [
      { id: 'mon-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'mon-2', start: '3:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Tuesday',
    enabled: true,
    slots: [
      { id: 'tue-1', start: '10:00 AM', end: '1:00 PM' },
      { id: 'tue-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Wednesday',
    enabled: true,
    slots: [{ id: 'wed-1', start: '10:00 AM', end: '6:00 PM' }],
  },
  {
    day: 'Thursday',
    enabled: true,
    slots: [
      { id: 'thu-1', start: '11:00 AM', end: '1:00 PM' },
      { id: 'thu-2', start: '2:00 PM', end: '6:00 PM' },
    ],
  },
  {
    day: 'Friday',
    enabled: true,
    slots: [{ id: 'fri-1', start: '10:00 AM', end: '4:00 PM' }],
  },
  {
    day: 'Saturday',
    enabled: true,
    slots: [{ id: 'sat-1', start: '11:00 AM', end: '2:00 PM' }],
  },
  {
    day: 'Sunday',
    enabled: false,
    slots: [],
  },
];

const SEED_UNAVAILABLE = [
  {
    id: 'unavail-1',
    startDate: '2026-10-15',
    endDate: '2026-10-18',
    note: 'Travelling',
  },
];

const SEED_REQUESTS = [
  {
    id: 'req-priya',
    segment: 'fans',
    name: 'Priya Sharma',
    handle: '@priya.wellness',
    mode: 'Video',
    callType: 'video',
    durationMin: 30,
    amountInr: 1500,
    amount: 1500,
    slotKey: '2026-10-08T16:00',
    isoDate: '2026-10-08',
    dayName: 'Thursday',
    startLabel: '4:00 PM',
    endLabel: '4:30 PM',
    dateLabel: 'Thu, Oct 8',
    timeRange: '4:00 – 4:30 PM',
    whenLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    respondInLabel: 'Respond in 22h',
    respondInHours: 22,
    badgeLabel: 'First-time booking',
    historyLabel: 'First-time booking',
    fanSinceLabel: 'Fan since Aug 2026',
    memberSince: 'Fan since Aug 2026',
    competingRequestsNote: '1 other request for this time · the first one you accept gets the slot',
    message:
      'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    expired: false,
    status: 'pending',
    declineMeta: null,
  },
  {
    id: 'req-vikram',
    segment: 'fans',
    name: 'Vikram Nair',
    handle: '@vikram.fit',
    mode: 'Video',
    callType: 'video',
    durationMin: 30,
    amountInr: 1500,
    amount: 1500,
    slotKey: '2026-10-08T16:00',
    isoDate: '2026-10-08',
    dayName: 'Thursday',
    startLabel: '4:00 PM',
    endLabel: '4:30 PM',
    dateLabel: 'Thu, Oct 8',
    timeRange: '4:00 – 4:30 PM',
    whenLabel: 'Thu, Oct 8 · 4:00 – 4:30 PM IST',
    respondInLabel: 'Respond in 19h',
    respondInHours: 19,
    badgeLabel: 'Booked 1 call before',
    historyLabel: 'Booked 1 call before',
    fanSinceLabel: 'Fan since Jun 2026',
    memberSince: 'Fan since Jun 2026',
    competingRequestsNote: '1 other request for this time · the first one you accept gets the slot',
    message: 'Wanted to ask about your recovery split during shoot weeks.',
    expired: false,
    status: 'pending',
    declineMeta: null,
  },
  {
    id: 'req-rohan',
    segment: 'fans',
    name: 'Rohan Mehta',
    handle: '@rohan.lifts',
    mode: 'Voice',
    callType: 'audio',
    durationMin: 15,
    amountInr: 800,
    amount: 800,
    slotKey: '2026-10-09T11:00',
    isoDate: '2026-10-09',
    dayName: 'Friday',
    startLabel: '11:00 AM',
    endLabel: '11:15 AM',
    dateLabel: 'Fri, Oct 9',
    timeRange: '11:00 – 11:15 AM',
    whenLabel: 'Fri, Oct 9 · 11:00 – 11:15 AM IST',
    respondInLabel: 'Respond in 40h',
    respondInHours: 40,
    badgeLabel: 'Booked 2 calls before',
    historyLabel: 'Booked 2 calls before',
    fanSinceLabel: 'Fan since Jan 2026',
    memberSince: 'Fan since Jan 2026',
    message: 'Quick fitness Q&A, following up on your last reel.',
    expired: false,
    status: 'pending',
    declineMeta: null,
  },
  {
    id: 'req-zomato',
    segment: 'brands',
    name: 'Zomato Creator Ops',
    handle: '@zomato.partners',
    mode: 'Video',
    callType: 'video',
    durationMin: 30,
    amountInr: 4500,
    amount: 4500,
    slotKey: '2026-10-12T15:00',
    isoDate: '2026-10-12',
    dayName: 'Monday',
    startLabel: '3:00 PM',
    endLabel: '3:30 PM',
    dateLabel: 'Mon, Oct 12',
    timeRange: '3:00 – 3:30 PM',
    whenLabel: 'Mon, Oct 12 · 3:00 – 3:30 PM IST',
    respondInLabel: 'Respond in 14h',
    respondInHours: 14,
    badgeLabel: '2 past campaigns',
    historyLabel: '2 past campaigns',
    fanSinceLabel: 'Brand since May 2026',
    memberSince: 'Brand since May 2026',
    message: 'Briefing for our festive late-night delivery reel series.',
    expired: false,
    status: 'pending',
    declineMeta: null,
  },
  {
    id: 'req-neha-expired',
    segment: 'fans',
    name: 'Neha Kulkarni',
    handle: '@neha.creates',
    mode: 'Voice',
    callType: 'audio',
    durationMin: 15,
    amountInr: 800,
    amount: 800,
    slotKey: '2026-10-04T12:00',
    isoDate: '2026-10-04',
    dayName: 'Sunday',
    startLabel: '12:00 PM',
    endLabel: '12:15 PM',
    dateLabel: 'Sun, Oct 4',
    timeRange: '12:00 – 12:15 PM',
    whenLabel: 'Sun, Oct 4 · 12:00 – 12:15 PM IST',
    respondInLabel: 'Expired',
    respondInHours: 0,
    badgeLabel: 'First-time booking',
    historyLabel: 'First-time booking',
    fanSinceLabel: 'Fan since Apr 2026',
    memberSince: 'Fan since Apr 2026',
    message: 'Hope we can reschedule next month.',
    expired: true,
    status: 'expired',
    declineMeta: null,
  },
];

const nowPlusMinutes = (mins) => new Date(Date.now() + mins * 60 * 1000).toISOString();

const SEED_UPCOMING = [
  {
    id: 'up-kabir',
    segment: 'fans',
    name: 'Kabir Singh',
    handle: '@kabir.studio',
    dayShort: 'TODAY',
    dayBadgeTop: 'TODAY',
    dayNumber: '5',
    dayBadgeNum: '5',
    mode: 'Video',
    callType: 'video',
    timeRange: '4:00 – 4:30 PM',
    timeLabel: '4:00 – 4:30 PM',
    slotKey: '2026-10-05T16:00',
    startAt: nowPlusMinutes(8),
    durationMin: 30,
    amountInr: 1500,
    amount: 1500,
    statusText: 'Starts in 2h 15m',
    isCurrentWeek: true,
    stage: 'scheduled',
    status: 'scheduled',
    guestWaiting: false,
    message: 'Reviewing hook variations for my YouTube Shorts.',
  },
  {
    id: 'up-ananya',
    segment: 'fans',
    name: 'Ananya Rao',
    handle: '@ananya.journal',
    dayShort: 'WED',
    dayBadgeTop: 'WED',
    dayNumber: '7',
    dayBadgeNum: '7',
    mode: 'Voice',
    callType: 'audio',
    timeRange: '6:00 – 6:15 PM',
    timeLabel: '6:00 – 6:15 PM',
    slotKey: '2026-10-07T18:00',
    startAt: nowPlusMinutes(135),
    durationMin: 15,
    amountInr: 800,
    amount: 800,
    statusText: '',
    isCurrentWeek: true,
    stage: 'scheduled',
    status: 'scheduled',
    guestWaiting: false,
    message: 'Quick brand pitch feedback.',
  },
  {
    id: 'up-meera',
    segment: 'brands',
    name: 'Meera Iyer',
    handle: '@meera.editorial',
    dayShort: 'SAT',
    dayBadgeTop: 'SAT',
    dayNumber: '10',
    dayBadgeNum: '10',
    mode: 'Video',
    callType: 'video',
    timeRange: '12:00 – 12:30 PM',
    timeLabel: '12:00 – 12:30 PM',
    slotKey: '2026-10-10T12:00',
    startAt: nowPlusMinutes(1440),
    durationMin: 30,
    amountInr: 1500,
    amount: 1500,
    statusText: '',
    isCurrentWeek: true,
    stage: 'scheduled',
    status: 'scheduled',
    guestWaiting: false,
    message: 'Q4 partnership alignment.',
  },
];

const SEED_BOOKINGS_META = {
  metrics: {
    liveStreams: { total: 1000, deltaFromLastWeek: 12 },
    videoCalls: { total: 1000, deltaFromLastWeek: 12 },
    audioCalls: { total: 1000, deltaFromLastWeek: 12 },
    totalBookings: { total: 1000, deltaFromLastWeek: 12 },
    earnedThisMonth: 24300,
    earnedDeltaVsLastMonth: 18,
    monthLabel: 'Oct',
    prevMonthLabel: 'September',
  },
  aiAgentSummary: {
    brandCount: 2,
    brands: ['Zomato', 'Lenskart'],
  },
  pastCalls: [
    {
      id: 'past-1',
      name: 'Siddharth Verma',
      callType: 'video',
      durationMin: 30,
      whenLabel: 'Tue, Sep 29 · 4:00 PM',
      amount: 1500,
      outcome: 'Completed',
    },
    {
      id: 'past-2',
      name: 'Tara Deshmukh',
      callType: 'audio',
      durationMin: 15,
      whenLabel: 'Fri, Sep 25 · 11:00 AM',
      amount: 800,
      outcome: 'Completed',
    },
  ],
};

function cloneFallback(fallback) {
  if (typeof structuredClone === 'function') {
    return structuredClone(fallback);
  }
  return JSON.parse(JSON.stringify(fallback));
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return cloneFallback(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return cloneFallback(fallback);
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota/private-mode errors
  }
}

export const creatorsStorage = {
  getUsers() {
    return readJson(STORAGE_KEYS.users, SEED_USERS);
  },

  findUserByEmail(email) {
    const normalized = normalizeEmail(email);
    return this.getUsers().find((u) => normalizeEmail(u.email) === normalized) || null;
  },

  findUserByPhone(phone) {
    const normalized = normalizePhone(phone);
    return this.getUsers().find((u) => normalizePhone(u.phone) === normalized) || null;
  },

  isUsernameTaken(username, excludeUserId) {
    const normalized = normalizeUsername(username);
    if (!normalized) return false;
    return this.getUsers().some(
      (u) => normalizeUsername(u.username) === normalized && u.id !== excludeUserId
    );
  },

  createAccount({ email, phone, password }) {
    const users = this.getUsers();
    const newUser = {
      id: `usr-${Date.now()}`,
      email: email ? normalizeEmail(email) : '',
      phone: phone ? normalizePhone(phone) : '',
      password: password || '',
      firstName: '',
      lastName: '',
      username: '',
      avatarUrl: '',
      profileCompleted: false,
      websiteCustomized: false,
      themeColor: 'purple',
      themeFont: 'Geist',
    };
    writeJson(STORAGE_KEYS.users, [...users, newUser]);
    this.setSessionUserId(newUser.id);
    return newUser;
  },

  updateUser(userId, patch = {}) {
    const users = this.getUsers();
    let updatedUser = null;
    const nextUsers = users.map((u) => {
      if (u.id !== userId) return u;
      updatedUser = {
        ...u,
        ...patch,
        email: patch.email !== undefined ? normalizeEmail(patch.email) : u.email,
        phone: patch.phone !== undefined ? normalizePhone(patch.phone) : u.phone,
        username: patch.username !== undefined ? normalizeUsername(patch.username) : u.username,
      };
      return updatedUser;
    });
    writeJson(STORAGE_KEYS.users, nextUsers);
    return updatedUser;
  },

  getSessionUserId() {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.sessionUserId);
    } catch {
      return null;
    }
  },

  setSessionUserId(userId) {
    try {
      if (userId) {
        window.localStorage.setItem(STORAGE_KEYS.sessionUserId, userId);
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
      }
    } catch {
      // Ignore storage errors
    }
  },

  clearSession() {
    this.setSessionUserId(null);
  },

  getSessionUser() {
    const sessionId = this.getSessionUserId();
    if (!sessionId) return null;
    return this.getUsers().find((u) => u.id === sessionId) || null;
  },

  getAvailability() {
    return readJson(STORAGE_KEYS.availability, SEED_AVAILABILITY);
  },

  saveAvailability(days) {
    writeJson(STORAGE_KEYS.availability, days);
  },

  getUnavailableDays() {
    return readJson(STORAGE_KEYS.unavailableDays, SEED_UNAVAILABLE);
  },

  saveUnavailableDays(ranges) {
    writeJson(STORAGE_KEYS.unavailableDays, ranges);
  },

  getCallRequests() {
    return readJson(STORAGE_KEYS.callRequests, SEED_REQUESTS);
  },

  saveCallRequests(items) {
    writeJson(STORAGE_KEYS.callRequests, items);
  },

  getUpcomingCalls() {
    return readJson(STORAGE_KEYS.upcomingCalls, SEED_UPCOMING);
  },

  saveUpcomingCalls(items) {
    writeJson(STORAGE_KEYS.upcomingCalls, items);
  },

  getBookingsMeta() {
    return readJson(STORAGE_KEYS.bookingsMeta, SEED_BOOKINGS_META);
  },

  saveBookingsMeta(meta) {
    writeJson(STORAGE_KEYS.bookingsMeta, meta);
  },

  getBookingsState() {
    const meta = this.getBookingsMeta();
    return {
      ...cloneFallback(SEED_BOOKINGS_META),
      ...meta,
      requests: this.getCallRequests(),
      upcomingCalls: this.getUpcomingCalls(),
    };
  },

  saveBookingsState(nextState) {
    if (Array.isArray(nextState.requests)) {
      this.saveCallRequests(nextState.requests);
    }
    if (Array.isArray(nextState.upcomingCalls)) {
      this.saveUpcomingCalls(nextState.upcomingCalls);
    }
    this.saveBookingsMeta({
      metrics: {
        ...SEED_BOOKINGS_META.metrics,
        ...(nextState.metrics || {}),
        refundedTotal: Number(nextState.metrics?.refundedTotal ?? 0),
      },
      aiAgentSummary: nextState.aiAgentSummary ?? SEED_BOOKINGS_META.aiAgentSummary,
      pastCalls: nextState.pastCalls ?? SEED_BOOKINGS_META.pastCalls,
    });
  },

  resetBookingsState() {
    this.saveCallRequests(cloneFallback(SEED_REQUESTS));
    this.saveUpcomingCalls(cloneFallback(SEED_UPCOMING));
    this.saveBookingsMeta(cloneFallback(SEED_BOOKINGS_META));
    return this.getBookingsState();
  },
};