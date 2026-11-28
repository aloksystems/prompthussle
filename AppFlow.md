# App Flow — PromptHussle

## 1. Screen Inventory

| ID | Screen | Route | Access |
|---|---|---|---|
| S1 | Home | `/` | Public |
| S2 | Festival Category | `/festival/[slug]` | Public |
| S3 | Prompt Detail | `/prompt/[slug]` | Public (premium gated) |
| S4 | Explore / All Prompts | `/explore` | Public |
| S5 | Search Results | `/search?q=` | Public |
| S6 | Login | `/login` | Public |
| S7 | My Prompts (Favourites) | `/my-prompts` | Auth |
| S8 | Submit Prompt | `/submit` | Auth |
| S9 | Upgrade to Pro | `/upgrade` | Auth |
| S10 | Checkout | `/checkout` | Auth |
| S11 | Profile / Settings | `/settings` | Auth |
| S12 | Admin Dashboard | `/admin` | Admin |
| S13 | Admin — Prompt Moderation | `/admin/prompts` | Admin |
| S14 | 404 / Error | `/not-found` | Public |

## 2. User Journeys

### 2.1 Visitor → Copy Prompt (No Login)
1. Lands on **S1 Home** → sees hero + “Trending This Week” + festival grid.
2. Clicks **“Diwali”** → **S2 Diwali page**.
3. Scrolls prompt cards → clicks one → **S3 Prompt Detail**.
4. Sees example image + full prompt + “Copy Prompt” button.
5. Clicks **Copy** → toast “Prompt copied! Paste it in ChatGPT or Gemini.”
6. `copy_count` increments; prompt appears in “Trending” if it crosses threshold.
7. Banner: “Save this prompt — Sign in with Google” (soft CTA).

### 2.2 Visitor → Save Favourite → Pro
1. On **S3**, clicks ♡ → prompts **S6 Login** (Google one-tap).
2. After login, returns to S3; prompt saved in **S7 My Prompts**.
3. Clicks a **premium prompt** (locked 🔒) → **S9 Upgrade**.
4. Chooses Pro → **S10 Checkout** (Razorpay UPI/card).
5. On success → Pro badge active → premium prompts unlock.

### 2.3 Creator → Submit Prompt → Admin Approve
1. Logs in → **S8 Submit Prompt**.
2. Fills title, festival, subject type, style, prompt text, negative prompt, uploads example image.
3. Submits → status `PENDING` → toast “Submitted for review”.
4. Admin sees it in **S13 Moderation** → approves/rejects.
5. If approved → live on festival page; creator gets credit.

### 2.4 Admin → Moderate → Feature
1. **S12 Admin Dashboard** → sees pending count + top prompts.
2. Opens **S13** → reviews submitted prompt + example image.
3. Approves → sets `is_featured` if high quality → appears on home.

## 3. Screen States

### S1 Home
- **Loading**: skeleton hero + grid.
- **Empty**: fallback “New arrivals” if no featured.

### S2 Festival Page
- **Loading**: skeleton cards.
- **Empty**: “No prompts yet for this festival — check back soon.”
- **Filters applied with no results**: “No prompts match. Clear filters.”

### S3 Prompt Detail
- **Free prompt**: full text visible + Copy button.
- **Premium prompt (non-Pro)**: prompt text blurred/locked + “Unlock with Pro”.
- **Premium prompt (Pro)**: full text + Copy.
- **Copy success**: toast “Copied! Paste in ChatGPT or Gemini.”
- **Copy limit hit** (anonymous): toast “Sign in to copy more prompts.”

### S7 My Prompts
- **Empty**: “No saved prompts yet — Explore festivals.”

### S8 Submit Prompt
- Validation: title required, prompt text min 200 chars, example image required.
- On submit: `PENDING` status, toast.

### S10 Checkout
- Loading: “Creating secure payment session…”
- Success: redirect → Pro badge active, toast.
- Failure: retry.

## 4. Navigation Map (text)
[Home S1]
├─► [Festival: Diwali S2] ─► [Prompt Detail S3] ─► Copy / Favourite
│ └─► [Upgrade S9] ─► [Checkout S10]
├─► [Festival: Holi S2]
├─► [Festival: Navratri S2]
├─► [Festival: Eid S2]
├─► [Festival: Chhath S2]
├─► [Explore S4] ─► [Search S5] ─► [Prompt S3]
├─► [Login S6]
├─► [My Prompts S7] (auth)
├─► [Submit S8] (auth)
└─► [Admin S12] (admin)
├─► [Moderation S13]
└─► [Analytics]

text

## 5. Entry / Exit Points

| Screen | Entry from | Exit to |
|---|---|---|
| S1 Home | Direct, logo, search engine | S2, S4, S5 |
| S2 Festival | Home grid, nav menu, search engine | S3 |
| S3 Prompt | Card click, deep link, share link | Copy (stay), S9, S2 |
| S6 Login | Favourite click, submit, upgrade | Return to `?next=` |
| S9 Upgrade | Locked premium prompt | S10 |
| S10 Checkout | S9 | Success → S3 / S7 |

## 6. Auth Guards
- Public: S1–S5 (browse + copy free prompts).
- Auth: S7, S8, S9, S10, S11.
- Admin: S12, S13.

## 7. Toasts / Micro-flows
- “Prompt copied!” — on every copy.
- “Saved to My Prompts” — on favourite.
- “Submitted for review” — on S8.
- “Welcome to Pro 🎉” — after payment.
- “Daily copy limit reached — sign in for more” — anonymous rate limit.

## 8. Redirect Rules
- After login → `?next=` or home.
- Premium prompt click (non-Pro) → `/upgrade?prompt=<slug>`.
- After Pro payment → back to the locked prompt.