# AGENTS.md

## Project

**KrishiHaat** — a farm-to-home harvest pre-order platform for Bangladesh (Assignment 10, CAT 0008).
Verified farmer groups (Operators) post upcoming harvests as **Harvest Batches**; Buyers pre-order kg and pay via **SSLCommerz**; Admin manages crops, verifies operators and watches platform analytics; Gemini AI helps users inside the app.

- **Client (this repo):** `krishi-hat-client` — Next.js 16.5.3 App Router, React 19, plain JavaScript (no TypeScript), Tailwind CSS v4, currently the default starter page.
- **Server (separate repo/folder):** `../krishi-hat-server` — Node.js + Express (modular pattern) + MongoDB/Mongoose. Currently only a bare `package.json` (`type: module`), no `.git` yet, no code.
- **Requirements source:** `C:\Users\ashik\Downloads\Assignment-10_CAT_0008 .docx.md`
- **Design source:** `C:\Users\ashik\Downloads\stitch_krishihaat_farm_pre_order_platform\stitch_krishihaat_farm_pre_order_platform\screens_renamed\all_screen.zip` (desktop + mobile screens for every route, plus `krishihaat_design_system.md`).

## Working rule (IMPORTANT)

**Work on one step at a time. Do not start the next step until the user says so.**
- The build order is the 12-step plan agreed with the user (see "Build plan" at the bottom). Do not jump ahead or write code for a later step.
- Within a step, finish client + server + verification for that step, then stop and report.
- Commit at meaningful milestones (assignment requires **20+ meaningful commits on the client** and **12+ meaningful commits on the server** with descriptive messages).
- The user speaks Bangla/English; keep explanations clear and concise.

## Commands

Client (this repo):
- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build
- `npm run start` — serve production build
- `npm run lint` — `eslint` (flat config in `eslint.config.mjs`, `eslint-config-next` core-web-vitals; no args needed)

Server (`../krishi-hat-server`):
- No scripts yet; intended: `dev` (nodemon/node --watch), `start` (node), `seed` (seed data). Add them in Step 1.

No test runner, typecheck script, formatter, CI workflows, or pre-commit hooks exist.

## Structure & conventions

Client:
- Source lives under `src/app/` (`layout.jsx`, `page.jsx`, `globals.css`). Note: user has uncommitted work changing `.js` to `.jsx` — follow `.jsx` and do not revert their work.
- `@/*` alias maps to `src/*` (`jsconfig.json`). Use `@/...` imports.
- Tailwind v4: no `tailwind.config.js`. Import via `@import "tailwindcss";` in `globals.css`, customize tokens in the `@theme inline { ... }` block. CSS is wired through `@tailwindcss/turbopack` in `next.config.mjs` under `turbopack.rules`.
- `next.config.mjs` enables `cacheComponents: true` and `partialPrefetching: true`; keep these in mind for dynamic/async server components and Suspense boundaries.
- Env files (`.env*`) are gitignored; use `.env.local` for client config (only `NEXT_PUBLIC_*` keys).
- ESLint ignores `.next/**`, `out/**`, `build/**`, `next-env.d.ts`.

Server:
- ESM (`"type": "module"`). Env in `.env` (never commit; secrets stay server-side).
- Planned layout: `src/server.js` / `src/app.js`, `src/config/` (db, env), `src/middleware/` (verifyToken, verifyUser, verifyOperator, verifyAdmin), `src/modules/<feature>/` each with `*.route.js`, `*.controller.js`, `*.service.js`, `*.model.js`, plus `src/lib/better-auth.js`, `src/seed/`.

## Tech stack

| Area | Technology |
| :--- | :--- |
| Frontend | Next.js 16 (App Router), React 19, JavaScript/JSX (no TypeScript), Tailwind CSS v4, shadcn/ui-style components on Base UI (`@base-ui/react` — no Radix), Motion (`motion` / framer-motion), Sonner (toasts), Recharts (admin chart), react-icons (all icons — do not add other icon libraries) |
| Auth | BetterAuth (MongoDB adapter) + JWT (`jose` or `jsonwebtoken`), role-based access |
| Backend | Node.js, Express.js (deployed on Vercel as a serverless function), MongoDB + Mongoose, JavaScript (ESM) |
| Payment | SSLCommerz sandbox (init + validation APIs, `sslcommerz-lts` or direct HTTPS) |
| AI | Google Gemini API (`@google/genai`), server-side only — one basic feature: Harvest Assistant chatbot |
| Image upload | ImgBB direct upload via our own protected server endpoint (`POST /api/upload`, multer memory upload → ImgBB API); `IMGBB_API_KEY` stays server-side only |
| Deployment | **Both client and server on Vercel** (server uses `api/index.js` + `vercel.json`; cache the Mongoose connection for serverless) |

## Design system (from the design zip)

Editorial farm-market style: warm, grounded, trustworthy — not a generic grocery template.

- **Colors:** primary leaf green `#1F4D36` (white text), accent mango amber `#F2A516` (dark text), background warm off-white `#FAF7F0`, text charcoal `#1E2320`, surface containers `#FFFFFF` / `#F4F0E6` / `#ECE7DA`, outline `#D5D0C3`, error `#BA1A1A`. Primary container `#D8EFE0`, accent container `#FFEEDC`.
- **Status badges:** confirmed `#E0ECFF`/`#1E40AF`; dispatched `#F3E8FF`/`#6B21A8`; delivered `#DCFCE7`/`#166534`; pending `#FEF3C7`/`#92400E`; failed/cancelled `#FEE2E2`/`#991B1B`; refund pending `#FFEDD5`/`#9A3412`.
- **Typography (Google Fonts):** Playfair Display 700 for display/headings, Mulish for body/UI, Source Code Pro for transaction IDs. Use `tabular-nums` for prices/weights. Prices show `৳` + amount (e.g. `৳180 / kg`), weights `kg`, dates `DD MMM YYYY`.
- **Layout:** max width `1280px`, 12-col grid, 24px gutters, section spacing 64–80px, mobile 16px page margins. All cards equal height/width (`h-full`, `items-stretch`). Radius: cards 16px, buttons/inputs 10–12px, badges/filter pills full.
- **Elevation:** white cards on off-white, soft shadow `0 8px 24px -6px rgba(30,35,32,0.08)`, hairline borders on inputs/tables only.
- **Motion:** 150ms ease-out for hovers/state, 240ms `cubic-bezier(0.2,0,0,1)` for surfaces; animate only transform/opacity/color. Use Motion on homepage hero + batch cards.
- **Copy:** sentence case for nav/buttons/body, title case for crop/batch names. Buttons: `Pre-order Now`, `View Details`, `Browse Harvests`, `Sell Your Harvest`.
- **Icons:** use the new X logo (not old Twitter bird) in footer socials.

## Routes (client)

Public (Main layout: sticky Navbar + page + Footer):
- `/` Home, `/batches` Harvest Batches, `/batches/[id]` Batch Details, `/about` About / How it works, `/login`, `/register` (logged-in users redirect to their dashboard), `/payment/success`, `/payment/fail`, `/payment/cancel` (user), `not-found` (custom 404).

Dashboard (Dashboard layout: collapsible sidebar + top bar with photo, name, role + link back to Home; sidebar menu changes by role):
- User: `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/payments`
- Operator: `/dashboard/operator`, `/dashboard/operator/add-batch`, `/dashboard/operator/my-batches`, `/dashboard/operator/my-batches/[id]`
- Admin: `/dashboard/admin`, `/dashboard/admin/crops`, `/dashboard/admin/users`, `/dashboard/admin/batches`, `/dashboard/admin/transactions`
- Shared: `/dashboard/profile` (all logged-in users)

Access rules:
- Every dashboard route is protected; logged-out user → `/login` (and after login returns to the attempted page).
- Wrong role opening another role's route → redirect to own dashboard or show Forbidden page.
- Navbar: Home, Harvest Batches, AI Assistant, About; Logged-out shows Login + Register; Logged-in shows avatar dropdown with name, role badge (User/Operator/Admin), Dashboard link (correct role dashboard), Logout. Sticky, active-route highlight, hamburger on mobile.
- Footer: logo + tagline, quick links, crop categories, contact info (email, phone, address), copyright year, social links with new X logo.

## Server modular pattern (required)

Feature-based modules, each with its own route, controller, service and Mongoose model (like Module 57):

```
krishi-hat-server/src/
  app.js, server.js
  config/{db.js, env.js}
  lib/better-auth.js
  middleware/{verifyToken,verifyUser,verifyOperator,verifyAdmin}.js
  modules/
    users/      user.model.js (BetterAuth user + additionalFields), ...
    crop/       crop.model.js, crop.route.js, crop.controller.js, crop.service.js
    batch/      batch.model.js, batch.route.js, batch.controller.js, batch.service.js
    order/      order.model.js, order.route.js, order.controller.js, order.service.js
    payment/    payment.model.js, payment.route.js, payment.controller.js, payment.service.js
    ai/         ai.route.js, ai.controller.js, ai.service.js
    admin/      admin.route.js, admin.controller.js, admin.service.js (stats/users/batches/payments)
    operator/   operator.route/controller/service (stats, batch orders)
  seed/
```

### Database: exactly 5 own collections (Mongoose models)

BetterAuth's auto-created `user`/`session`/`account`/`verification` collections are not counted; treat BetterAuth's user collection as `users` and add extra fields via `additionalFields`.

1. **users** — name, email, image, `role`: `'user' | 'operator' | 'admin'` (default `'user'`), phone, district (one of 64 districts), address, `farmName` (operators), `isVerified` (Boolean, operators; default `false`), createdAt.
2. **crops** — name (unique), `category`: `'Fruit' | 'Vegetable' | 'Rice & Grain' | 'Fish' | 'Honey & Dairy' | 'Spice'`, image, season, description, `isActive` (default true), createdAt.
3. **batches** — `cropId` (ref crops), cropName, category (copied), title, description, image, district, `harvestDate`, `totalKg`, `availableKg` (starts = totalKg), `pricePerKg`, `minOrderKg`, `deliveryCharge`, `status`: `'open' | 'dispatched' | 'delivered' | 'cancelled'` (default `'open'`), operatorName, operatorEmail, farmName (copied from logged-in operator), createdAt.
4. **orders** — `batchId` (ref batches), batchTitle, cropName, image, harvestDate, operatorEmail, farmName (copied), buyerName, buyerEmail, buyerPhone, deliveryAddress, deliveryDistrict, `quantityKg`, `pricePerKg`, `deliveryCharge` (copied at order time), `totalAmount` = quantityKg × pricePerKg + deliveryCharge (server-calculated), `status`: `'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'failed' | 'cancelled'` (default `'pending'`), `paymentStatus`: `'unpaid' | 'paid' | 'refund_pending'` (default `'unpaid'`), `tranId` (unique), createdAt.
5. **payments** — `orderId`, `batchId`, `tranId`, `valId` (valid only), `amount`, `currency` (`'BDT'`), `status`: `'VALID' | 'FAILED' | 'CANCELLED'`, `cardType` (e.g. bKash, VISA), buyerEmail, operatorEmail, cropName, createdAt.

### API endpoints & middleware matrix

| API | Access |
| :--- | :--- |
| `GET /api/batches` (public list: search, category, district, sort, page, limit=9), `GET /api/batches/:id`, `GET /api/crops` (active), `GET /api/batches/:id/reviews` if added | Public |
| `POST /api/orders`, `GET /api/orders/my`, `GET /api/payments/my`, buyer AI endpoints, profile read/update route for own account | `verifyToken`, `verifyUser` (buyer features) |
| `POST /api/batches`, `PATCH /api/batches/:id`, `DELETE /api/batches/:id`, `PATCH /api/batches/:id/status`, `GET /api/batches/:id/orders`, `GET /api/operator/stats`, operator AI endpoint | `verifyToken`, `verifyOperator` (create/update/status also require `isVerified: true`) |
| `POST/PATCH/DELETE /api/crops`, `GET /api/admin/users`, `PATCH /api/admin/users/:id/verify`, `GET /api/admin/batches`, `GET /api/admin/payments`, `GET /api/admin/stats` | `verifyToken`, `verifyAdmin` |
| `POST /api/payment/init` (or order create starts it), success/fail/cancel callbacks, IPN | SSLCommerz callbacks (server routes, no JWT; validate before trusting) |
| `POST /api/ai/...` | own API only; Gemini key server-side only |

Middleware rules (Challenge 2):
- Client sends `Authorization: Bearer <token>` on every protected request.
- `verifyToken`: verify JWT and put user's email on `req.user`. Missing/invalid → **401 Unauthorized**.
- `verifyUser` / `verifyOperator` / `verifyAdmin`: look up user by `req.user.email`, check role (and `isVerified` for batch create/update). Wrong role → **403 Forbidden**.
- **Always filter data by `req.user.email` from the token, never by an email sent in URL/body** (ownership check for operator's batches/orders and buyer's orders/payments).
- verifyToken must also accept BetterAuth JWT (use BetterAuth JWT plugin / JWKS so client can obtain token after login, as in Module 62).

## Auth rules (BetterAuth)

- BetterAuth + MongoDB adapter. `additionalFields`: role, phone, district, address, farmName, isVerified. role default `'user'`, isVerified default `false`.
- Register fields: Full Name, Email, Password, Phone, District (dropdown of 64 districts), Account Type: User (Buyer) or Operator (Farmer group); if Operator → **Farm / Group Name** required.
- **Admin cannot be chosen**; server must whitelist: anything other than `'user'`/`'operator'` → save `'user'`.
- Password validation (errors under field): ≥6 chars, ≥1 uppercase, ≥1 lowercase.
- Login: email/password with validation + error toast for wrong credentials. **Google login** via BetterAuth; Google users get `'user'` role by default.
- Success toast + redirect to dashboard (or attempted page); error toast on failure (e.g. email exists). No browser alerts.
- New operator can log in and view dashboard, but sees banner: "Your account is waiting for admin verification. You can create batches after you are verified." **Add Batch page blocked until `isVerified` is true.**
- Logout clears session and shows toast.
- Trusted origins include deployed client domain; CORS allowed origins include deployed client domain.

## Business rules (all must be enforced server-side)

**Batch creation**
- Only an operator with `isVerified: true` can create a batch, and only from a crop with `isActive: true`.
- Batch saved with `status: 'open'`, `availableKg = totalKg`; operatorName/operatorEmail/farmName copied from logged-in session (never client).
- Crop dropdown on Add Batch shows only active crops. Harvest Date must be a future date; all numbers positive. Validate on client and server.

**Ordering / pre-order**
- A buyer can order only from a batch with `status: 'open'` and whose `harvestDate` has not passed (and `availableKg > 0`).
- `quantityKg` must be a **whole number**, `>= minOrderKg`, and `<= availableKg` (validate client + server).
- Logged-out user clicking Pre-order → `/login` then back to detail page. Operator/Admin: button hidden/disabled with "Only buyers can place orders." Sold out / not open / harvest passed: disabled with reason.
- Order form: Name + Email read-only (from session), Phone, Delivery District, Delivery Address, Quantity (kg), with live summary `kg × pricePerKg + deliveryCharge = total`.
- `totalAmount` is **always calculated on the server**, never trusted from client.
- On submit: server recalculates total, creates order `'pending'/'unpaid'` with unique `tranId`, starts SSLCommerz payment, returns `GatewayPageURL`; client redirects buyer there.
- Sold Out: when `availableKg` reaches 0, batch shows **Sold Out** badge, order button disabled, cannot be ordered.

**Payment (SSLCommerz sandbox, BDT)**
- `success_url`, `fail_url`, `cancel_url` point to the **deployed server** (never localhost in production).
- Success callback: server calls SSLCommerz **validation API** with `val_id`, and checks that **amount and tran_id match the order**. Only if VALID:
  - order → `'confirmed' / 'paid'`,
  - save VALID record in `payments`,
  - reduce batch `availableKg` by order's `quantityKg`,
  - redirect to client `/payment/success`.
- Fail/cancel: order → `'failed'`, save FAILED/CANCELLED record in `payments`, redirect to `/payment/fail` or `/payment/cancel`.
- `/payment/success` shows batch, kg, amount, transaction ID + button to My Orders. `/payment/fail` and `/payment/cancel` say clearly nothing was charged + button back to batch.
- **No overselling (Challenge 4):** after validation, reduce kg with ONE atomic conditional update:
  `Batch.findOneAndUpdate({ _id: order.batchId, status: 'open', availableKg: { $gte: order.quantityKg } }, { $inc: { availableKg: -order.quantityKg } }, { new: true })`.
  If result is null: kg is gone → set order `'cancelled'` with `paymentStatus: 'refund_pending'` (keep VALID payment record for refund) and redirect to success page with a "sold out, refund pending" message. Never read-subtract-save in JS.
- Test with SSLCommerz sandbox test cards/mobile banking numbers. Idempotency: repeated callback for same tranId must not double-decrement stock or duplicate VALID payment.

**Batch editing / deleting**
- Operator can edit a batch only while it is `'open'`. `totalKg` cannot be set lower than kg already sold (`totalKg - availableKg`). Keep `availableKg = totalKg - sold` consistent.
- Batch can be deleted only if it has no confirmed orders (confirmation modal; only owner).
- Only the owning operator (`operatorEmail` from token) can edit/delete/change status/view orders of their batches.
- Status buttons on My Batches: Mark Dispatched (open), Mark Delivered (dispatched), Cancel Batch (open, confirm modal warning paid orders become Refund Pending), View Orders.

**Batch status transitions (exact table)**
- `open → dispatched` (owner operator): confirmed orders → `dispatched`.
- `open → cancelled` (owner operator): confirmed orders → `cancelled`, their `paymentStatus` → `'refund_pending'`.
- `dispatched → delivered` (owner operator): dispatched orders → `delivered`.
- `delivered` and `cancelled` are final. Any other change is forbidden (400/409).

**Crops**
- Admin full CRUD. A crop used by **any** batch cannot be deleted (show error toast); Admin can only deactivate it (`isActive: false`). Inactive crops cannot be used for new batches.

**Visibility**
- Buyer sees only their own orders and payments. Operator sees only their own batches and orders of those batches. Admin sees everything.
- Public `/batches` shows `status: 'open'` batches (sold-out included with Sold Out badge). Home shows 6 latest `status: 'open'` and `availableKg > 0`.

**Users / operator verification**
- Admin lists all users, filters by role, verifies/unverifies operators (`isVerified`). Admin cannot demote/verify via registration; role escalation must be impossible through profile update.
- Profile: update Name, Photo, Phone, District, Address (+ Farm Name for operators). Email and role read-only. After save, new name/photo appear in navbar and top bar without logout.

**Search / filter / sort / pagination (Challenges 1 & 3)**
- `/batches`: server-side search by batch title or crop name, filter by crop category and district, sort (`price-asc`, `price-desc`, soonest harvest date), pagination **9 per page** with Previous/Next + page numbers. Backend returns `{ batches, total, page, totalPages }`. Query built in batch service in MongoDB, never `.filter()` on client. Filters live in URL (`useSearchParams` + `router.push`), reload keeps results; any search/filter/sort change resets to page 1.

**Analytics (MongoDB aggregation, `$match`, `$group`, `$sum`)**
- Operator overview: Total Batches, Open Batches, Total Kg Sold, Total Revenue (BDT) (sum of VALID payments for this operator's batches).
- Admin overview: Total Users, Total Operators (with count waiting verification), Total Batches, Total Revenue (BDT) + 1 chart from aggregation (e.g. revenue by crop category or orders per month).
- Operator batch orders summary: total orders, total kg sold, kg left, revenue for that batch.

**AI (Gemini, required)**
- Gemini API key only on Express server in `.env`; client calls own `/api/ai/...`, never Gemini directly; code in `modules/ai`.
- Clear system instruction (friendly farm-produce assistant, stays on topic).
- Send real DB data where sensible (open batches / crop list) so answers are about KrishiHaat.
- UI: loading state while thinking + friendly error message for failure or free-tier limit.
- User decisions: plain `.js` / `.jsx` everywhere; Tailwind + shadcn/ui style on Base UI (`@base-ui/react`, do not use Radix); light Motion animations; direct ImgBB upload; one basic AI feature (Harvest Assistant); both apps deployed on Vercel. Do not add optional features unless the user asks.
- Reachable from navbar or right dashboard; README must describe the AI feature.
- Basic feature chosen: Harvest Assistant chatbot (recommends open batches from DB data; buyer-facing, via our `/api/ai/...` endpoint).

## Dashboard & page content requirements

- **Home:** hero headline "Pre-order This Season's Harvest, Straight From the Farmer" + subtitle + buttons Browse Harvests (`/batches`) and Sell Your Harvest (`/register`); Motion animation; dynamic "Open Harvest Batches" (6 latest open with availableKg > 0, equal-size cards: image, title, crop, district, harvest date, price/kg, available kg, farm name, View Details); "How KrishiHaat Works" 4 steps (Choose a Harvest → Pre-order in kg → Pay Securely → Get It Delivered After Harvest); extra themed section (e.g. Crops in Season, Why Buy From Farmers); footer.
- **Batches page:** open batches, grid 3/2/1 cols, Sold Out badge + disabled order, friendly empty state, server search/filter/sort/pagination (9/page, URL state).
- **Batch details:** large image, title, crop + category, description, district, harvest date, price/kg, min order, delivery charge, available kg of total kg (progress bar), operator summary (farm name, operator name, district), Pre-order flow; nonexistent id → Not Found.
- **User dashboard:** stats cards Total Orders, Active Orders (confirmed + dispatched), Total Kg Purchased, Total Spent (BDT). Orders table/cards: image, batch title, farm name, kg, total, harvest date, order status badge + payment badge (Unpaid/Paid/Refund Pending), status filter (All/Confirmed/Dispatched/Delivered/Cancelled/Failed). Payments history from `payments`: batch/crop, amount, tranId, method, status (VALID/FAILED/CANCELLED), date.
- **Operator dashboard:** verification banner if unverified; 4 stat cards via aggregation; Add Batch form (active crops dropdown, title, description, image, district, harvest date future, totalKg, pricePerKg, minOrderKg, deliveryCharge; operator fields read-only from session); My Batches table (image, title, crop, harvest date, sold/total kg, price/kg, status badge) with Edit/Delete/status buttons/View Orders; Batch Orders page (buyer name, phone, delivery district, address, kg, amount, order status, payment status + summary).
- **Admin dashboard:** 4 stat cards via aggregation + 1 chart (Recharts or similar); Crops CRUD page (table: image, name, category, season, Active/Inactive; add/edit modal or page; activate/deactivate; delete only if unused); Users page (photo, name, email, role, district, joined date, operator verification status; role filter; verify/unverify); All Batches read-only table with status filter; Transactions table from `payments` (tranId, buyer, operator, crop, amount, method, status, date) with status filter + total valid revenue above table.
- **Profile:** shared, as above.
- **Seed data (`npm run seed` on server):** at least 8 crops, 2 verified operators, 10+ batches (some sold out, some dispatched/delivered), a few paid orders; create admin + test accounts (Admin, verified Operator, User) and document credentials in README.
- **UX requirements:** loading states/skeletons on public + dashboard routes; custom farm-themed 404 (`not-found`) with Back to Home; Sonner/react-hot-toast for all auth, CRUD, status, payment actions and errors (no browser alerts); friendly empty states; confirmation modal before delete/cancel; responsive mobile/tablet/desktop; consistent status badge colors; consistent heading/button/navbar styles; equal card heights; new X logo.
- **Optional (only if user asks later):** rating & review, second AI feature, PDF invoice, Bangla/English toggle, dark/light mode.
- **Deployment checklist:** server production working with no CORS/404/504 errors; live link error-free on landing; no error on reloading any route; logged-in user not redirected to login on reloading private routes; production client domain in BetterAuth trusted origins and server CORS allowed origins; SSLCommerz callback URLs point to deployed server; README with project name, purpose, live URL, admin/operator/user credentials, key features, npm packages; ≥20 client commits, ≥12 server commits.

## Environment variables

Client (`.env.local`):
- `NEXT_PUBLIC_API_URL` (deployed server base URL)
- `NEXT_PUBLIC_SITE_URL` (client app URL)

Server (`.env`):
- `PORT`, `NODE_ENV`, `MONGODB_URI`, `DB_NAME` (default `krishihaat`)
- `CLIENT_URL` (CORS + trusted origin), `SERVER_URL` (SSLCommerz callbacks base)
- `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (= **client URL**; `/api/auth/*` is rewritten from Next.js so cookies/OAuth stay first-party), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- JWT: BetterAuth JWT plugin signs/verifies with the BetterAuth secret + JWKS (no separate `JWT_SECRET`)
- `SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASSWORD`, `SSLCOMMERZ_IS_LIVE=false`
- `GEMINI_API_KEY`, `GEMINI_MODEL`
- `IMGBB_API_KEY` (server-side upload endpoint only)
- Seed admin credentials (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`)

## Build plan (12 steps — do them in order, one at a time)

1. Client + server base setup, `.env`, DB connection.
2. BetterAuth (with Google login), role, JWT and verify middleware.
3. Navbar, Footer, Main layout, Dashboard layout, protected routes.
4. **Deploy once now** (both Vercel: client as Next.js project, server as Vercel serverless Express) to catch CORS/cookie issues early.
5. Admin: crop CRUD + operator verification.
6. Operator: create, edit, delete batch, status changes.
7. Home, batches (search, filter, sort, pagination), details page.
8. Order + SSLCommerz payment + atomic stock update (no overselling).
9. Remaining dashboards for all three roles + profile.
10. Gemini AI assistant.
11. Loading, 404, toast, responsive polish, seed data.
12. Final deploy, live testing and README.

Status: **Step 1 not started** (awaiting user's go-ahead).

## Next.js 16 caveat

This Next.js version differs from older training data. Before writing framework code, consult the bundled docs in `node_modules/next/dist/docs/` and the rules in `node_modules/next/AGENTS.md`. Remember `cacheComponents: true` and `partialPrefetching: true` affect async server components and Suspense boundaries.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
