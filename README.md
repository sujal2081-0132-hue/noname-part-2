# NONAME — Wear Your Own Identity

A complete ecommerce site in plain HTML/CSS/JS with a Supabase backend and
WhatsApp checkout (no payment gateway). Deploys on Vercel as a static site
plus one tiny serverless function (`api/config.js`).

## Pages
- Store: `index.html` (home), `shop.html`, `product.html?id=<slug>`,
  `login.html`, `signup.html`
- Admin: `admin/login.html`, `admin/index.html` (dashboard),
  `admin/products.html`, `admin/categories.html`, `admin/orders.html`
- Cart drawer on every store page; checkout saves the order to Supabase,
  then opens WhatsApp with the order pre-filled.

## Features
- Supabase Auth (email/password) + `profiles` with `customer`/`admin` roles
- PostgreSQL: `categories`, `products`, `orders`, `order_items`,
  `newsletter_subscribers`, `profiles`
- Row Level Security on every table (see `supabase/schema.sql`)
- Supabase Storage bucket `product-images` (public read, admin write);
  admin product form uploads images straight to it
- Admin CRUD for products/categories, order status management, dashboard stats
- Newsletter subscription, search/filter/sort, sizes, stock, featured products
- Demo mode: with no env vars set, the site runs on sample data so you can
  preview every page (including admin) before connecting Supabase

## Setup (about 10 minutes)
1. **Supabase**: create a project at supabase.com. In the SQL Editor run
   `supabase/schema.sql`, then `supabase/seed.sql`.
2. **Create your admin**: sign up on the site (or Authentication → Add user),
   then in the SQL Editor run:
   `update public.profiles set role='admin' where email='you@example.com';`
3. **Vercel**: import this folder as a project (framework preset: Other,
   no build command). Add Environment Variables:
   - `SUPABASE_URL` — Project Settings → API → Project URL
   - `SUPABASE_ANON_KEY` — anon/public key (safe in the browser; RLS protects data)
   - `SUPABASE_SERVICE_ROLE_KEY` — service role key, **server-side only**.
     It is never sent to the browser; keep it for future server functions/admin scripts.
   - `WHATSAPP_NUMBER` — your WhatsApp number, digits only with country code,
     e.g. `97798XXXXXXXX` (needed for checkout to open WhatsApp)
4. **Deploy**, open the site, log in at `/admin/login.html`, and replace the
   sample products with your real catalogue.

## Local preview
```bash
npx serve .        # or: python3 -m http.server 8000
```
Without env vars you get demo mode. For local Supabase, copy
`assets/js/config.example.js` to `assets/js/config.js`, fill it in, and add
its script tag before `app.js` — or run `vercel dev` to use real env vars.

## Security notes
- Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend code, `config.js`, or git.
- RLS is the security boundary: guests can read active products, create
  orders and subscribe; only `role='admin'` profiles can write the catalogue,
  read all orders, or upload images.
- Order totals are calculated in the browser for the WhatsApp message —
  always confirm price/stock in the WhatsApp chat before dispatch.
