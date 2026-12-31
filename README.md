# BossStays · Host Dashboard

A host-facing dashboard for **BossStays**, built with **Next.js 15**, the App Router, React 19, and TypeScript. It brings the main hosting workflows together: onboarding, listing management, calendar and booking operations, guest messaging, earnings, reviews, profile settings, and payouts.

> **Demo application:** Authentication and account flows are implemented for demonstration. The sample OTP and demo account behaviour are not production authentication. App data is persisted in the browser; no production backend or payment processing is configured.

## Features

### Authentication and onboarding
- Minimal sign-in/sign-up entry using an email address or phone number, with demo Google and Apple buttons.
- OTP confirmation screen with a dynamically displayed destination.
- Demo existing-host accounts: `9000000000` and `abc@gmail.com`, which open the returning-host welcome flow.
- Other valid phone numbers or email addresses follow the new-host profile and onboarding flow.
- Demo OTP for all accounts: `123456`.

### Host dashboard
- Three switchable dashboard layouts: **H1 · Navy sidebar**, **H2 · Calendar first**, and **H3 · Warm editorial**.
- Top navigation for listings, messages, and creating a listing, plus an avatar menu with verification status and profile-completion progress.
- Sidebar navigation for Dashboard, Calendar, Bookings, Earnings, and Reviews. It is hidden on full-page views such as My Listings, Messages, Profile, and Account Settings.
- Interactive calendar with month navigation, booking bars, date blocking, and date-unblocking controls.
- Booking request actions, earnings chart, reviews and performance views, and the floating Ask Boss helper.

### My Listings
- List and grid views.
- KPI filters for total listings, live listings, paused listings, total bookings, and average rating.
- Searchable booking details, review breakdowns, and filterable guest reviews.
- Listing preview, editing, calendar access, publish/unlist controls, and delete confirmation.
- Newly created listings are highlighted with a **New listing** badge.

### List My Home wizard
A seven-step listing flow:
1. Property type
2. Location
3. Basics
4. Amenities
5. Photos
6. Name and description
7. Pricing

The location step uses **MapLibre GL** with MapTiler maps and geocoding, autocomplete, a draggable pin, a privacy-circle option, and map/satellite styles. Photo uploads support drag-and-drop ordering and are stored in IndexedDB. Pricing supports smart or fixed pricing, price limits, configurable rules, and a 14-night chart. Publishing ends with a confirmation screen.

### Guest messaging
- Three-pane host inbox with search and unread counters.
- Quick replies, booking request actions, and reservation context.

### Profile and account settings
- Public profile editing, including profile photo, name, hosting history, bio, languages, and verification status.
- Four account-settings tabs:
  - **Personal info:** email, phone, and residence address.
  - **Notifications:** notification toggles and delivery channel.
  - **Verification:** individual or business profile selection, with business-specific fields.
  - **Payouts:** payout account details, including account holder, account type, bank, branch, account number, IFSC, and optional UPI ID.

## Tech stack

- **Next.js 15** (App Router)
- **React 19**
- **TypeScript 5**
- **MapLibre GL** and **MapTiler** for maps and geocoding
- Browser **localStorage** for host/app state
- **IndexedDB** for uploaded photo blobs

## Getting started

### Requirements
- Node.js 20 or later
- npm

### 1. Clone the repository

```bash
git clone https://github.com/PariBossai/BossStay_Host.git
cd BossStay_Host
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure MapTiler

The interactive location picker requires a MapTiler API key. Create a local environment file named `.env.local` in the project root:

```env
NEXT_PUBLIC_MAPTILER_KEY=your_maptiler_api_key
```

The key is exposed to the browser because the map is rendered client-side. Restrict the key to the domains where the app will run in your MapTiler account. Without a key, the rest of the app can load, but the map picker displays a missing-key message and map/geocoding features will not work.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Create a production build

```bash
npm run build
npm run start
```

## Demo access

| Account | Input | Behaviour |
| --- | --- | --- |
| Existing host | `9000000000` | Opens the returning-host welcome flow |
| Existing host | `abc@gmail.com` | Opens the returning-host welcome flow |
| New host | Any other valid 10-digit phone number or email | Starts the new-host profile and listing onboarding flow |
| Demo OTP | `123456` | Use for the OTP confirmation step |

These are client-side demo flows only. Do not use real personal, banking, or identity information in this demo.

## Project structure

```text
.
├── public/
│   ├── images/                 # Dashboard and onboarding imagery
│   └── maplibre/               # MapLibre worker assets
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/             # Dashboard, onboarding, listing and settings UI
│   ├── data/
│   │   └── dashboard.ts        # Demo data and shared types
│   └── lib/
│       ├── hostStore.tsx       # Host state and browser persistence
│       └── photoDb.ts          # IndexedDB photo storage
├── next.config.mjs
├── package.json
├── package-lock.json
└── tsconfig.json
```

## Notes

- The app is currently a frontend demo backed by sample data and browser storage. Data is local to the browser and is not synchronised between devices or users.
- The sign-in, OTP, social sign-in buttons, booking decisions, and payout settings are demonstration UI; they do not connect to a production identity provider, booking service, bank, or payment gateway.
- MapTiler is the external service used for map tiles and geocoding. A valid `NEXT_PUBLIC_MAPTILER_KEY` is required for those features.
- Photo blobs are stored in IndexedDB, while the host dashboard state is persisted in browser storage.

## License

No license has been specified for this repository. All rights reserved unless the repository owner adds a license.
