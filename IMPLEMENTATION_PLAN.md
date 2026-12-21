# CampusOne — Implementation Plan

| Phase | Scope | Key Files |
| --- | --- | --- |
| Phase 0 | Full codebase audit | `AUDIT.md`, `IMPLEMENTATION_PLAN.md`, `PROGRESS.md` |
| Phase 1 | Landing page redesign + animated logo | `frontend/src/components/common/Logo.tsx`, `frontend/src/pages/Landing.tsx`, `frontend/src/index.css` |
| Phase 2 | Per-item food image fix & lazy loading component | `frontend/src/services/imageMap.ts`, `frontend/src/components/common/FoodImage.tsx`, `frontend/src/pages/student/Items.tsx`, `frontend/src/pages/student/ItemDetail.tsx` |
| Phase 3 | Student portal redesign, 9 categories, Today's Menu, mobile bottom nav | `frontend/src/constants/index.ts`, `frontend/src/routes/index.tsx`, `frontend/src/services/menu.service.ts`, `frontend/src/pages/student/Dashboard.tsx`, `frontend/src/pages/student/TodaysMenu.tsx`, `frontend/src/layouts/StudentLayout.tsx` |
| Phase 4 | Staff two-step order flow (Accept/Reject + Pickup Time) & menu CRUD | `frontend/src/services/staff.service.ts`, `frontend/src/pages/staff/CanteenDashboard.tsx` |
| Phase 5 | Complete Express backend API | `backend/src/config/*`, `backend/src/middleware/*`, `backend/src/validators/*`, `backend/src/utils/*`, `backend/src/services/*`, `backend/src/controllers/*`, `backend/src/Routes/*`, `backend/src/server.js` |
| Phase 6–7 | Supabase migration for daily menus, payments, hashed pickup tokens, RPCs & RLS | `backend/supabase/migrations/20261221_phase9_daily_menu_payments_qr.sql` |
| Phase 8–9 | Responsive polish, docs & verification | `API_DOCUMENTATION.md`, `DATABASE_DOCUMENTATION.md`, `TEST_REPORT.md`, `PROGRESS.md` |
