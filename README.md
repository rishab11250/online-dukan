# Online Dukan — Full-Stack Next.js E-Commerce Platform

A complete, production-ready e-commerce storefront and admin console built with **Next.js 16 (App Router)**, **TypeScript**, **MongoDB + Mongoose**, **Auth.js v5**, **Zustand**, **React Hook Form + Zod**, and **Tailwind CSS v4**.

- **Repository**: [github.com/rishab11250/online-dukan](https://github.com/rishab11250/online-dukan)
- **Live Demo**: [online-dukan.vercel.app](https://online-dukan.vercel.app)

---

## Key Features

### Storefront (Customer Side)
- **Catalog & Discovery**:
  - **Home (`/`)**: Static/ISR hero, value propositions, category shortcuts, featured products, and new arrivals.
  - **Products (`/products`)**: Server-side pagination, search, sort (`newest`, `price-asc`, `price-desc`, `rating`), and sidebar filters (category, subcategory, brand, price range).
  - **Categories (`/categories` & `/categories/[...slug]`)**: Nested category and subcategory browsing.
  - **Product Details (`/products/[id]`)**: `generateStaticParams` + ISR, variant selector, stock-aware quantity controls, Add to Cart, Wishlist toggle, `<Suspense>`-wrapped verified reviews, and related products.
- **Cart & Wishlist (Zustand + `localStorage` + DB Sync)**:
  - Guest cart and wishlist persist in `localStorage` across refreshes.
  - Logging in automatically merges the guest cart with the user's MongoDB cart without duplicates, capped at live stock.
  - Authenticated cart changes sync directly to MongoDB; logging out clears local cart state while preserving the DB cart.
- **Checkout & Orders (Cash on Delivery)**:
  - Protected `/checkout` using **React Hook Form + Zod**, server-side price & stock verification, and atomic stock deduction.
  - Order tracking at `/orders` and `/orders/[id]` with status timeline, customer cancellation (`PENDING` / `CONFIRMED`), and 7-day post-delivery return requests (`DELIVERED` → `RETURN_REQUESTED`).
- **Verified Buyer Reviews**:
  - Only customers with a `DELIVERED` order for a product can write, edit, or delete a review.
  - Product average `rating` and `numReviews` recalculate automatically on every review change.

### Admin Console (`/admin`)
- **Visually Distinct Admin Layout**: Dark-slate sidebar with server-side `ADMIN` role enforcement in both layouts and every Server Action / Route Handler.
- **Dashboard (`/admin`)**:
  - **Order Statistics**: Total, Pending, In Progress (`CONFIRMED` + `SHIPPED`), Delivered, Cancelled/Rejected, and Return Requests.
  - **Revenue Ledger**: Today, Yesterday, This Week, Last Week, and All-Time Net Revenue computed via MongoDB aggregation on `RevenueEntry`.
  - **Alerts & Activity**: Recent orders table and low-stock products (`stock ≤ 5`).
- **Order Management (`/admin/orders`)**: Defaults to `PENDING` orders, status filter tabs, search by order number or customer email, and strictly enforced next-status transitions with audit history.
- **Product CRUD (`/admin/products`)**: Create, edit, and delete/soft-archive products with React Hook Form + Zod and on-demand `revalidatePath()` updates.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.3.7 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS v4, Lucide React |
| Database | MongoDB Atlas + Mongoose 9 |
| Authentication | Auth.js v5 (`next-auth`) — Credentials (`bcryptjs`) + Google OAuth |
| Client State | Zustand 5 (`persist` middleware) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod 4 |
| Backend | Server Actions & App Router Route Handlers |

---

## Project Structure

```text
src/
├── actions/                  # Zod-validated Server Actions (auth, cart, order, product, review)
├── app/
│   ├── (store)/              # Public storefront (Home, Products, Categories, Cart, Static pages)
│   ├── (auth)/               # Guest-only Login & Register pages
│   ├── (account)/            # Protected user pages (Checkout, Orders, Wishlist, Profile)
│   ├── admin/                # ADMIN-only Dashboard, Orders & Product CRUD
│   └── api/                  # REST Route Handlers sharing src/lib/services/
├── components/               # UI components (store/, orders/, admin/, providers/)
├── hooks/                    # useCartActions (Zustand + DB sync)
├── lib/
│   ├── services/             # Business logic shared by Route Handlers & Server Actions
│   ├── stores/               # cart.store.ts, wishlist.store.ts
│   ├── validations/          # Shared client/server Zod schemas
│   ├── auth-helpers.ts       # getSessionUser(), requireUser(), requireAdmin()
│   ├── date-ranges.ts        # Today, Yesterday, This Week, Last Week helpers
│   ├── mongodb.ts            # Cached Mongoose connection
│   └── order-status.ts       # Single source of truth for order status transitions
└── models/                   # User, Product, Cart, Order, Review, RevenueEntry
scripts/
└── seed.ts                   # Seeds 6,853 products + Admin & Demo Customer
```

---

## API Endpoints

| Endpoint | Methods | Access | Purpose |
| --- | --- | --- | --- |
| `/api/products` | `GET`, `POST` | Public / Admin | List, filter, paginate, or create products |
| `/api/products/[id]` | `GET`, `PUT`, `PATCH`, `DELETE` | Public / Admin | Get, update, or delete/archive a product |
| `/api/products/[id]/reviews` | `GET` | Public | Fetch product reviews |
| `/api/cart` | `GET`, `PUT` | Authenticated | Fetch, merge (`?mode=merge`), or replace DB cart |
| `/api/orders` | `GET` | Authenticated | User's own orders or Admin's all orders |
| `/api/orders/[id]` | `GET`, `PATCH` | Owner or Admin | Get order details or transition order status |
| `/api/admin/stats` | `GET` | Admin | Dashboard order & revenue ledger statistics |

---

## Getting Started

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Configure Environment Variables
Create `.env.local` using `.env.example` as a template:

```env
STORE_NAME="Online Dukan"
NEXT_PUBLIC_STORE_NAME="Online Dukan"
MONGODB_URI="your-mongodb-connection-string"
AUTH_SECRET="your-random-auth-secret"
AUTH_GOOGLE_ID="optional-google-client-id"
AUTH_GOOGLE_SECRET="optional-google-client-secret"
```

### 3. Seed the Database
Imports 6,853 products from `backend/products.json` and creates test accounts:
```bash
pnpm seed
```

### 4. Run Locally
```bash
pnpm dev
```

### Test Credentials (Seeded)
| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@onlinedukan.com` | `Admin@123` |
| **Customer** | `customer@onlinedukan.com` | `Customer@123` |

---

## Order Status Workflow

All transitions are defined once in [`src/lib/order-status.ts`](src/lib/order-status.ts) and enforced on both the server (`409 Conflict` on invalid transitions) and UI:

```mermaid
flowchart LR
    PENDING --> CONFIRMED
    PENDING --> REJECTED
    PENDING --> CANCELLED
    CONFIRMED --> SHIPPED
    CONFIRMED --> REJECTED
    CONFIRMED --> CANCELLED
    SHIPPED --> DELIVERED
    DELIVERED -->|"Within 7 days"| RETURN_REQUESTED
    RETURN_REQUESTED --> RETURNED
    RETURN_REQUESTED --> RETURN_REJECTED
```

| From | To | Who | Side Effects |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | Admin | — |
| `PENDING` / `CONFIRMED` | `REJECTED` | Admin | Reason required; stock restored |
| `PENDING` / `CONFIRMED` | `CANCELLED` | User / Admin | Reason required; stock restored |
| `CONFIRMED` | `SHIPPED` | Admin | — |
| `SHIPPED` | `DELIVERED` | Admin | Sets `deliveredAt`; records `SALE` (`+total`) in `RevenueEntry` |
| `DELIVERED` | `RETURN_REQUESTED` | User | Allowed within 7 days of `deliveredAt`; reason required |
| `RETURN_REQUESTED` | `RETURNED` | Admin | Stock restored; records `REFUND` (`-total`) in `RevenueEntry` |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | Admin | Reason required |

Terminal statuses: `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Because orders are fulfilled via **Cash on Delivery (COD)**:
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do **not** count toward revenue.
- Marking an order `DELIVERED` inserts a `RevenueEntry` with `type: "SALE"` and `amount: +order.total`.
- Approving a return (`RETURNED`) inserts a `RevenueEntry` with `type: "REFUND"` and `amount: -order.total`.
- Dashboard metrics sum `RevenueEntry.amount` over server-computed ranges (`Today`, `Yesterday`, `This Week` starting Monday 00:00, and `Last Week`).

---

## State Management & Cart Sync

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items require instant updates across the navbar badge, product cards, and `/cart` page. Zustand provides hook-based subscriptions with `localStorage` persistence (`persist` middleware) without wrapping the tree in extra React Context Providers.
- **Why Local UI State Stays Local**: Form inputs, modal confirmations, variant selection, and pre-add quantities stay component-local using `useState`, `useActionState`, and `react-hook-form`.
- **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**: Product prices, stock levels, and active flags live in MongoDB and are rendered via Server Components with ISR and on-demand revalidation, preventing stale client-side pricing or stock.
- **How Cart Sync Works on Login**:
  1. Guest carts live in `localStorage` under `online-dukan-cart`.
  2. Upon authentication, `AuthCartSync` sends local items to `PUT /api/cart?mode=merge`.
  3. The server merges guest items with the user's saved MongoDB `Cart` (summing matching `productId + variant`, capping at current stock, and dropping inactive items), then replaces the Zustand store with the merged result.
  4. While logged in, every cart mutation updates Zustand and persists to `PUT /api/cart?mode=replace`.
  5. On logout, the local Zustand cart is cleared while the database cart remains saved for the next login.

---

## Screenshots

### Storefront — Home
![Online Dukan Home](docs/screenshots/home.png)

### Storefront — Products Catalog & Filters
![Online Dukan Products](docs/screenshots/products.png)

### Admin Console — Dashboard & Revenue Ledger
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Admin Console — Manage Products
![Admin Products](docs/screenshots/admin-products.png)
