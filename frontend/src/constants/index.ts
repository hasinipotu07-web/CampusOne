/** Application-wide constants for CampusOne */

export const APP_NAME = 'CampusOne';
export const APP_TAGLINE = 'Your Campus. Your Convenience.';

/** Staff types supported by the system — values match UserRole exactly */
export const STAFF_TYPES = [
  { value: 'canteen_staff', label: 'Canteen Staff' },
  { value: 'bookstore_staff', label: 'Bookstore Staff' },
] as const;

export type StaffType = (typeof STAFF_TYPES)[number]['value'];

/** Year options for student profile */
export const YEAR_OPTIONS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
] as const;

export type YearOption = (typeof YEAR_OPTIONS)[number];

/** Canonical food categories for Student Portal & Staff Menu Management */
export const FOOD_CATEGORIES = [
  { id: 'Tiffins', label: 'Tiffins', emoji: '🥞', color: '#F59E0B' },
  { id: 'Meals', label: 'Meals', emoji: '🍚', color: '#22C55E' },
  { id: 'Curries', label: 'Curries', emoji: '🍛', color: '#F97316' },
  { id: 'Snacks', label: 'Snacks', emoji: '🥟', color: '#EC4899' },
  { id: 'Beverages', label: 'Beverages', emoji: '☕', color: '#8B5CF6' },
  { id: 'Ice Creams', label: 'Ice Creams', emoji: '🍦', color: '#38BDF8' },
  { id: 'Biscuits', label: 'Biscuits', emoji: '🍪', color: '#D97706' },
  { id: 'Chocolates', label: 'Chocolates', emoji: '🍫', color: '#A855F7' },
  { id: 'Other Products', label: 'Other Products', emoji: '🛍️', color: '#10D98A' },
] as const;

/** Reservation status display config */
export const RESERVATION_STATUS = {
  PENDING: { label: 'Pending', color: '#F59E0B' },
  CONFIRMED: { label: 'Accepted', color: '#38BDF8' },
  READY: { label: 'Ready for Pickup', color: '#10B981' },
  COLLECTED: { label: 'Collected', color: '#86EFAC' },
  CANCELLED: { label: 'Cancelled', color: '#EF4444' },
} as const;

export type ReservationStatus = keyof typeof RESERVATION_STATUS;

/** Pickup time presets for staff two-step workflow */
export const PICKUP_TIME_OPTIONS = [5, 10, 15, 20] as const;

/** Route paths — single source of truth */
export const ROUTES = {
  // Public
  HOME: '/',
  REGISTER: '/register',
  REGISTER_STUDENT: '/register/student',
  REGISTER_STAFF: '/register/staff',
  LOGIN: '/login',
  LOGIN_STAFF: '/login/staff',

  // Student
  PROFILE_SETUP: '/profile/setup',
  DASHBOARD: '/dashboard',
  TODAYS_MENU: '/menu',
  ITEMS: '/items',
  ITEM_DETAIL: '/items/:id',
  CART: '/cart',
  CHECKOUT: '/checkout',
  RESERVATIONS: '/reservations',
  RESERVATION_DETAIL: '/reservations/:id',
  PROFILE: '/profile',

  // Staff
  STAFF_CANTEEN: '/staff/canteen',
  STAFF_BOOKSTORE: '/staff/bookstore',
  STAFF_RESERVATIONS: '/staff/reservations',

  // Errors
  NOT_FOUND: '*',
} as const;
