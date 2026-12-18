const STORAGE_KEYS = {
  users: 'creators_app_users_v1',
  sessionUserId: 'creators_app_session_user_v1',
  availability: 'creators_app_availability_v1',
  unavailableDays: 'creators_app_unavailable_days_v1',
  callRequests: 'creators_app_call_requests_v1',
  upcomingCalls: 'creators_app_upcoming_calls_v1',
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
    name: 'Priya Sharma',
    handle: '@priya.wellness',
    mode: 'Video',
    durationMin: 30,
    amountInr: 1500,
    dateLabel: 'Thu, Oct 8',
    timeRange: '4:00 – 4:30 PM',
    respondInLabel: 'Respond in 22h',
    badgeLabel: 'First-time booking',
    fanSinceLabel: 'Fan since Aug 2026',
    competingRequestsNote: '1 other request for this time · the first one you accept gets the slot',
    message:
      'Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.',
    status: 'pending',
  },
  {
    id: 'req-rohan',
    name: 'Rohan Mehta',
    handle: '@rohan.lifts',
    mode: 'Voice',
    durationMin: 15,
    amountInr: 800,
    dateLabel: 'Fri, Oct 9',
    timeRange: '11:00 – 11:15 AM',
    respondInLabel: 'Respond in 40h',
    badgeLabel: 'Booked 2 calls before',
    message: 'Quick fitness Q&A, following up on your last reel.',
    status: 'pending',
  },
];

const SEED_UPCOMING = [
  {
    id: 'up-kabir',
    name: 'Kabir Singh',
    dayShort: 'TODAY',
    dayNumber: '5',
    mode: 'Video',
    timeRange: '4:00 – 4:30 PM',
    durationMin: 30,
    amountInr: 1500,
    statusText: 'Starts in 2h 15m',
    stage: 'scheduled',
  },
  {
    id: 'up-ananya',
    name: 'Ananya Rao',
    dayShort: 'WED',
    dayNumber: '7',
    mode: 'Voice',
    timeRange: '6:00 – 6:15 PM',
    durationMin: 15,
    amountInr: 800,
    statusText: '',
    stage: 'scheduled',
  },
  {
    id: 'up-meera',
    name: 'Meera Iyer',
    dayShort: 'SAT',
    dayNumber: '10',
    mode: 'Video',
    timeRange: '12:00 – 12:30 PM',
    durationMin: 30,
    amountInr: 1500,
    statusText: '',
    stage: 'scheduled',
  },
];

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
};