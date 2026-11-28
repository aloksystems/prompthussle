# TRD — PromptHussle

## 1. Tech Stack
| Layer | Choice | Reason |
|---|---|---|
| Frontend | **Next.js 14 (App Router) + TypeScript** | SEO for festival pages, SSR, fast |
| Styling | **Tailwind CSS + shadcn/ui** | Rapid, consistent UI |
| State | Zustand (favourites/copy state) + React Context | Lightweight |
| Backend | Next.js Route Handlers | Single repo |
| Database | **PostgreSQL** (Prisma ORM) | Relational: prompts ↔ festivals ↔ users |
| Auth | **NextAuth.js** (Google OAuth + Email magic link) | Low friction for Indian users |
| Payments | **Razorpay** (primary, India) + Stripe (global) | UPI, cards, netbanking |
| File storage | **Cloudinary** | Example images, avatars, generated share cards |
| Search | PostgreSQL full-text + trigram (MVP) → Meilisearch (scale) | Festival + keyword search |
| Email | Resend | Transactional (welcome, subscription) |
| Deployment | **Vercel** + **Neon/Supabase Postgres** | Zero-ops |
| Cache | Upstash Redis | Rate limiting, trending cache |
| Analytics | PostHog + Vercel Analytics | Funnels, copy events |

## 2. High-Level Architecture
┌──────────────────────────────────────────────┐
│ Browser (Next.js Client) │
│ Festival pages, Prompt cards, Copy button │
└──────────────────┬───────────────────────────┘
│ HTTPS
┌──────────────────▼───────────────────────────┐
│ Next.js Server (Vercel) │
│ ┌────────────┐ ┌──────────┐ ┌───────────┐ │
│ │ Route │ │ NextAuth │ │ Razorpay │ │
│ │ Handlers │ │ (JWT) │ │ Webhook │ │
│ └─────┬──────┘ └────┬─────┘ └─────┬─────┘ │
└────────┼───────────────┼──────────────┼──────┘
│ │ │
┌─────▼───────┐ ┌────▼─────┐ ┌────▼──────┐
│ PostgreSQL │ │ Redis │ │ Cloudinary│
│ (Prisma) │ │ (Upstash)│ │ (images) │
└─────────────┘ └──────────┘ └───────────┘

text

## 3. Database Schema (Prisma-style)

### users
- id (uuid, PK)
- email (unique)
- name
- avatar_url
- role (USER | ADMIN) — default USER
- is_pro (bool, default false)
- pro_expires_at (timestamp, nullable)
- created_at

### festivals
- id (uuid, PK)
- name (e.g., Diwali, Holi, Navratri)
- slug (unique, e.g., `diwali`)
- description (SEO text)
- hero_image_url
- sort_order (int)

### prompts
- id (uuid, PK)
- festival_id (FK → festivals.id)
- title (e.g., “Diwali Night Diya in Hands — Girls”)
- slug (unique)
- prompt_text (text — full copy-paste prompt, **public** for free prompts)
- negative_prompt (text, nullable)
- example_image_url (Cloudinary)
- aspect_ratio (e.g., `9:16`, `4:5`, `1:1`)
- subject_type (enum: BOYS, GIRLS, COUPLE, FAMILY, KIDS, GENERAL)
- style (enum: CINEMATIC, TRADITIONAL, EDITORIAL, FUNNY, RETRO, MINIMAL)
- works_best_with (string[] — e.g., `["ChatGPT", "Gemini", "Midjourney"]`)
- is_premium (bool, default false)
- is_featured (bool, default false)
- status (enum: DRAFT, PENDING, APPROVED, REJECTED)
- copy_count (int, default 0)
- view_count (int, default 0)
- author_id (FK → users.id, nullable — for community submissions)
- created_at, updated_at

### prompt_tags
- prompt_id (FK)
- tag (string) — e.g., “diya”, “saree”, “rangoli”, “sparkler”, “garba”
- composite PK (prompt_id, tag)

### favourites
- user_id (FK)
- prompt_id (FK)
- created_at
- composite PK (user_id, prompt_id)

### copies (analytics)
- id (uuid, PK)
- prompt_id (FK)
- user_id (nullable — anonymous allowed)
- copied_at
- device (string, nullable)

### subscriptions
- id (uuid, PK)
- user_id (FK)
- plan (PRO_MONTHLY | PRO_YEARLY)
- amount (int)
- provider (RAZORPAY | STRIPE)
- payment_id (unique)
- status (ACTIVE | CANCELLED | EXPIRED)
- started_at, expires_at

## 4. API Endpoints

### Public (no auth)
- `GET /api/festivals` — list all festivals
- `GET /api/festivals/:slug` — festival detail + its prompts (paginated)
- `GET /api/prompts?festival=&subject=&style=&tool=&q=&sort=&page=`
- `GET /api/prompts/:slug` — prompt detail (public free prompts only; premium prompts show teaser)
- `POST /api/prompts/:id/copy` — increment copy_count (anonymous allowed)
- `GET /api/prompts/trending` — top copied in last 7 days
- `GET /api/prompts/featured`
- `GET /api/prompts/new`

### Auth
- `GET/POST /api/auth/[...nextauth]` — NextAuth (Google + Email)
- `GET /api/auth/session`

### User (auth required)
- `POST /api/favourites/:promptId`
- `DELETE /api/favourites/:promptId`
- `GET /api/favourites`
- `POST /api/prompts/submit` — community submission (status=PENDING)
- `GET /api/me/copies` — copy history

### Payments
- `POST /api/checkout/subscription` — create Razorpay/Stripe subscription
- `POST /api/webhooks/razorpay` — activate Pro on payment success
- `POST /api/webhooks/stripe`

### Admin
- `GET /api/admin/prompts?status=PENDING`
- `POST /api/admin/prompts/:id/approve`
- `POST /api/admin/prompts/:id/reject`
- `POST /api/admin/prompts/:id/feature`
- `GET /api/admin/analytics` — top festivals, top prompts, copies

## 5. Authentication
- **NextAuth.js**: Google OAuth + Email magic link (no password needed for MVP → lower friction).
- JWT session (httpOnly cookie).
- Anonymous users can browse and copy free prompts.
- Protected: `/my-prompts`, `/submit`, `/upgrade`, `/admin`.
- Rate-limit anonymous copy endpoint (Upstash Redis: 60 copies/hour/IP).

## 6. Content & Prompt Quality Rules
- Every prompt **must** open with identity-preservation wording:
  > “Use the uploaded photo as the face reference. Keep the face exactly identical (100% match, natural skin tone, no beautifying or changing facial features).”
- Every prompt must include:
  - Outfit description (saree/lehenga/kurta/sherwani with festival-appropriate colours)
  - Setting/background (diya, rangoli, ghat, garba ground, mosque, etc.)
  - Lighting (warm golden, fairy lights, cinematic)
  - Aspect ratio (`9:16` for Reels/Status, `4:5` for Instagram feed)
  - Negative prompt (blurry face, distorted hands, cartoon, watermark, plastic skin, extra limbs)
- Example image **must** be generated with the exact prompt shown — no mismatch.

## 7. Security
- Premium prompts’ `prompt_text` is **never returned** to non-Pro users (server-side gate).
- Razorpay/Stripe webhook signature verification.
- Zod validation on all inputs.
- Admin actions logged.
- No user photos are stored on our servers (generation happens externally).

## 8. Deployment
- Vercel (app), Neon (Postgres), Upstash (Redis), Cloudinary (images).
- CI: GitHub Actions → lint + typecheck + Playwright smoke.
- Monitoring: Sentry + Vercel Logs.
- Backups: daily DB snapshots.

## 9. Environment Variables
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
CLOUDINARY_URL=
RESEND_API_KEY=
UPSTASH_REDIS_URL=
UPSTASH_REDIS_TOKEN=
NEXT_PUBLIC_POSTHOG_KEY=

text

## 10. Non-Functional Requirements
- LCP < 2.0s on 4G (festival pages are image-heavy → use `next/image` + CDN).
- API p95 < 300ms.
- 99.9% uptime.
- Mobile-first (majority traffic from phones).
- SEO: each festival page indexed with schema.org `ItemList` + `HowTo`.