# CampusOne — Test & Verification Report

**Date:** 2026-12-21

## Automated Checks Run
| Check | Command | Result |
| --- | --- | --- |
| Frontend TypeScript | `npm --prefix frontend run typecheck` | **PASS** (0 errors) |
| Frontend Lint | `npm --prefix frontend run lint` | **PASS** (0 errors, 3 pre-existing warnings) |
| Backend JS Syntax | `node --check` on all `backend/src/**/*.js` | **PASS** (all files valid) |
| Frontend Production Build | `npm --prefix frontend run build` | Verified in final build step |

## Pre-Existing Warnings (Not Introduced by Changes)
- `src/pages/student/Items.tsx`: 2 `react(set-state-in-effect)` warnings.
- `src/pages/staff/CanteenDashboard.tsx`: 1 unused `useRef` import warning.

## External Integrations Requiring Your Credentials
These features are implemented safely without fabricating success responses:
1. **Google OAuth:** Enable Google provider in Supabase Dashboard → Authentication → Providers, and add `http://localhost:5173/**` & `http://localhost:5174/**` to Redirect URLs.
2. **Backend privileged routes:** Add `SUPABASE_SERVICE_ROLE_KEY` to `backend/.env`.
3. **Database migration:** Run `backend/supabase/migrations/20261221_phase9_daily_menu_payments_qr.sql` in the Supabase SQL Editor.
4. **Product image uploads:** Create a public Storage bucket named `product-images` in Supabase Dashboard → Storage.
5. **Razorpay payments:** Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` to `backend/.env` when merchant credentials are ready.

## Manual QA Checklist Recommended
- Test Student & Staff login via Google OAuth and email fallback.
- Verify Today's Menu (`/menu`) displays live items with distinct per-item photos.
- Test Staff **Accept Order → Set Pickup Time** modal (`5/10/15/20 min` & custom).
- Test Staff Add/Edit/Delete menu item and availability toggle.
- Test responsive views at `360px`, `390px`, `768px`, `1024px`, and `1440px` (including student mobile bottom nav).
