# Creators.app (`purplemerit-creators-app`)

React.js (JavaScript) implementation of the **Creators.app** onboarding, profile setup, website preview/customization, and 1:1 call bookings & availability workspace.

## What This Website Is Used For
Creators.app helps creators set up their account and creator profile (`creators.app/<username>`), customize and preview their creator page, configure weekly availability and unavailable dates, review and respond to fan/brand call requests, and join upcoming or live calls.

## Phase Progress
- **Phase 1:** Project setup, Cursor rules, design tokens, and normalized `localStorage` layer *(Current)*
- **Phase 2:** Landing & authentication flow (email/phone toggle, password login & recovery, new account, 6-digit OTP)
- **Phase 3:** Profile completion, photo upload/crop/errors, username uniqueness & suggestions, and website preview/customizer
- **Phase 4:** Bookings dashboard, request side panel, decline modal & refund flow
- **Phase 5:** Availability editor, copy hours, unavailable days modal, save/unsaved guards, live call states & global notifications

## Local Commands
```bash
npm install
npm run dev
npm run build