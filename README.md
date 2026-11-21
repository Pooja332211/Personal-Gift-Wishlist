# Giftwish ♡
> **Gifts you'll love. No guessing. No duplicates.**

An elegant, modern, fully functional website application for managing personal wishlists and event gift registries. Built with Next.js, React, Tailwind CSS, TypeScript, and a relational database with atomic transactions for duplicate-free gift reservations.

---

## Features Built

- **Design System**: Warm ivory/cream palette, blush accents, soft brown typography, serif headings, delicate cards, and mobile-first responsive layout tailored for WhatsApp sharing.
- **Homepage**: Hero section, value propositions, interactive how-it-works, features grid, lifestyle previews, and trust guarantees.
- **Real Authentication**: Signup, login, logout, password reset, and session cookie management with bcrypt password hashing and JWT.
- **First User Profile (Pooja)**: Seeded profile for Pooja (`pooja@giftwish.app` / `pooja123`), with full editing for name, avatar, bio, currency, birthday, and location.
- **Event Management**: Create, edit, delete, and manage multiple celebration registries (Birthday, Engagement, Wedding, Anniversary, Baby shower, Housewarming, etc.) with unique slugs, dates, locations, and custom welcome messages.
- **Wishlist Builder**:
  - Add, edit, delete, and reorder gifts.
  - Image upload from device or image URL.
  - Paste product URL with auto-metadata autofill.
  - Preferences for color, size, model, scent/flavor, personal notes, priority ('Must have', 'Would love', 'Just an idea'), budget, and quantity.
  - Seed demo gifts & clean demo gifts options.
- **Public Guest Wishlist Page (`/w/[slug]`)**:
  - Openable without logging in.
  - Event cover banner, owner name, live countdown timer.
  - Personalized welcome note & comforting presence message.
  - Live search, category filter, budget filter (Under $50, $50-$100, $100-$250, $250+), and sorting.
  - "Show available gifts only" toggle.
- **Critical Gift Reservation System**:
  - Guests click **"I'll get this gift ♡"**.
  - Optional guest name, email, and personal surprise message.
  - **Atomic database transaction**: Prevents race conditions and duplicate reservations.
  - Once reserved, immediately locks out other guests and displays **"Already reserved ♡"**.
  - Celebratory confetti and unique cancellation link generated for the guest.
  - Guests can manage or cancel reservations at `/reserve/manage` using their cancellation token, making the item available again immediately.
- **Surprise-Preserving Owner Privacy**:
  - The registry owner sees that an item is reserved, but guest identities and surprise messages are strictly hidden to preserve the gift surprise.
- **Sharing**:
  - 1-click copy link.
  - WhatsApp share button with pre-filled friendly message.
  - Dynamic QR code generation with download option for event invitations.
- **Personal Bucket List (`/dashboard/bucket-list`)**:
  - Separate private section for travel destinations, experiences, things to buy, and goals.
  - Statuses: *Dreaming about it*, *Planning*, *In progress*, *Completed*.
- **Cloud Deployment Ready**: Includes `supabase-schema.sql` with full PostgreSQL table definitions, RLS policies, and RPC stored procedures.

---

## Getting Started Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Build & Run for Production
```bash
npm run build
npm start
```

---

## Pre-Configured Demo Account for Pooja

- **Email**: `pooja@giftwish.app`
- **Password**: `pooja123`
- On the `/login` page, click the **"Click to fill Pooja's demo account credentials"** button for instant one-click login!

---

## Verification Test Suite

Run the automated test suite verifying all 9 core flows (authentication, events, wishlist items, atomic reservations, duplicate prevention, owner privacy, and cancellations):

```bash
node --experimental-strip-types scripts/test-flows.mjs
```
