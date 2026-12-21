# CampusOne — Database Documentation

Database: **Supabase PostgreSQL**  
Migrations directory: `backend/supabase/migrations/`

## Existing Tables (Phases 3–8)
| Table | Purpose |
| --- | --- |
| `profiles` | Student profiles (`id`, `name`, `roll_number`, `mobile`, `class_section`, `year`) |
| `staff_profiles` | Staff accounts (`user_id`, `name`, `mobile`, `staff_type`, `shop_id`) |
| `canteens` | Campus shops (`id`, `name`, `type` = `canteen` \| `bookstore`, `is_active`) |
| `items` | Product catalogue (`id`, `canteen_id`, `name`, `description`, `category`, `price`, `image_url`, `available_quantity`, `is_available`) |
| `reservations` | Student orders (`id`, `reservation_code`, `student_id`, `canteen_id`, `status`, `total_amount`, `qr_token`, `order_type`) |
| `reservation_items` | Line items per order (`item_id`, `item_name`, `quantity`, `unit_price`, `subtotal`) |
| `notifications` | User notifications (`user_id`, `reservation_id`, `type`, `title`, `message`, `is_read`) |

## Phase 9 Additions (`20261221_phase9_daily_menu_payments_qr.sql`)
- **`reservations` new columns:**
  - `estimated_pickup_minutes INTEGER` (1–180)
  - `payment_status TEXT` (`unpaid` | `pending` | `paid` | `failed` | `refunded`)
- **`daily_menus`** — Daily menu header per shop and date (`UNIQUE (canteen_id, menu_date)`)
- **`menu_items`** — Items included in a daily menu with optional `custom_price` and `is_available`
- **`payments`** — Server-verified Razorpay transaction records (`UNIQUE provider_order_id`, `UNIQUE provider_payment_id`)
- **`pickup_tokens`** — SHA-256 hashed single-use pickup tokens (`token_hash`, `expires_at`, `redeemed_at`, `redeemed_by`)

## Key Security Principles
- **RLS enabled** on all new and existing tables.
- Students can only read/create their own orders and read their own payments.
- Staff can only manage items, daily menus, and orders for their assigned `shop_id`.
- `pickup_tokens` denies direct client access so token validation stays strictly server-side.
- Service role key (`SUPABASE_SERVICE_ROLE_KEY`) is never exposed to the browser.
