# Rancorous — Next.js Rewrite

A 1:1 (and then some) port of the PHP Rancorous luxury wellness store to **Next.js 16 + TypeScript + Tailwind v4 + MySQL**.

## Stack
- **Next.js 16** (App Router, Turbopack, React 19)
- **MySQL** via `mysql2/promise` (reuses your existing `rancxnqk_rancorous` schema — no migration needed)
- **JWT cookies + bcrypt** for auth (replaces PHP sessions)
- **Zustand** for AJAX cart & wishlist (localStorage for guests, DB-synced for logged-in)
- **Stripe** Checkout for payments + webhook for order confirmation
- **Tailwind v4** with the same gold (#d4af37) / black (#0a0a0a) luxury design tokens
- **Playfair / Cormorant / Montserrat / UnifrakturMaguntia** fonts via `next/font`

## First-time setup

1. **MySQL** — make sure xampp's MySQL is running. In phpMyAdmin import:
   ```
   public_html/rancxnqk_rancorous.sql
   ```
2. **Env** — edit `.env.local`:
   - `DB_USER` / `DB_PASS` — xampp defaults are `root` with empty password
   - `STRIPE_SECRET_KEY` / `STRIPE_PUBLISHABLE_KEY` / `STRIPE_WEBHOOK_SECRET`
   - `JWT_SECRET` — change to a long random string
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD`
3. **Assets** — old `uploads/`, `logo.png`, hero images, etc. are served *transparently* from xampp via a Next.js rewrite (`/legacy/*` → `NEXT_PUBLIC_ASSET_BASE/*`). Just keep Apache running.
4. **Run**:
   ```
   npm run dev
   ```
   → http://localhost:3000

## Route map

| PHP                                   | Next.js                                |
| ------------------------------------- | -------------------------------------- |
| `index.php`, `home.php`               | `/`                                    |
| `shop.php`, `shop_with_filters...`    | `/shop` (filters + pagination + sort)  |
| `product.php`, `product-detail.php`   | `/shop/[id]`                           |
| `addtocart.php`                       | `/cart` (AJAX, zustand)                |
| `wishlist.php`                        | `/wishlist`                            |
| `checkout.php`                        | `/checkout` → Stripe                   |
| `payment-success.php` / `_cancel.php` | `/checkout/success` / `/checkout/cancel` |
| `account.php`, `register.php`, `authenticate.php` | `/account` (tabbed)        |
| `profile.php`, `update_profile.php`   | `/profile`                             |
| `settings.php`                        | `/settings`                            |
| `orders.php`                          | `/orders`                              |
| `contact.php`                         | `/contact`                             |
| `blog.php`, `blogsingle.php`          | `/blog`, `/blog/[id]`                  |
| `becomeaseller.php`, `ourpartner.php` | `/becomeaseller`                       |
| `admin.php`                           | `/admin` (cookie-gated)                |
| `search.php`                          | `/api/search`                          |
| `logout.php`                          | `POST /api/auth/logout`                |
| `header.php`, `footer.php`            | `<SiteHeader>`, `<SiteFooter>`         |

## Enhancements over PHP
- AJAX cart/wishlist — no page reloads
- Server Components + `revalidate` caching → much faster TTFB
- `next/image` for AVIF/WebP + responsive sizes
- Sticky header with scroll-aware hide/show, full-screen mobile menu
- Sonner toast notifications
- Type-safe DB layer (mysql2 promise pool + reusable helpers)
- `httpOnly` + `sameSite=lax` JWT cookies (more secure than PHP sessions on shared hosting)
- Stripe Checkout (hosted, PCI-compliant) replaces custom flow

## Stripe webhook (local)
```
stripe listen --forward-to http://localhost:3000/api/stripe/webhook
```
Copy the `whsec_…` into `STRIPE_WEBHOOK_SECRET`.

## Admin
Visit `/admin`, sign in with `ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env.local`.
