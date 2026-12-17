/**
 * Client-side persistence layer backed by browser localStorage.
 * Supports:
 * - Auth & Profile flow (Figma: 3a Sign In/Sign Up, 3b Existing Account Password,
 *   3b-recovery-1/2 Reset Password, 3c New Account Password, 3e OTP Verification,
 *   3f Complete your profile, 3g Here's your website)
 * - Bookings & Availability flow (Figma: C0 (alt) Bookings First-time intro,
 *   C1 Calls Landing, C5 Availability & pricing, C23 View details side panel,
 *   C25 Add hours inline edit, C26/C26b Copy hours popover, C27 Add unavailable days modal,
 *   C32 After Decline, C36 Decline Fan modal, C40/C40b/C41/C42 Save & Unsaved modals,
 *   C48 Join window, C49 Upcoming more menu, C50 Call has started, C51/C51b Call notifications)
 */

const STORAGE_KEYS = {
  users: 'creators_app_users_v1',
  sessionUserId: 'creators_app_session_user_v1',
  availability: 'creators_app_availability_v1',
  unavailableDays: 'creators_app_unavailable_days_v1',
  callRequests: 'creators_app_call_requests_v1',
  upcomingCalls: 'creators_app_upcoming_calls_v1',
};

/**
 * Normalizes email addresses so lookups and uniqueness checks are case-insensitive.
 * Used in Figma: 3a (Email entry), 3b (Existing account), 3c (New account).
 */
export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/**
 * Normalizes creator handles so `creators.app/<username>` checks stay consistent.
 * Used in Figma: 3f — Profile Completion (Username validation & live URL preview).
 */
export function normalizeUsername(username) {
  return String(username || '').trim().toLowerCase().replace(/^@+/, '');
}

/**
 * Normalizes phone numbers by keeping `+` and digits only.
 * Used in Figma: 3a — Sign In or Sign Up via Phone, 3e — OTP Verification.
 */
export function normalizePhone(phone) {
  return String(phone || '').replace(/[^\d+]/g, '').trim();
}

// Initial seeded creator account for testing returning-user login (3b) and profile/website states (3f, 3g).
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
    themeColor: 'purple',
    themeFont: 'Geist',
  },
];

// Default weekly schedule matching Figma: C5 — Calls: Availability & pricing · Availability tab.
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

// Default unavailable date range matching Figma: C5 & C27 — Add unavailable days (Oct 15–18 Travelling).
const SEED_UNAVAILABLE = [
  {
    id: 'unavail-1',
    startDate: '2026-10-15',
    endDate: '2026-10-18',
    note: 'Travelling',
  },
];

// Pending call requests matching Figma: C1 — Calls: Landing, C23 — View details, C36 — Decline, C32 — After Decline.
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

// Upcoming calls matching Figma: C1, C48 (Join window), C49 (More menu), C50 (Call has started), C51/C51b (Alerts).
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

/**
 * Safely reads a JSON value from localStorage and seeds it on first access.
 */
function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallback));
      return structuredClone(fallback);
    }
    return JSON.parse(raw);
  } catch {
    return structuredClone(fallback);
  }
}

/**
 * Safely writes a JSON value to localStorage without throwing on restricted storage.
 */
function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage write errors in private/restricted browser modes
  }
}

export const creatorsStorage = {
  // Returns all stored creator accounts.
  getUsers() {
    return readJson(STORAGE_KEYS.users, SEED_USERS);
  },

  // Finds a creator account by normalized email (Figma: 3a, 3b, 3c, 3b-recovery-1/2).
  findUserByEmail(email) {
    const normalized = normalizeEmail(email);
    return this.getUsers().find((u) => normalizeEmail(u.email) === normalized);
  },

  // Finds a creator account by normalized phone number (Figma: 3a phone flow, 3e OTP).
  findUserByPhone(phone) {
    const normalized = normalizePhone(phone);
    return this.getUsers().find((u) => normalizePhone(u.phone) === normalized);
  },

  // Checks whether a username is already used by another creator (Figma: 3f Error - Username Taken).
  isUsernameTaken(username, excludeUserId) {
    const normalized = normalizeUsername(username);
    if (!normalized) return false;
    return this.getUsers().some(
      (u) => normalizeUsername(u.username) === normalized && u.id !== excludeUserId
    );
  },

  // Creates a new creator account with profileCompleted set to false (Figma: 3c -> 3f).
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
      themeColor: 'purple',
      themeFont: 'Geist',
    };
    writeJson(STORAGE_KEYS.users, [...users, newUser]);
    this.setSessionUserId(newUser.id);
    return newUser;
  },

  // Updates fields on an existing creator record (Figma: 3f Profile Completion, 3g Website Customize).
  updateUser(userId, patch) {
    const users = this.getUsers();
    let updated;
    const next = users.map((u) => {
      if (u.id !== userId) return u;
      updated = {
        ...u,
        ...patch,
        email: patch.email ? normalizeEmail(patch.email) : u.email,
        username: patch.username ? normalizeUsername(patch.username) : u.username,
      };
      return updated;
    });
    writeJson(STORAGE_KEYS.users, next);
    return updated;
  },

  // Reads the currently signed-in creator ID.
  getSessionUserId() {
    return window.localStorage.getItem(STORAGE_KEYS.sessionUserId);
  },

  // Sets or clears the active creator session.
  setSessionUserId(userId) {
    if (userId) {
      window.localStorage.setItem(STORAGE_KEYS.sessionUserId, userId);
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.sessionUserId);
    }
  },

  // Reads & saves weekly availability slots (Figma: C5, C25, C26, C26b, C40-C42).
  getAvailability() {
    return readJson(STORAGE_KEYS.availability, SEED_AVAILABILITY);
  },

  saveAvailability(days) {
    writeJson(STORAGE_KEYS.availability, days);
  },

  // Reads & saves unavailable date ranges (Figma: C5, C27 Add unavailable days).
  getUnavailableDays() {
    return readJson(STORAGE_KEYS.unavailableDays, SEED_UNAVAILABLE);
  },

  saveUnavailableDays(ranges) {
    writeJson(STORAGE_KEYS.unavailableDays, ranges);
  },

  // Reads & saves incoming call requests (Figma: C1, C23, C36, C32).
  getCallRequests() {
    return readJson(STORAGE_KEYS.callRequests, SEED_REQUESTS);
  },

  saveCallRequests(items) {
    writeJson(STORAGE_KEYS.callRequests, items);
  },

  // Reads & saves upcoming calls (Figma: C1, C48, C49, C50, C51/C51b).
  getUpcomingCalls() {
    return readJson(STORAGE_KEYS.upcomingCalls, SEED_UPCOMING);
  },

  saveUpcomingCalls(items) {
    writeJson(STORAGE_KEYS.upcomingCalls, items);
  },
};