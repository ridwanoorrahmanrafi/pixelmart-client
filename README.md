# PixelMart — Digital Product Marketplace (Client)

Next.js App Router frontend for **PixelMart**, featuring a fresh **Swiss Atelier Cobalt & Slate** daylight interface, Firebase Authentication (email/password + Google popup with automatic redirect fallback), role-based dashboards (Buyer, Seller, Admin), Stripe server-verified checkout, private file downloads, and a Gemini AI product concierge.

## Live URLs

- **Live Site:** https://pixelmart-client-inky.vercel.app
- **Backend API:** https://pixelmart-server-pearl.vercel.app

## Key Features

- **Public Storefront:** Split editorial hero with reusable search bar, Featured (6 limit), Trending, Recently Added, Featured Studios, Why Choose PixelMart, Customer Reviews (6 genuine MongoDB reviews), How It Works, and Gemini AI Concierge.
- **Discovery & Comparison:** URL-synced backend search/filters (category, min/max price, rating, file format), sorting, pagination, and side-by-side comparison of up to 3 products (Optional 2).
- **Three Role-Based Dashboards (Responsive Sidebar Shell + Live Recharts):**
  - **Buyer:** Overview, My Purchases (private downloads + version update badges, Optional 5), Wishlist (Optional 1), My Reviews CRUD, Profile.
  - **Seller:** Overview with live charts, Add Product (private file upload), My Products (Admin rejection reasons + release updates), Sales, Earnings (90% net / 10% fee), Read-only Reviews, Seller Profile + Verification (Optional 4).
  - **Admin:** Overview with 4 live aggregation charts, Users (role changes, block/unblock, sole-Admin guard), Seller Applications & Verification, Product Moderation (required rejection reason modal), Categories CRUD, **separate** Orders & Payments Audit Log pages, Review Moderation (required reason modal), Coupons CRUD (Optional 3).
- **Authentication:** Firebase Auth (`onAuthStateChanged` reload-safe hydration, ImgBB profile upload, strict Buyer default, no email verification or forgot password).

## npm Packages Used

`next`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `firebase`, `framer-motion`, `recharts`, `lucide-react`, `react-hot-toast`, `sweetalert2`, `typescript`, `eslint`, `eslint-config-next`.

## Local Development

```bash
cp .env.example .env.local
# Fill NEXT_PUBLIC_API_URL and NEXT_PUBLIC_FIREBASE_* values
npm install
npm run dev
```
