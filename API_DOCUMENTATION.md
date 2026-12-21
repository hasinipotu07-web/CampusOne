# CampusOne — API Documentation

Base URL (local): `http://localhost:5000`

All authenticated endpoints require:
```http
Authorization: Bearer <supabase-access-token>
```

## Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check and service configuration status |

## Auth
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/auth/me` | Required | Current authenticated user and profile |
| `GET` | `/api/auth/session` | Required | Validate Bearer session token and role |

## Menu
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/menu` | Public | List menu items (`?category=&shopType=&search=`) |
| `GET` | `/api/menu/today` | Public | Fetch Today's Menu (`daily_menus` or live `items`) |
| `POST` | `/api/menu` | Staff | Add a product to the staff member's shop |
| `PATCH` | `/api/menu/:id` | Staff | Update price, stock, category, image URL, availability |
| `DELETE` | `/api/menu/:id` | Staff | Delete a product from the staff member's shop |

## Student Orders
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | Student | Create order atomically via `create_reservation` RPC (server validates prices & stock) |
| `GET` | `/api/orders/mine` | Student | List caller's own orders |
| `GET` | `/api/orders/:id` | Required | Fetch single order detail (RLS enforced) |

## Staff Orders (Two-Step Workflow)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/staff/orders` | Staff | List orders for caller's shop (`?status=`) |
| `POST` | `/api/staff/orders/:id/accept` | Staff | Step 1+2: Accept order and set `pickupMinutes` (1–180) |
| `POST` | `/api/staff/orders/:id/reject` | Staff | Reject/cancel order |
| `PATCH` | `/api/staff/orders/:id/status` | Staff | Transition order status (`ready`, `collected`, etc.) |

## Notifications
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/notifications` | Required | List caller's notifications |
| `PATCH` | `/api/notifications/:id/read` | Required | Mark notification as read |

## Payments (Razorpay-Ready)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/payments/initiate` | Student | Returns `503 PAYMENT_NOT_CONFIGURED` until Razorpay keys are set |
| `POST` | `/api/payments/verify` | Student | Verifies Razorpay HMAC-SHA256 signature server-side |
| `POST` | `/api/payments/webhook` | Webhook | Verifies `x-razorpay-signature` HMAC header |

## QR Pickup Verification
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/qr/issue/:reservationId` | Student | Issues random pickup token; stores only SHA-256 hash in `pickup_tokens` |
| `POST` | `/api/qr/verify` | Staff | Verifies QR token (legacy UUID RPC or hashed `pickup_tokens`) |
| `GET` | `/api/qr/verify/:token` | Staff | Convenience GET verification route |
