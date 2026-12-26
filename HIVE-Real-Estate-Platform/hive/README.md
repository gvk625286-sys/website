# HIVE — AI-Powered Real Estate Platform

**Tagline:** *Find Your Place. Build Your Future.*

A full-stack, production-built real estate web application powered by **Next.js 15 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **Leaflet / OpenStreetMap**, **Zod**, and **SQLite (`node:sqlite`)** — with a ready-to-apply **PostgreSQL / Supabase** migration schema (`supabase/schema.sql`).

## Live Local URL
- `http://localhost:3000` (after running `npm start`)

## Project Directory
`C:\Users\Dell\.gemini\antigravity\scratch\hive`

## Demo Accounts (Local SQLite Demo Data)
All demo accounts are seeded automatically on first load and clearly labeled on `/auth/login`:

| Role | Email | Password | Access |
|---|---|---|---|
| **Admin** | `admin@hive.realestate` | `HiveAdmin2026!` | Full Admin Console, Approvals, Users, Reports, Analytics |
| **Agent** | `elena@hive.realestate` | `HiveAgent2026!` | Seller & Agent Studio, Listings, Inquiries, Tours |
| **Agent** | `marcus@hive.realestate` | `HiveAgent2026!` | Seller & Agent Studio (Manhattan / Commercial) |
| **Agent** | `sofia@hive.realestate` | `HiveAgent2026!` | Seller & Agent Studio (Miami Beach / Coastal) |
| **Seller** | `david@hive.realestate` | `HiveSeller2026!` | Add/Edit Listings, Manage Leads & Tours |
| **Buyer** | `aria@hive.realestate` | `HiveBuyer2026!` | Saved Homes, Tours, Inquiries, Notifications |

## Key Pages
- `/` — Full editorial homepage (Hero + Smart Search, Featured, Locations, Newly Listed, Why Choose HIVE, How It Works, Agents, Testimonials, Newsletter)
- `/properties` — Full discovery engine (Buy/Rent, Location, Category, Price, Beds/Baths, Area, Furnishing, Verified, Sort, Grid/List/Map views, Pagination)
- `/properties/[slug]` — Individual property page (Gallery + Lightbox, Specs, Amenities, Floor Plan schematic, Interactive Map, Nearby Facilities, Agent Card, Contact Seller, WhatsApp Inquiry, Schedule Visit, Reviews, Report Listing, EMI Calculator, Similar Homes)
- `/ai-match` — Natural-language AI search & personalized recommendations (uses OpenAI when `OPENAI_API_KEY` is configured; built-in smart parser fallback works immediately with no key)
- `/compare` — Side-by-side comparison matrix (up to 4 properties)
- `/calculator` — Interactive EMI & Mortgage calculator with Recharts breakdown
- `/dashboard` — User Dashboard (Saved, Recently Viewed, Appointments, Inquiries, Notifications, Search History, Profile & Settings)
- `/dashboard/seller` — Seller & Agent Studio (Add listings with multi-image upload, Manage Listings/Inquiries/Appointments, Recharts Analytics)
- `/dashboard/admin` — Admin Console (KPIs, Property Approval & Verification & Featured controls, User Roles, Moderation Reports, Analytics, Settings)
- `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/reset-password`

## Core API Endpoints
- `GET /api/properties`, `POST /api/properties`
- `GET /api/properties/[id]`, `PATCH /api/properties/[id]`, `DELETE /api/properties/[id]`
- `POST /api/ai-search`
- `GET /api/favorites`, `POST /api/favorites`
- `POST /api/inquiries`, `PATCH /api/inquiries`
- `POST /api/appointments`, `PATCH /api/appointments`
- `GET /api/reviews`, `POST /api/reviews`
- `POST /api/reports`
- `POST /api/newsletter`
- `POST /api/upload` (JPEG/PNG/WebP up to 8 MB into `public/uploads/`)
- `GET /api/dashboard?mode=user|seller`, `PATCH /api/dashboard`
- `GET /api/admin`, `PATCH /api/admin`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`
- `PATCH /api/profile`

## Switching to Cloud PostgreSQL / Supabase
1. Create a Supabase or PostgreSQL project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL Editor.
3. Configure `.env.local` using `.env.example`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `DATABASE_URL`
   - Optional: `OPENAI_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXT_PUBLIC_MAPBOX_TOKEN`.

## Commands
```bash
npm run dev        # Development server
npm run typecheck  # TypeScript check
npm run build      # Production build
npm start          # Start production server on :3000
```
