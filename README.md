# Creators.app (`purplemerit-creators-app`)

> **Creator Storefront, Onboarding, Website Customizer & 1:1 Bookings Workspace**  
> A client-side React + Vite demo implementing the end-to-end **Creators.app** flow using `localStorage` persistence, normalized lookups, inline Figma error states, and circular avatar cropping.

---

## Quick Navigation

- [What This App Does](#what-this-app-does)
- [Demo Accounts & Test Credentials](#demo-accounts--test-credentials)
- [Interactive Flow & QA Checklist](#interactive-flow--qa-checklist)
- [Validation & Error States Matrix](#validation--error-states-matrix)
- [Phase-by-Phase Build Roadmap](#phase-by-phase-build-roadmap)
- [Local Storage & Reset Guide](#local-storage--reset-guide)
- [Local Commands](#local-commands)

---

## What This App Does

Creators.app lets creators launch and manage their public presence from one place:

- **Auth & Account Branching (`3a` – `3e`):** Email/mobile toggle, existing account login, password recovery, new account creation, and 6-digit OTP verification (plus a confirmation guard for Google/Apple demo sign-in).
- **Profile Completion & Cropper (`3f`):** `90 × 90` avatar picker with `+` badge, zoomable circular cropper (`74%` cutout), `Replace Photo`, live `creators.app/<username>` preview, uniqueness checks, and clickable username suggestions.
- **Website Preview & Customizer (`3g`):** One-time post-onboarding storefront preview with live **Color** (`Purple`, `Charcoal`, `Orange`, `Red`), **Font** (`Geist`, `Figtree`, `DM Sans`, `Urbanist`), feed filters, **Complete Building the Website**, and **Skip to Dashboard**.
- **Bookings & Availability (`C0` – `C51b`):** Incoming call requests, side-panel details, decline/refund flow, weekly hours, unavailable date ranges, and live call alerts (planned/in-progress across Phases 4–5).

---

## Demo Accounts & Test Credentials

Seeded automatically on first load (no backend required):

| Account Type | Identifier | Password / OTP | Profile Status | Expected Destination |
| :--- | :--- | :--- | :--- | :--- |
| **Returning Creator (Email)** | `aanya@example.com` | `Password@123` | `profileCompleted: true` | `/workspace` (skips `3f` & `3g`) |
| **Returning Creator (Phone)** | `+919876543210` | OTP: `123456` | `profileCompleted: true` | `/workspace` |
| **New Creator (Email)** | Any unused email (e.g. `demo.creator@example.com`) | Any strong password (e.g. `Creator@123`) | `profileCompleted: false` | `3f` Profile Modal → `3g` Preview → `/workspace` |
| **New Creator (Phone)** | Any unused 10+ digit number (e.g. `+919811122233`) | OTP: `123456` | `profileCompleted: false` | `3f` Profile Modal → `3g` Preview → `/workspace` |
| **Social Demo (Google)** | Click **Sign in with Google** → **Confirm** | Uses `creator.google@example.com` | Depends on prior state | Confirms before mutating session |
| **Social Demo (Apple)** | Click **Sign in with Apple** → **Confirm** | Uses `creator.apple@example.com` | Depends on prior state | Confirms before mutating session |

---

## Interactive Flow & QA Checklist

Use this step-by-step walkthrough to verify everything works without regressions:

- [ ] **Landing → Modal (`3a`):** Open `/`, click **Sign In** or **Join as a Creator**, verify email mode shows Google/Apple buttons.
- [ ] **Phone Mode Toggle (`3a` → `3e`):** Click **Use Mobile Number**, confirm Google/Apple buttons hide, enter `+919876543210`, verify `123456` and test the `00:30` resend timer.
- [ ] **Accidental Social Click Guard:** Click **Sign in with Google** or **Sign in with Apple**, confirm a confirmation step appears first, and verify **Cancel** leaves `localStorage` untouched.
- [ ] **Existing Email Login & Recovery (`3b`):** Enter `aanya@example.com`, test a wrong password first, click **Forgot password?**, walk through inbox/resend, then log in with `Password@123`.
- [ ] **New Email Account (`3c` → `3f`):** Enter a new email, create a strong password, verify `3f` opens with **no `×` close button**.
- [ ] **Avatar Crop & Save (`3f`):** Upload a PNG/JPG, zoom in with the slider, click **Save Photo**, confirm **only the zoomed circular region** is saved, then click **Replace Photo** to re-test.
- [ ] **Username Uniqueness (`3f`):** Type `aanya` to trigger the taken-username error and click one of the suggested chips.
- [ ] **Website Preview (`3g`):** After saving `3f`, switch **Color** and **Font**, toggle feed tabs (`All`, `Members Only`, `Public`), and click **Complete Building the Website** or **Skip to Dashboard**.
- [ ] **Reload & Back Persistence:** Reload on `/workspace` and confirm you stay on `/workspace` (not bounced back to `3f` or `3g`).

---

## Validation & Error States Matrix

All inline error rows use the shared warning vector icon (`var(--Icon-Primary, #353241)`) paired with `#9C2226` validation text:

| Screen | Trigger | Expected Feedback |
| :--- | :--- | :--- |
| **`3a` Email** | Malformed email (e.g. `aanya.kapoor`) | Red border + `"Please enter a valid email address."` |
| **`3b` Password** | Wrong or empty password | Red border + `"Incorrect password. Try again or reset it."` |
| **`3c` Password** | `< 8` chars or missing letter/number/symbol | Red border + `"Password must be 8+ characters and include a letter, a number, and a symbol."` |
| **`3e` OTP** | Any 6-digit code other than `123456` | Red borders on OTP boxes + `"That code didn't match. Try again."` |
| **`3f` Avatar** | Submit without uploading a photo | `"A profile photo is required"` |
| **`3f` File** | Non-PNG/JPG or `> 5MB` file | Red avatar ring + `"This file is too large. Please use a PNG or JPG under 5MB."` |
| **`3f` Upload** | Read/decode failure | `376 × 376` **Upload failed** card with **Cancel** & **Try Again** |
| **`3f` Username** | Existing handle (e.g. `aanya`) | Red border + `"This username is already taken."` + clickable `Try:` chips |

---

## Phase-by-Phase Build Roadmap

- [x] **Phase 1:** Project setup, design tokens, and normalized `localStorage` repository layer (`creatorsStorage.js`).
- [x] **Phase 2:** Landing & authentication flow (`3a`, `3b`, recovery, `3c`, `3e`, and social confirmation guard).
- [x] **Phase 3:** Profile completion (`3f`), circular photo cropper, inline error states, and website customizer (`3g`).
- [ ] **Phase 4:** Bookings hub, KPIs, request drawer (`C23`), and decline/refund flow (`C36`, `C32`).
- [ ] **Phase 5:** Availability editor (`C5`, `C25`–`C27`), unsaved-change guards (`C40`–`C42`), and live call alerts (`C48`–`C51b`).

---

## Local Storage & Reset Guide

To reset all seeded users, sessions, and onboarding flags back to defaults:

1. Open DevTools → **Application** → **Local Storage**.
2. Clear keys prefixed with `creators_app_*` (or run `localStorage.clear()` in the console).
3. Refresh the page.

---

## Local Commands

```bash
npm install
npm run dev
npm run build
```