# Gazi Sports 24 Apparel (GS Apparel) — Performance Sportswear & Editorial E-Commerce

**Gazi Sports 24 Apparel** (`GS Apparel`) is a premium performance sportswear and athletic outfit e-commerce platform built with Next.js 14 App Router, strict TypeScript, Tailwind CSS design tokens, Prisma ORM, and full admin operations tooling.

---

## Design System & Aesthetic Standard

- **Palette**: Strictly design-token driven — Near-Black Ink (`#171718`), Warm Gallery Cream (`#FFFFF3`), Cream Soft (`#F4F4E6`), Signature Crimson (`#4A0E17` / `#E50914`), with subtle editorial borders (`--line: rgba(23,23,24,0.12)`).
- **Typography**: Clean geometric grotesque via **Inter Tight**, paired with **Cinzel** and **Playfair Display** (`next/font/google`).
- **Layout**: Architectural grid max-width `1440px` across mobile, tablet, and desktop breakpoints.
- **Hero Overlap**: Giant `GS APPAREL` background watermark with floating athlete cutout overlay.

---

## Tech Stack

| Layer | Technology | Responsibility |
|---|---|---|
| **Framework** | **Next.js 14 (App Router)** | ISR, Server Components, dynamic OG metadata, sitemap & robots |
| **Language** | **TypeScript (Strict Mode)** | `noImplicitAny`, strict null checks |
| **Styling** | **Tailwind CSS + CSS Tokens** | Editorial design tokens in `src/styles/tokens.css` |
| **Database** | **Prisma ORM (SQLite local / PostgreSQL prod)** | Atomic order transactions, stock decrement, audit logs |
| **State** | **Zustand** | Shopping bag & direct buy checkout state |
| **Validation** | **Zod** | End-to-end request & form payload validation |
| **Security** | **HTTP Security Headers + JWT** | CSP, HSTS, X-Frame-Options, sliding-window rate limiter, optional Turnstile |

---

## Quick Start (Local Development)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Push schema & seed database:
   ```bash
   npx prisma db push
   npm run db:seed
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Admin Console

- **URL**: `http://localhost:3000/admin/login`
- **Default Email**: `admin@gsapparel.com`
- **Default Password**: `Admin@GS24`

### Capabilities
- **Dashboard (`/admin/dashboard`)**: Today's orders, revenue, order status breakdown, low stock alerts.
- **Orders (`/admin/orders`)**: Create manual orders, status workflow, courier entry (Steadfast), printable invoices, packing slips, CSV export.
- **Products (`/admin/products`)**: Full CRUD, multi-image gallery & color linking, variant matrix, Trending & Signature Product toggles.
- **Site Settings (`/admin/site-settings`)**: Announcement marquee, hero typography & cutout image, collection banner, preview strip, FAQ editor, delivery rates, contact & social links.
- **Staff & Appeals & Queries & Analytics**: Role/permission management, live staff sessions, customer inquiry inbox, and sales analytics.

---

## Production PostgreSQL Deployment

Copy `docs/schema.postgresql.prisma.example` to `prisma/schema.prisma`, set `DATABASE_URL` and `DIRECT_URL` in `.env` / Vercel environment variables, and run `npx prisma migrate deploy`.

---

## License
Proprietary — All rights reserved © Gazi Sports 24 Apparel (GS Apparel).
