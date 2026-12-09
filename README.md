# Attracta Couture

Editorial e-commerce experience for an Abuja fashion house — bespoke clothing, custom tailoring and ready-to-wear. Built with the **Next.js 16 App Router** and **React 19**.

- **Frontend + API**: Next.js route handlers in `app/api/*`
- **Database**: Neon (Postgres) — JSON documents in a single `collections` table
- **Image storage**: S3-compatible bucket (Supabase Storage)
- **Email**: Resend (welcome, contact, order confirmations)
- **Payments**: bank transfer with proof upload and admin verification

---

## Quick start

```bash
npm install
cp .env.local.example .env.local   # fill in secrets
npm run dev                        # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |

**API docs / Swagger UI:** run the app and open **http://localhost:3000/api-docs** (spec at `/openapi.json`).

---

## Architecture

```
app/
  (site)/        public storefront: home, shop, product, lookbook, about, contact, cart
  (auth)/admin/  admin login
  admin/         protected dashboard (products, orders, messages, subscribers, content)
  api/           route handlers (storefront + admin)
lib/
  db.js          Neon client + schema bootstrap
  storage.js     generic JSON collection layer over Neon (read/append/write/patch/remove)
  catalog.js     product persistence (seeds from products.js on first run)
  site-content.js editable hero + campaigns
  products.js    static seed catalog + collections/lookbook/campaigns
  bank-details.js admin-configurable receiving account for bank transfers
  s3.js          shared S3 upload/download helpers
  admin-auth.js  HMAC-signed admin cookie
  email.js       Resend email helper (wrapEmail, sendEmail)
  paystack.js    legacy Paystack helpers (checkout now uses bank transfer)
components/      cart provider, header/footer, cards, forms
public/          openapi.json, static assets
```

### Data model

All persistence goes through one table, created automatically on first query:

```sql
create table if not exists collections (
  name    text   not null,   -- e.g. 'products.json', 'orders.json', 'newsletter.json'
  seq     bigint not null,   -- ordering within a collection
  data    jsonb  not null,   -- the record
  primary key (name, seq)
);
```

Collections in use: `products.json`, `orders.json`, `contact.json`, `newsletter.json`, `site-content.json`, `bank-details.json`. The first request seeds `products.json` from `lib/products.js`.

### Image uploads

`POST /api/admin/uploads` validates the image (JPEG/PNG/WebP/GIF, ≤10 MB, magic-byte check) and streams it to S3 via `@aws-sdk/client-s3`. The stored `url` is saved on the product's `images[]`.

Payment receipts are uploaded by customers to `POST /api/checkout/payment/upload` (JPEG/PNG/WebP/PDF, ≤10 MB, token-authenticated) and stored privately under `payment-proofs/`. Only signed-in admins can read them through `GET /api/admin/payments/{orderId}/proof`. Keep the bucket private (or the `payment-proofs/` prefix private) so receipts are never public.

### Email (Resend)

`lib/email.js` wraps the Resend HTTP API (`sendEmail`, `wrapEmail`). Sending is **best-effort and non-blocking** — a failed email never fails the request. Emails sent:

- **Newsletter signup** → welcome note to the subscriber.
- **Contact form** → notification to the atelier (`EMAIL_TO`) with `Reply-To` set to the sender, plus an acknowledgement to the sender's own address.
- **Checkout** → confirmation to the customer with bank details and a payment-proof link, plus a new-order notice to the atelier.
- **Payments** → receipt-received acknowledgement, then a payment-confirmed or payment-rejected email once the atelier verifies it.

All user-facing mail is sent to whatever address the visitor provides.

Set `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO` to enable; leave `RESEND_API_KEY` blank to disable.

---

## Environment variables (`.env.local`)

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection string (`sslmode=require`) |
| `S3_ENDPOINT` | S3-compatible endpoint |
| `S3_REGION` | Bucket region |
| `S3_BUCKET` | Bucket name |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | S3 credentials |
| `S3_PUBLIC_BASE` | *Optional* public read base URL (defaults to the Supabase public object URL) |
| `ADMIN_PASSWORD` | Admin login password |
| `ADMIN_SECRET` | HMAC secret for the admin cookie |
| `RESEND_API_KEY` | Resend API key (blank disables email) |
| `EMAIL_FROM` | Sender, e.g. `support@attractacouture.com` |
| `EMAIL_TO` | Atelier inbox for contact/order notifications |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins (e.g. Vercel URL); enables CORS on `/api/*` |
| `NEXT_PUBLIC_SITE_URL` | *Optional* public origin (e.g. `https://attractacouture.com`) used in payment links inside order emails |
| `PAYSTACK_SECRET_KEY` | *Optional legacy* — unused by the bank-transfer checkout |

> **Security:** never commit `.env*` (already gitignored). Rotate any secret that has been shared in plaintext.

---

## API endpoints

CORS is handled by `proxy.js` for `/api/*`. Set `CORS_ORIGIN` to a comma-separated list of allowed frontend origins (e.g. your Vercel domain). Cross-origin requests are allowed only from those origins, with `Access-Control-Allow-Credentials: true` so the admin cookie works; `OPTIONS` preflight returns `204`.

See the interactive docs at **`/api-docs`**. Summary:

**Storefront**
- `GET  /api/products` — list / filter / sort
- `POST /api/checkout` — place order (validates items against catalog, applies promo, writes order)
- `POST /api/contact` — contact form
- `POST /api/newsletter` — subscribe
- `GET  /api/orders` — look up orders by customer email
- `POST /api/orders/cancel` — customer cancels an order (reason required, sent to atelier)
- `POST /api/checkout/payment/upload` — upload a bank-transfer receipt (order + token)
- `GET  /api/payments/verify` — legacy Paystack verification (not used by the bank-transfer flow)

**Admin** (requires `attracta_admin` cookie from `POST /api/admin/login`)
- `POST /api/admin/login` · `POST /api/admin/logout`
- `GET/POST /api/admin/products` · `PATCH/DELETE /api/admin/products/{id}`
- `GET/PUT /api/admin/content`
- `PATCH /api/admin/orders/{orderId}`
- `GET/PUT /api/admin/bank-details`
- `PATCH /api/admin/payments/{orderId}` — confirm or reject a payment
- `GET /api/admin/payments/{orderId}/proof` — stream a private receipt
- `DELETE /api/admin/messages/{index}` · `DELETE /api/admin/subscribers/{email}`
- `POST /api/admin/uploads`

---

## Deployment

### Deploy to Render (whole app: API + frontend)

This repo is a single Next.js app, so the simplest path is one Render **Node web service** that serves both the storefront and the API. `render.yaml` is included.

1. Push the repo to GitHub/GitLab.
2. In Render: **New → Blueprint**, pick the repo (it reads `render.yaml`), or **New → Web Service** with:
   - Runtime: **Node**
   - Build: `npm ci && npm run build`
   - Start: `npm start`
   - Health check: `/`
3. Add the secret env vars (all `sync: false` in `render.yaml`) in the Render dashboard:
   `DATABASE_URL`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_BASE` (optional), `ADMIN_PASSWORD`, `ADMIN_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO`, `CORS_ORIGIN`, `PAYSTACK_SECRET_KEY` (optional).
4. Deploy. Render sets `PORT`; `next start` binds to it automatically.

Notes: the free plan spins down when idle (cold start on first request). No persistent disk is required — data lives in Neon and images in S3.

### Deploy the frontend to Vercel (Render is the backend)

The storefront now reads data through the backend API (`lib/api.js`), and `next.config.mjs` proxies `/api/*` to the backend when `API_URL` is set. So the Vercel deployment runs the UI and forwards all API calls to Render — no database on Vercel.

1. Import the same GitHub repo into Vercel.
2. Framework preset **Next.js**; build `npm run build`, start default.
3. Add env var:
   - `API_URL=https://attracta.onrender.com` (your Render backend).
4. Deploy. All `/api/*` calls (products, checkout, orders, admin, uploads) are proxied to Render, and server-rendered pages fetch product/content data from Render.

Notes:
- Admin pages read Neon directly, so use the admin at the **Render** URL (or add `DATABASE_URL` on Vercel if you want admin there too).
- No `DATABASE_URL`/S3/Resend secrets are needed on Vercel — they live on Render.
- The in-memory rate limiter and CORS are irrelevant for the proxied Vercel frontend (same-origin); CORS on Render matters only for direct cross-origin clients.

### Optional split (Vercel frontend + Render backend)

Neon + S3 remove the filesystem dependency, so the app can split cleanly:

- **Frontend (Vercel):** the storefront + admin UI.
- **Backend (Render):** the `app/api/*` route handlers.

For a split deploy, set `NEXT_PUBLIC_API_URL` on the frontend to the Render backend, add the Vercel domain to `CORS_ORIGIN` on Render, and keep the admin cookie `SameSite=None; Secure` with `credentials: "include"` on admin fetches (already implemented).

---

## Order status workflow

Orders follow a one-way pattern: **received → processing → shipped → delivered**. You cannot move backwards (e.g. processing → received). **Cancelled** is the only branch and is allowed from any state except delivered/cancelled.

- **Customer** (`/orders`, "My orders" in the footer): look up orders by email, see a status timeline, and cancel with a required reason — the atelier is emailed.
- **Admin** (`/admin/orders`): change status via a confirm modal; cancelling requires a reason. Every change is timestamped in `statusHistory` and the customer is emailed automatically.
- Cancelling is blocked once an order is delivered; both customer and admin cancellations record who cancelled and why.

## Bottlenecks addressed

- **CORS** via `proxy.js` (`CORS_ORIGIN`).
- **Admin cookie** uses `SameSite=None; Secure` in production + `credentials: "include"` on admin fetches (cross-domain ready).
- **Rate limiting** on `checkout`, `contact`, `newsletter`, order lookup and cancel (`lib/rate-limit.js`, in-memory — use Upstash/Redis for multi-instance serverless).
- **Body-size cap** (32 KB; admin and payment uploads exempt) in `proxy.js`.
- **Secrets** via env only; rotate anything shared in plaintext.

## Payments (bank transfer)

Checkout creates the order, generates a random `paymentToken` and redirects the customer to `/checkout/payment?order=<id>&token=<token>`. That page shows the receiving account from `bank-details.json` and lets the customer upload a receipt.

1. An admin sets the receiving account at **`/admin/payments`** (bank name, account name, account number, optional sort code/SWIFT/instructions). Nothing is invented by the app — until it is configured, customers are asked to contact the atelier.
2. `POST /api/checkout/payment/upload` validates the token, streams the receipt to private S3 storage and sets the order's `paymentStatus` to **Payment Under Review**.
3. The admin reviews the receipt at **`/admin/payments`** and marks it **Payment Confirmed** or **Payment Rejected** (with a reason). The customer is emailed either way.

Fulfilment status (`received → processing → shipped → delivered`) is separate from payment status (`Pending Payment → Payment Under Review → Payment Confirmed / Payment Rejected`), so the existing order workflow is unchanged. `lib/paystack.js` and `/api/payments/verify` are kept as legacy, unused helpers.

## Business details

Contact/address/social info lives in `lib/business.js` (used by the footer and contact page): Asokoro Ultra modern market, Abuja · 0904 229 5932 · Instagram `@attracta_couture` · TikTok `@attracta.couture` · `support@attractacouture.com`.