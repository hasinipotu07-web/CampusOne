# CampusOne — Project Audit (PHASE 0)

**Date:** 2026-12-21  
**Repository:** `https://github.com/hasinipotu07-web/CampusOne.git`

## 1. Architecture & Tech Stack
- **Frontend:** React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 7, Lucide React, `qrcode.react`, `html5-qrcode`.
- **Backend:** Node.js, Express 5, CORS, Helmet, `dotenv`, `@supabase/supabase-js` (ESM).
- **Database & Auth:** Supabase PostgreSQL (SQL migrations in `backend/supabase/migrations/`), Supabase Auth (email/password + Google OAuth).
- **Lint/Build:** `oxlint`, `tsc -b`, `vite build`.

## 2. Existing Features
- Student auth & profile setup (`/login`, `/register/student`, `/profile/setup`).
- Staff auth (`/login/staff`, `/register/staff`).
- Google OAuth one-click login & signup (added prior to this audit).
- Student portal: Dashboard, Items catalogue, ItemDetail, Cart, Checkout, Reservations, ReservationDetail (with QR code), Profile, NotificationDropdown.
- Staff portal: CanteenDashboard (with order drawer, availability toggles, QRScanner), BookstoreDashboard, StaffReservations.
- Supabase migrations: phases 3–8 (profiles, canteens/items/reservations, staff reservations, notifications, QR token RPCs, availability RPCs, South Indian menu seed).

## 3. Working Features
- Frontend TypeScript check (`tsc -b --noEmit`) passes.
- Frontend production build (`vite build`) passes.
- Direct Supabase client connection for auth, items, reservations, notifications, and QR verification RPCs.
- Bookstore routes and dashboard preserved.
- One-click Google OAuth integration in `auth.service.ts`, `AuthContext.tsx`, `GoogleAuthButton.tsx`.

## 4. Broken / Incomplete Features Discovered
1. **Landing Page (`frontend/src/pages/Landing.tsx`):**
   - Uses a generic Unsplash barbecue photo, indigo CTA button (`#6366F1`) instead of CampusOne emerald (`#10D98A`), non-functional search input, and hardcoded fake stats (`Waiting: 12`, `Avg Pickup: 4 min`).
   - Missing animated CampusOne logo reveal, Student/Staff Portal entry buttons, and footer.
2. **Duplicate Food Images (`frontend/src/services/imageMap.ts` & `frontend/public/images/items/`):**
   - Only 6 local image files exist (`tiffins.jpg`, `curries.jpg`, `hero_dosa.jpg`, `meals.jpg`, `snacks.jpg`, `beverages.jpg`).
   - Every item in the same category receives the exact same photo (e.g. all Tiffins share `tiffins.jpg`, Ice Creams incorrectly map to `beverages.jpg`).
   - Missing local assets referenced in `imageMap.ts`: `default.webp`, `books.webp`, `stationery.webp`.
3. **Student Portal (`Dashboard.tsx`, `Items.tsx`, `StudentLayout.tsx`):**
   - `Dashboard.tsx` is 780 lines with hardcoded `POPULAR_ITEMS` and only 5 categories (missing Ice Creams, Biscuits, Chocolates, Other Products).
   - No dedicated dynamic **Today's Menu** page.
   - No mobile bottom navigation bar for students.
4. **Staff Portal (`CanteenDashboard.tsx`):**
   - No two-step **Accept/Reject → Pickup Time** workflow.
   - No full menu CRUD UI (add/edit/delete items, image URL/upload, stock updates).
   - Uses `// @ts-nocheck`.
5. **Express Backend (`backend/src/`):**
   - All files in `Routes/`, `controllers/`, `services/`, `middleware/`, `utils/` are **0-byte empty stubs**.
   - `config/env.js` crashes at startup if `SUPABASE_SERVICE_ROLE_KEY` is missing.
   - No `validators/` folder.
   - No payment, QR token hashing, or daily menu endpoints.
6. **Database Schema Gaps:**
   - Missing `daily_menus`, `menu_items`, `payments`, and `pickup_tokens` tables (with hashed tokens).
   - `reservations` table lacks `estimated_pickup_minutes` and `payment_status` fields.
7. **Security Issues:**
   - Express backend lacks JWT verification middleware, role middleware, and server-side price/availability validation.
   - Payment webhooks and Razorpay signature verification are not yet implemented.
   - QR codes should avoid exposing student PII and use hashed single-use tokens server-side.

## 5. Implementation Sequence
1. **Phase 1:** Landing page redesign + lightweight CSS animated CampusOne logo reveal + Student/Staff portal entry + footer.
2. **Phase 2:** Per-item food image mapping audit & fix (distinct matched images for Tiffins, Meals, Curries, Snacks, Beverages, Ice Creams, Biscuits, Chocolates, Books/Stationery) + reusable `<FoodImage />` component with lazy loading, shimmer placeholder, and safe fallback.
3. **Phase 3:** Compact Swiggy/Zomato-style Student Dashboard + 9 scrollable categories + dedicated dynamic **Today's Menu** page (`/menu`) + mobile bottom navigation bar.
4. **Phase 4:** Staff Portal two-step order workflow (**Accept/Reject** → **Set Pickup Time**: 5/10/15/20 min or custom) + staff menu management helper (create/edit/delete/image upload).
5. **Phase 5:** Complete Express backend (`config`, `middleware`, `validators`, `utils`, `services`, `controllers`, `Routes`, `server.js`) with graceful env handling, JWT auth, role checks, menu, orders, payments (Razorpay-ready structure without fabricating success), QR validation, and notifications.
6. **Phase 6 & 7:** Safe, idempotent Supabase migration (`20261221_phase9_daily_menu_payments_qr.sql`) extending the existing schema with `daily_menus`, `menu_items`, `payments`, `pickup_tokens`, `estimated_pickup_minutes`, `payment_status`, RLS, and atomic RPCs.
7. **Phase 8 & 9:** Documentation (`API_DOCUMENTATION.md`, `DATABASE_DOCUMENTATION.md`, `TEST_REPORT.md`, `PROGRESS.md`) + full TypeScript, lint, backend syntax, and Vite production build verification.
