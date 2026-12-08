# Online Dukan — Full-Stack Next.js E-commerce App

Full-stack e-commerce storefront and admin dashboard built with **Next.js App Router**, **TypeScript**, **MongoDB + Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form + Zod**, and **Tailwind CSS**.

## Features

### Storefront (User Side)
- **Catalog & Discovery**: Home (featured & new arrivals), paginated & filterable `/products` (search, category, subcategory, brand, price range, sort), nested `/categories/[...slug]`, and `/products/[id]` with variants & related items.
- **Cart & Wishlist**: Guest cart & wishlist persisted in `localStorage` via Zustand; automatic cart merge & sync with MongoDB on login.
- **Checkout (COD)**: Authenticated checkout with React Hook Form + Zod validation, server-side stock & price verification, atomic stock deduction, and order confirmation page.
- **Order Tracking & Returns**: Order history with status filters, status timeline, user cancellation (`PENDING` / `CONFIRMED`), and 7-day post-delivery return requests (`DELIVERED` → `RETURN_REQUESTED`).
- **Verified Buyer Reviews**: Only users with a `DELIVERED` order for a product can submit, edit, or delete their review; product ratings recalculate automatically.

### Admin Panel (`/admin`)
- **Dashboard**: Order statistics (Total, Pending, In Progress, Delivered, Cancelled/Rejected, Return Requests), Revenue Ledger (Today, Yesterday, This Week, Last Week, All-Time), recent orders, and low-stock alerts (`stock ≤ 5`).
- **Order Management**: Filterable by status (defaults to `PENDING`), search by order number or customer email, and strictly enforced status transitions with audit history.
- **Product CRUD**: Create, edit, and delete/soft-archive products with React Hook Form + Zod and on-demand ISR revalidation.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), TypeScript, Tailwind CSS v4 |
| Database | MongoDB + Mongoose |
| Auth | Auth.js v5 (`next-auth`) — Credentials (bcryptjs) + Google |
| State | Zustand (`persist` middleware) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod, Server Actions |

---

## Setup & Seed Instructions

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in values:
   - `STORE_NAME` / `NEXT_PUBLIC_STORE_NAME`
   - `MONGODB_URI` (e.g. `mongodb://127.0.0.1:27017/online-dukan` or MongoDB Atlas URI)
   - `AUTH_SECRET` (random secret string)
   - `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` (optional for Google OAuth)

3. **Seed the database** (imports 6,853 products from `backend/products.json` + creates Admin & Demo Customer):
   ```bash
   pnpm seed
   ```

4. **Run development server**:
   ```bash
   pnpm dev
   ```

### Test Accounts (Created by Seed Script)
- **Admin**: `admin@onlinedukan.com` / `Admin@123`
- **Customer**: `customer@onlinedukan.com` / `Customer@123`

---

## Order Status Transition Table

Enforced in `src/lib/order-status.ts` on both server and UI:

| From | To | Allowed Role | Notes |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | Accepts order |
| `PENDING` | `REJECTED` | Admin | Requires reason; restores stock |
| `PENDING` | `CANCELLED` | User / Admin | Requires reason; restores stock |
| `CONFIRMED` | `SHIPPED` | Admin | Handed to courier |
| `CONFIRMED` | `REJECTED` | Admin | Requires reason; restores stock |
| `CONFIRMED` | `CANCELLED` | User / Admin | Requires reason; restores stock |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt`; records `SALE` revenue |
| `DELIVERED` | `RETURN_REQUESTED` | User | Within 7 days of `deliveredAt`; requires reason |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Restores stock; records `REFUND` revenue |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Requires reason |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Because orders use **Cash on Delivery (COD)**:
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do **not** generate revenue.
- Transitioning an order to `DELIVERED` creates a `RevenueEntry` (`type: "SALE"`, `amount: +order.total`).
- Transitioning an order to `RETURNED` creates a `RevenueEntry` (`type: "REFUND"`, `amount: -order.total`).
- Dashboard revenue cards sum `RevenueEntry.amount` over server-computed ranges (`Today`, `Yesterday`, `This Week` starting Monday 00:00, and `Last Week`).

---

## State Management & Cart Sync

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items need instant, optimistic client-side updates across the navbar badge, product cards, and `/cart` page without prop drilling or React Context Provider boilerplate (`useCartStore` and `useWishlistStore` work directly via hooks with `persist` to `localStorage`).
- **Why Local UI State Stays Local**: Form inputs, dropdown toggles, modal confirmations, and quantity selectors before adding to cart are scoped to their components via `useState` / `useActionState` / `react-hook-form`.
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product catalog, stock counts, and prices live in MongoDB and are fetched in Server Components (with ISR/revalidation). Storing them in Zustand would risk stale prices and stock.
- **How Cart Sync Works**:
  1. Guest carts live in `localStorage` via Zustand `persist`.
  2. Immediately upon authentication, `AuthCartSync` calls `PUT /api/cart?mode=merge` with the guest cart items.
  3. The server merges guest items with the user's saved MongoDB `Cart` (summing quantities for identical `productId + variant`, capping at current stock, and dropping inactive/deleted products), then replaces the Zustand store with the merged result.
  4. While logged in, every cart mutation updates Zustand and persists to `/api/cart?mode=replace`.
  5. On logout, the local Zustand cart is cleared while the database cart remains saved for the next sign-in.
