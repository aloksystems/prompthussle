# PromptHussle

An India-first festival AI image prompt library built with Next.js 14, TypeScript, Tailwind CSS, shadcn/ui-style components, NextAuth, and Prisma.

## Local setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `DATABASE_URL` to a PostgreSQL database.
3. Generate the Prisma client and create the schema:

   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. Configure at least one sign-in provider (Google OAuth and/or SMTP email magic links), then start the app:

   ```bash
   npm run dev
   ```

The sample catalog contains 13 festivals and five face-preserving prompts per festival. Example image URLs are visual concept placeholders; replace them with licensed images generated from each exact prompt before production.

## Commands

- `npm run dev` — local development server
- `npm run lint` — ESLint
- `npm run typecheck` — TypeScript check
- `npm run build` — production build
- `npm run db:generate` — generate Prisma Client
- `npm run db:push` — apply the Prisma schema to the configured PostgreSQL database
- `npm run db:seed` — upsert festival and prompt sample data

To grant admin access, sign in once, then set the matching `users.role` value to `ADMIN` in PostgreSQL. Do not grant roles based only on an unverified environment-provided email.

## Integrations

Google OAuth and email magic link providers are enabled when their credentials are present. Razorpay checkout requires API credentials and monthly/yearly plan IDs; Stripe checkout uses one-time checkout sessions. Pro status changes only after a valid signed provider webhook. Anonymous prompt copies are rate-limited through Upstash in production.

Example images and the app never receive or store a user's uploaded face photo; image generation happens in the user's selected third-party AI tool. Face-lock wording is guidance, not a guarantee of generated identity.
