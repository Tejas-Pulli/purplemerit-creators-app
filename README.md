# Creators.app (`purplemerit-creators-app`)

> **Creator Storefront, Onboarding, Website Customizer & 1:1 Bookings Workspace**  
> A client-side React + Vite demo implementing the end-to-end **Creators.app** flow with `localStorage` persistence, strict session gating, normalized lookups, inline error states, circular avatar cropping, conflict-checked call requests, and persisted availability rules.

---

## Quick Navigation

- [What This App Does](#what-this-app-does)
- [Session & Entry Flow Contract](#session--entry-flow-contract)
- [Demo Accounts & Test Credentials](#demo-accounts--test-credentials)
- [Interactive Flow & QA Checklist](#interactive-flow--qa-checklist)
- [Validation & Error States Matrix](#validation--error-states-matrix)
- [Known Contract Checks & Remaining Items](#known-contract-checks--remaining-items)
- [Phase-by-Phase Build Roadmap](#phase-by-phase-build-roadmap)
- [Local Storage & Reset Guide](#local-storage--reset-guide)
- [Local Commands](#local-commands)

---

## What This App Does

Creators.app lets creators launch and manage their public presence and 1:1 call operations from one workspace:

- **Auth & Account Branching (`3a` – `3e`):** Email/mobile toggle, existing account login, password recovery with cooldown/resend state, new account creation, 6-digit OTP verification, `Escape`-to-close dismissal, backdrop scrim, and social sign-in confirmation guards.
- **Profile Completion & Cropper (`3f`):** `90 × 90` avatar picker with `+` badge, zoomable circular cropper (`74%` cutout), `Replace Photo`, live `creators.app/<username>` preview, uniqueness checks, and clickable username suggestions.
- **Website Preview & Customizer (`3g`):** Post-onboarding storefront preview with live **Color** (`Purple`, `Charcoal`, `Orange`, `Red`), **Font** (`Geist`, `Figtree`, `DM Sans`, `Urbanist`), feed filters, **Complete Building the Website**, and **Skip to Dashboard**.
- **Bookings & Request Triage (`C0` – `C36`):** Pending request queue, slide-over `RequestDetailsDrawer` with `Escape` dismissal and double-submit protection, slot-conflict checks, derived call scheduling on accept, neutral/non-gendered `DeclineRequestModal` with state reset, bulk cancel + undo, and live/upcoming lobby modals.
- **Availability & Rules Editor (`C5` – `C51b`):** Weekly hours with inline slot drafts, overlap/range validation with error toasts, copy-hours popover, dynamic month badges on unavailable ranges, calendar range picker (`AddUnavailableModal`) synced to real booking dates, persisted booking rules (`creators_app_availability_rules_v1`), unsaved-changes guards (`UnsavedChangesModal`), and auth-gated `CallNotificationOverlay`.

---

## Session & Entry Flow Contract

To prevent an unauthenticated visitor from seeing an active profile, call-notification popups, or direct bookings on first load:

1. **Public Entry First (`/`):** `LandingPage` renders logged-out by default until a real authenticated session (`user?.id`) exists.
2. **Auth Before Protected Views:** Clicking **Sign In**, **Join as a Creator**, or **Get Started** opens `AuthModal` (email or mobile OTP).
3. **Onboarding & Customization Gates:** Signed-in users without `profileCompleted` route to profile completion (`3f`); users without `websiteCustomized` route to customization (`3g`).
4. **Notification & Bookings Gate:** `BookingsPage` and `CallNotificationOverlay` return `null` without an authenticated `user?.id`, and `CallNotificationOverlay` is only mounted for signed-in sessions (never on `/`, `/auth`, or `/onboarding`).
5. **Storage Layer Requirement:** `creatorsStorage` must **not** auto-seed an active `sessionUserId` on initial load; `clearSession()` must remove it on **Sign Out**.

---

## Demo Accounts & Test Credentials

Seeded automatically on first load (no backend required; verify session key is not pre-attached on fresh visits):

| Account Type | Identifier | Password / OTP | Profile Status | Expected Destination |
| :--- | :--- | :--- | :--- | :--- |
| **Returning Creator (Email)** | `aanya@example.com` | `Password@123` | `profileCompleted: true` | `/workspace` after login (skips `3f` & `3g`) |
| **Returning Creator (Phone)** | `+919876543210` | OTP: `123456` | `profileCompleted: true` | `/workspace` after OTP |
| **New Creator (Email)** | Any unused email (e.g. `demo.creator@example.com`) | Strong password (e.g. `Creator@123`) | `profileCompleted: false` | `3f` Profile Modal → `3g` Preview → `/workspace` |
| **New Creator (Phone)** | Any unused 10+ digit number (e.g. `+919811122233`) | OTP: `123456` | `profileCompleted: false` | `3f` Profile Modal → `3g` Preview → `/workspace` |
| **Social Demo (Google)** | **Sign in with Google** → **Confirm** | `creator.google@example.com` | Depends on prior state | Confirms before mutating session |
| **Social Demo (Apple)** | **Sign in with Apple** → **Confirm** | `creator.apple@example.com` | Depends on prior state | Confirms before mutating session |

---

## Interactive Flow & QA Checklist

### Auth, Routing & Session Guards
- [ ] **Fresh Incognito Load:** Open `/` in an incognito window; confirm no call popup appears, no direct `/bookings` access occurs, and `localStorage` has no active session before sign-in.
- [ ] **Landing → Modal (`3a`):** Click **Sign In** or **Join as a Creator**, verify backdrop scrim is visible, `Escape` closes the modal, and email mode shows Google/Apple buttons.
- [ ] **Phone Mode Toggle (`3a` → `3e`):** Switch to **Use Mobile Number**, confirm Google/Apple buttons hide, enter `+919876543210`, verify `123456`, and test the resend cooldown timer.
- [ ] **Accidental Social Click Guard:** Click **Sign in with Google** or **Sign in with Apple**, confirm the confirmation step appears first, and verify **Cancel** leaves storage untouched.
- [ ] **Existing Email Login & Recovery (`3b`):** Test wrong password error first, walk through **Forgot password?** / resend, then sign in with `Password@123`.
- [ ] **Sign Out Reset:** Sign out from the sidebar account menu and confirm `CallNotificationOverlay` disappears and returning to `/` shows logged-out CTAs.

### Profile, Customizer & Sidebar
- [ ] **New Email Account (`3c` → `3f`):** Create a new account and verify `3f` opens without a dismiss `×`.
- [ ] **Avatar Crop & Save (`3f`):** Upload PNG/JPG, zoom in, click **Save Photo**, confirm only the cropped circle persists, then test **Replace Photo**.
- [ ] **Username Uniqueness (`3f`):** Enter `aanya` to trigger the taken error and select a suggested handle.
- [ ] **Website Preview (`3g`) & Reload Persistence:** Switch **Color** and **Font**, toggle feed tabs, complete setup, and reload `/workspace` without bouncing back to `3f`/`3g`.
- [ ] **Sidebar Counts & Handle:** Confirm `creators.app/<username>` matches across preview, sidebar, and availability, and verify badges reflect live counts rather than hardcoded numbers.

### Bookings, Availability & Overlays
- [ ] **Request Drawer & Double-Submit Guard:** Open a request in `RequestDetailsDrawer`, test `Escape` dismissal, verify pluralization when `competingCount > 1`, and verify actions lock while submitting.
- [ ] **Accept & Conflict Checks:** Accept a valid request and confirm its date, weekday, slot, and `startAt` derive from the request without duplicates; verify conflicting slots show an error toast (not a green checkmark).
- [ ] **Decline Modal Reset & Copy:** Decline two requests in a row; confirm `reason`, `note`, and `sendBookingLink` reset between requests and refund copy is neutral (`their`).
- [ ] **Bulk Cancel & Undo:** Cancel upcoming calls this week, confirm **Undo** restores both calls and `refundedTotal`.
- [ ] **Availability, Rules & Unavailable Dates:** Edit weekly hours (including invalid/overlapping ranges), add/remove unavailable dates, verify month badges match the actual range month, save, reload, and confirm rules persist.
- [ ] **Unsaved Guards & Z-Index Stack:** Trigger `UnsavedChangesModal` on back/tab navigation, test `Escape` to stay, and verify modals, drawers, notifications, and toasts do not collide at the bottom center.

---

## Validation & Error States Matrix

All inline error rows use the shared warning vector icon (`var(--Icon-Primary, #353241)`) paired with `#9C2226` validation text (and error toasts use `#B42318` styling):

| Screen / Surface | Trigger | Expected Feedback |
| :--- | :--- | :--- |
| **`3a` Email** | Malformed email (e.g. `aanya.kapoor`) | Red border + `"Please enter a valid email address."` |
| **`3b` Password** | Wrong or empty password | Red border + `"Incorrect password. Try again or reset it."` |
| **`3c` Password** | `< 8` chars or missing letter/number/symbol | Red border + `"Password must be 8+ characters and include a letter, a number, and a symbol."` |
| **`3e` OTP** | Any 6-digit code other than `123456` | Red borders on OTP boxes + `"That code didn't match. Try again."` |
| **`3f` Avatar** | Submit without uploading a photo | `"A profile photo is required"` |
| **`3f` File** | Non-PNG/JPG or `> 5MB` file | Red avatar ring + `"This file is too large. Please use a PNG or JPG under 5MB."` |
| **`3f` Upload** | Read/decode failure | `376 × 376` **Upload failed** card with **Cancel** & **Try Again** |
| **`3f` Username** | Existing handle (e.g. `aanya`) | Red border + `"This username is already taken."` + clickable `Try:` chips |
| **Availability Slots** | End time `<=` start time or overlapping slot | Error toast (`variant: 'error'`) + no invalid slot saved |
| **Booking Accept** | Slot clashes with hours, blocked range, or call | Error toast with conflict reason + slot not locked |

---

## Known Contract Checks & Remaining Items

Before calling a release 100% bug-free, verify these integration points across files that were not all rewritten together in this thread:

- **Batch 1 Files:** Re-verify the 9 checklist findings in `App.jsx`, `WebsitePreviewStep.jsx`, and `ProfileModal.jsx` against your repo.
- **Storage API & Metrics Shape:** Confirm `creatorsStorage.getBookingsState()` and `creatorsStorage.updateBookingsState()` exist and align `earnedThisMonth` / `refundedTotal` with either top-level state fields or `state.metrics.*`.
- **Parent Prop Signatures:** Align `AvailabilityPage` callbacks (`onBackToBookings`, `onOpenBookingPreview`, `onRegisterLeaveGuard`) with `App.jsx` / `BookingsPage`.
- **Demo Auth Hardening:** Replace client-side demo OTP (`123456`) and static Google/Apple demo accounts before any real production deployment.

---

## Phase-by-Phase Build Roadmap

- [x] **Phase 1:** Project setup, design tokens, and normalized `localStorage` repository layer (`creatorsStorage.js`).
- [x] **Phase 2:** Landing & authentication flow (`3a`, `3b`, recovery, `3c`, `3e`, scrim, `Escape`, and social confirmation guard).
- [x] **Phase 3:** Profile completion (`3f`), circular photo cropper, inline error states, and website customizer (`3g`).
- [x] **Phase 4:** Bookings hub, KPIs, request drawer (`C23`), conflict checks, and decline/refund flow (`C36`, `C32`).
- [x] **Phase 5:** Availability editor (`C5`, `C25`–`C27`), persisted rules, unsaved-change guards (`C40`–`C42`), live call alerts (`C48`–`C51b`), and final `App.jsx` / `creatorsStorage.js` contract audit.

---

## Local Storage & Reset Guide

To reset seeded users, sessions, onboarding flags, availability, and rules back to defaults:

1. Open DevTools → **Application** → **Local Storage**.
2. Remove `creators_app_*` keys (including `creators_app_availability_rules_v1`) or run `localStorage.clear()` in the console.
3. Refresh the page.

---

## Local Commands

```bash
npm install
npm run dev
npm run build