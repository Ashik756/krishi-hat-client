# KrishiHaat — Farm-to-Home Harvest Pre-Order Platform (Client)

KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. Verified farmer groups (**Operators**) post upcoming harvests as **Harvest Batches**; buyers pre-order in kilograms and pay securely through **SSLCommerz**; admins manage crops, verify operators and monitor platform analytics. A built-in **Gemini AI Harvest Assistant** helps buyers find suitable harvests.

This repository contains the **Next.js 16 client**. The Express/MongoDB API lives in a separate repository: `krishi-hat-server`.

## Live URLs

| Service | URL |
| :--- | :--- |
| Client (this app) | https://krishi-hat-client-eight.vercel.app |
| API server | https://krishi-hat-server-gilt.vercel.app |

## Demo credentials

Log in at https://krishi-hat-client-eight.vercel.app/login with these pre-seeded accounts (the same accounts are created by the server's `npm run seed`):

| Role | Name | Email | Password | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Admin | Krishi Haat Admin | `ashikurrahaman9988@gmail.com` | `Admin@1234` | Manage crops, verify operators, view all data |
| Operator | Rafiqul Islam | `operator1@krishihaat.com` | `Operator@123` | Verified - Padma Agro Farm, Rajshahi |
| Operator | Momena Begum | `operator2@krishihaat.com` | `Operator@123` | Verified - Haor Fresh Producers, Sylhet |
| Buyer (User) | Nadia Rahman | `user1@krishihaat.com` | `User@1234` | Buyer account |
| Buyer (User) | Tanvir Ahmed | `user2@krishihaat.com` | `User@1234` | Buyer account |

- Additional seeded accounts: `user3@krishihaat.com` / `User@1234`, `user4@krishihaat.com` / `User@1234`, and an unverified operator `operator3@krishihaat.com` / `Operator@123` for testing the verification flow.
- Buyers and operators can also self-register at `/register`; new operator accounts must be verified by an admin before they can create batches.
- Demo credentials and seed data setup are also documented in the server `README.md`.

## Key features

### Public
- **Home** with hero, latest open harvest batches, how-it-works steps and seasonal highlights.
- **Harvest Batches** (`/batches`) with server-side search (batch title or crop name), category and district filters, sorting (price ascending/descending, soonest harvest) and pagination (9 per page). All state is stored in the URL, so reloading or sharing a link keeps the results.
- **Batch Details** (`/batches/[id]`) with image, description, price per kg, minimum order, delivery charge, harvest date, stock progress and operator/farm summary. Sold-out, closed, passed-harvest and non-buyer states are clearly disabled with a reason.
- **About / How it works**, custom farm-themed **404** page, and payment result pages (`/payment/success`, `/payment/fail`, `/payment/cancel`).
- Responsive editorial farm-market design (Tailwind CSS v4) with loading skeletons and friendly empty states.

### Authentication
- Email/password registration and login via **BetterAuth**, plus **Continue with Google**.
- Registration fields: Full Name, Email, Password, Phone, District (all 64 districts), Account Type (Buyer or Operator) and Farm/Group Name for operators.
- Passwords require at least 6 characters with uppercase and lowercase letters; validation errors appear under fields.
- Login redirects are restricted to internal paths only (the `?redirect=` parameter must start with `/` and cannot be `//`, `/\` or contain backslashes/control characters).
- Role-aware navigation: logged-out visitors see Login/Register; logged-in users see an avatar menu with name, role badge, dashboard link and logout.
- All dashboard routes are protected by role; logged-out users are sent to `/login` and returned to the attempted page after login.

### Buyer (User)
- Dashboard overview with Total Orders, Active Orders, Total Kg Purchased and Total Spent (BDT) stats.
- **My Orders** with status filter (All / Confirmed / Dispatched / Delivered / Cancelled / Failed), order and payment status badges.
- **My Payments** history from successful/failed/cancelled SSLCommerz attempts.
- Pre-order form on batch details with read-only name/email, phone, delivery district/address and live total calculation; the server calculates the final amount and starts SSLCommerz payment.

### Operator (Farmer group)
- Dashboard overview with Total Batches, Open Batches, Total Kg Sold and Total Revenue (BDT) computed by MongoDB aggregation.
- Verification banner for unverified operators; the Add Batch page is blocked until an admin verifies the account.
- **Add Batch** using only active crops, with image upload (ImgBB via the server), future harvest date and positive numeric validations.
- **My Batches** table with edit, delete (only when no confirmed orders), status transitions (Mark Dispatched, Mark Delivered, Cancel Batch with confirmation) and **View Orders** with per-batch summary.
- Batch images and details are validated on both client and server; operator identity (name, email, farm) always comes from the logged-in session.

### Admin
- Dashboard stats (Total Users, Total Operators with pending verification count, Total Batches, Total Revenue) plus a revenue/order chart powered by MongoDB aggregation and Recharts.
- **Manage Crops**: create, edit, activate/deactivate and delete crops only when unused by any batch.
- **Manage Users**: list all users, filter by role, verify/unverify operators.
- **All Batches**: read-only table with status filter.
- **Transactions**: all payment records with status filter and total valid revenue.

### Shared
- **Profile** page (`/dashboard/profile`) for every logged-in user: update name, photo, phone, district, address (and farm name for operators). Email and role are read-only; navbar/top bar update immediately after saving.

### AI feature — Harvest Assistant
- A buyer-facing **Harvest Assistant** chatbot reachable from the navbar **AI Assistant** link (`/ai-assistant`).
- The client calls the server's own `POST /api/ai/chat` endpoint (authenticated as a buyer); the **Gemini API key never leaves the server**.
- The server sends real database context — open, in-stock batches with future harvest dates, plus active crops — to Gemini, so answers recommend actual KrishiHaat harvests with prices, districts and harvest dates.
- The UI shows a thinking/loading state while waiting, renders recommended batch cards, and displays a friendly error message when the free tier/rate limit or network fails.

### Payments (SSLCommerz sandbox)
- Pre-orders redirect to SSLCommerz hosted checkout; callbacks hit the deployed server, are validated with SSLCommerz's validation API, and the server atomically decrements batch stock to prevent overselling.
- Success/fail/cancel pages clearly explain the outcome; a paid order that loses the stock race is cancelled and marked refund pending.

## Tech stack & npm packages

| Package | Purpose |
| :--- | :--- |
| `next` (16.5.3), `react` (19), `react-dom` (19) | App Router framework and UI runtime (plain JavaScript/JSX) |
| `tailwindcss` (v4), `@tailwindcss/turbopack`, `tw-animate-css` | Styling and animations via Tailwind CSS v4 |
| `@base-ui/react` | Accessible headless UI primitives (shadcn-style components, no Radix) |
| `class-variance-authority`, `clsx`, `tailwind-merge` | Component variants and class name utilities |
| `motion` | Light page/hero and card animations |
| `sonner` | Toast notifications for auth, CRUD, payments and errors |
| `react-icons` | All icons (including the X logo) |
| `recharts` | Admin analytics chart |
| `better-auth` | Client auth helper (email/password and Google sign-in) |
| `eslint`, `eslint-config-next` | Linting |

## Getting started

Requirements: Node.js 20.9+ and the `krishi-hat-server` API running locally (default `http://localhost:5000`).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

Create `.env.local` (see `.env.example`):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`next.config.mjs` proxies `/api/auth/*` to `NEXT_PUBLIC_API_URL`, keeping BetterAuth cookies first-party on the client origin.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
  app/
    (main)/            Public routes: home, batches, batch details, about, login, register,
                       AI assistant, payment success/fail/cancel
    dashboard/
      user/            Buyer overview, orders, payments
      operator/        Operator overview, add batch, my batches, batch orders
      admin/           Admin overview, crops, users, batches, transactions
      profile/         Shared profile page
    layout.jsx, page.jsx, globals.css, not-found.jsx
  components/          UI primitives, layout (navbar/footer/sidebar), batch cards,
                       operator forms, AI chat, payment and order components
  lib/                 API fetch helper, auth client, utilities, constants
```

## Deployment

The client is deployed on **Vercel** as a Next.js project. Set the following environment variables in Vercel:

- `NEXT_PUBLIC_API_URL` → deployed server URL (e.g. `https://krishi-hat-server-gilt.vercel.app`)
- `NEXT_PUBLIC_SITE_URL` → deployed client URL (e.g. `https://krishi-hat-client-eight.vercel.app`)

## Related repository

- Server API (`krishi-hat-server`): Express, MongoDB/Mongoose, BetterAuth + JWT, SSLCommerz, Gemini AI and ImgBB uploads. See its `README.md` for API endpoints, environment variables and setup.
