# CampusOne

CampusOne is a full-stack campus commerce and reservation platform for students and campus staff (canteen and bookstore). Students can browse items, manage a cart, place reservations, receive notifications, and present QR codes for pickup. Staff can manage their shop inventory, track incoming reservations, and verify canteen orders using a built-in QR scanner.

## Features

### Student Portal
- Account registration, login, and profile setup/management
- Browse canteen and bookstore items with detail views
- Shopping cart and reservation checkout flow
- Reservation history and detail pages with QR codes (`qrcode.react`)
- In-app notifications

### Staff Portal
- Dedicated staff authentication and role-based route guards
- Separate dashboards for **Canteen** and **Bookstore** staff
- Reservation management and status tracking
- QR-based order verification scanner (`html5-qrcode`) for canteen staff

### Database & Security (Supabase)
- Incremental SQL migrations covering profiles, items, reservations, staff management, notifications, QR verification, and availability RPCs
- Row-level and RPC-level role enforcement (e.g., `canteen_staff` enforcement on QR verification RPC)
- Seed scripts for demo items and South Indian canteen menu data

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7, Lucide Icons |
| **QR Tools** | `qrcode.react`, `html5-qrcode` |
| **Database / Auth** | Supabase (`@supabase/supabase-js`, PostgreSQL migrations & RPCs) |
| **Backend (scaffold)** | Node.js, Express 5, CORS, Helmet, dotenv |
| **Tooling** | Oxlint, TypeScript (`tsc`) |

## Project Structure

```text
CampusOne/
├── frontend/                   # React + Vite + TypeScript web app
│   ├── public/                 # Static assets
│   ├── src/
│   │   ├── components/         # Reusable auth, common, staff, and student UI
│   │   ├── constants/          # Route paths and app constants
│   │   ├── contexts/           # AuthContext and CartContext
│   │   ├── hooks/              # Custom React hooks
│   │   ├── layouts/            # Main, Student, and Staff layouts
│   │   ├── lib/                # Supabase client configuration
│   │   ├── pages/              # Landing, auth, student, staff, and error pages
│   │   ├── routes/             # Central route definitions and guards
│   │   ├── services/           # Supabase data access layer
│   │   ├── types/              # TypeScript and Supabase DB types
│   │   └── utils/              # Shared helpers
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── backend/                    # Express API scaffold & Supabase migrations
│   ├── scripts/                # Utility scripts (e.g., update-canteens.js)
│   ├── src/
│   │   ├── config/             # Environment and Supabase client config
│   │   ├── controllers/        # Route controllers (scaffolded)
│   │   ├── middleware/         # Auth, role, and error middleware (scaffolded)
│   │   ├── Routes/             # API route modules (scaffolded)
│   │   ├── services/           # Service layer (scaffolded)
│   │   ├── utils/              # Response helpers (scaffolded)
│   │   └── server.js           # Express entrypoint (GET /api/health)
│   ├── supabase/
│   │   ├── migrations/         # SQL schema and RPC migrations (phases 3–8)
│   │   └── seed/               # Seed SQL files
│   ├── .env.example
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- A [Supabase](https://supabase.com/) project

### 1. Clone the repository

```bash
git clone https://github.com/hasinipotu07-web/CampusOne.git
cd CampusOne
```

### 2. Configure the Database (Supabase)

Run the SQL migrations inside `backend/supabase/migrations/` in chronological order in your Supabase SQL Editor, followed by the optional seed files in `backend/supabase/seed/`.

### 3. Run the Frontend

The frontend connects directly to Supabase using your project URL and public anon key.

```bash
cd frontend
npm install
cp .env.example .env
```

Edit `frontend/.env` with your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Start the dev server:

```bash
npm run dev
```

Available frontend scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Lint source files with Oxlint |
| `npm run preview` | Preview the production build locally |

### 4. Run the Backend (Optional / Health Check Scaffold)

The Express backend currently serves a `GET /api/health` endpoint and contains the folder structure for future API routes.

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then start the server:

```bash
npm run dev
```

## Environment Variables

- Never commit real `.env` files or `SUPABASE_SERVICE_ROLE_KEY` to Git.
- Only `VITE_SUPABASE_ANON_KEY` should be used in the browser.

## License

This project is licensed under the [MIT License](LICENSE).
