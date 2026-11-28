# PRD — PromptHussle (Indian Festival AI Image Prompt Platform)

## 1. Overview
PromptHussle is a **free + freemium** web platform where Indian users discover, copy, and use **AI image prompts** for every major Indian festival — Diwali, Holi, Navratri, Eid, Bakrid, Chhath Puja, New Year, Bhai Dooj, Raksha Bandhan, Ganesh Chaturthi, Onam, and more. Each prompt is tested, shown with its **example output image**, and works with **ChatGPT, Google Gemini (Nano Banana), Midjourney, and other AI image tools**. Users upload their own photo, paste the prompt, and get a festival-ready portrait in one generation.

> **Core promise:** “Upload your photo → paste the prompt → get the exact festival look you saw on Instagram — in under 2 minutes.”

## 2. Problem Statement
- Indian festival AI portraits are going viral on Instagram/WhatsApp, but **nobody knows the exact prompt** that produced them.
- Existing prompt sites are **global/English-first** and don’t account for Indian skin tones, ethnic wear (saree, lehenga, kurta, sherwani), or festivals like Chhath, Navratri, Eid.
- Prompts scattered across Reels, screenshots, and Telegram groups — **no single, organized, copy-paste library**.
- Generic prompts **change the face** — users want to stay recognisable (identity preservation / face-lock is the #1 requirement).

## 3. Target Users
| User Type | Description | Need |
|---|---|---|
| **Festival Sharer (Primary)** | 18–35, Instagram/WhatsApp active, wants viral festive DP | Copy-paste prompt, example image, face-preserved output |
| **Creator / Influencer** | Makes Reels, festival content series | Trending prompts, new drops, bulk download |
| **Couple / Family** | Wants matching festival portraits | Couple/family-specific prompts |
| **Prompt Curator (Seller — future)** | Writes high-quality prompts, wants to earn | Marketplace to list premium prompt packs |

## 4. Value Proposition
- **India-first**: Every prompt built for Indian skin tones, outfits, and festival rituals — not generic "festive".
- **Face-lock guaranteed**: Every prompt starts with explicit identity-preservation wording.
- **See before you copy**: Each prompt shows the **exact image it produced** — no guessing.
- **All festivals, one place**: Diwali, Holi, Navratri, Eid, Bakrid, Chhath, New Year, Bhai Dooj, Raksha Bandhan, Ganesh Chaturthi, Onam, Karwa Chauth, Janmashtami, Independence Day.
- **Works everywhere**: ChatGPT, Gemini (Nano Banana), Midjourney, DALL·E, Stable Diffusion, Leonardo, Flux.

## 5. Core Features

### 5.1 Public (No login)
- **Home** — Hero with search, “Trending This Week”, “Festival Collections” grid.
- **Festival Category Pages** — `/festival/diwali`, `/festival/holi`, `/festival/navratri`, `/festival/eid`, `/festival/chhath`, `/festival/new-year`, etc.
- **Prompt Detail** — example image + full prompt text + “Copy Prompt” button + “Works best with” badges + negative prompt + aspect ratio.
- **Search** — by festival, gender (boys/girls/couple/family), AI tool, style.
- **Filters** — Festival, Gender/Subject, AI Tool, Style (Cinematic / Traditional / Editorial / Funny / Retro), Newest / Trending.

### 5.2 Logged-in Users
- **Save / Favorite** prompts → “My Prompts” collection.
- **Copy history** — recently copied prompts.
- **Submit your own prompt** (community contribution → admin review).
- **Download prompt as image card** (shareable).

### 5.3 Premium (Freemium)
- Free: browse all public prompts, copy **basic** prompts, see watermarked examples.
- **Pro** (₹99/month or ₹499/year): 
  - Unlimited copies + **HD example images (no watermark)**
  - **Exclusive / early-access prompts** (new drops 48h before public)
  - **Prompt bundles** (e.g., “Complete Diwali Pack — 30 prompts”)
  - Ad-free experience.

### 5.4 Marketplace / Seller (Post-MVP)
- Creators upload **premium prompt packs**.
- Platform takes **20% commission**; creator keeps 80%.
- Buyer gets instant download (PDF + copy-paste text).

### 5.5 Admin
- Approve/reject community prompts.
- Feature / pin prompts on home.
- Manage Pro subscriptions.
- Analytics: top festivals, top prompts, copy counts.

## 6. Festival Coverage (Launch)
| Festival | Season | Prompt Themes |
|---|---|---|
| **Diwali** | Oct–Nov | Diya portrait, rangoli, sparkler, saree/lehenga, couple, family, bhai dooj |
| **Holi** | March | White kurta + gulaal, slow-motion colour splash, couple, bazaar scene |
| **Navratri** | Sept–Oct | Garba, dandiya, chaniya choli, kediyu, Dussehra Ravan |
| **Eid / Bakrid** | Mar–Apr / Jun | Eid Mubarak poster, mosque scene, crescent moon, festive dining, Bakrid Qurbani symbolism |
| **Chhath Puja** | Oct–Nov | Riverside ghat, soop, diyas on water, yellow saree, bamboo basket |
| **New Year** | Dec–Jan | Party portrait, car portrait, 2025→2026 transition, confetti |
| **Bhai Dooj** | Oct–Nov | Sibling portrait, tilak ceremony, gifts |
| **Raksha Bandhan** | Aug | Rakhi tying, sibling portrait |
| **Ganesh Chaturthi** | Aug–Sept | Bappa backdrop, modak, visarjan |
| **Onam** | Aug–Sept | Kasavu saree, pookalam, Kerala house |
| **Karwa Chauth** | Oct | Moonlit couple, mehendi, traditional |
| **Janmashtami** | Aug | Krishna theme, dahi handi |

## 7. Business Goals & Success Metrics
| Goal | Metric | 6-month Target |
|---|---|---|
| Traffic | Monthly visitors | 5,00,000 |
| Engagement | Avg. prompts copied / user | ≥ 3 |
| Monetization | Pro conversion rate | 2.5% of active users |
| Retention | 30-day returning users | ≥ 30% |
| Content | Total published prompts | 2,000+ |
| Creator | Community contributors | 100 |

**Revenue streams:** Pro subscription (primary), ads (non-Pro), premium prompt packs (marketplace, later).

## 8. Scope

### In Scope (MVP)
- Public prompt library with festival categories, search, filters, copy button.
- Example image with every prompt.
- User auth (Google + email), save favourites.
- Pro subscription (Razorpay/Stripe).
- Admin panel for content moderation.

### Out of Scope (MVP)
- In-browser image generation (we link out to ChatGPT/Gemini).
- Mobile app (web-first, PWA later).
- Full seller marketplace (phase 2).
- Video prompts (phase 2).

## 9. Assumptions & Constraints
- Prompts are **text-only**; generation happens on third-party AI tools (ChatGPT/Gemini/Midjourney). We are not affiliated with them.
- Example images are generated by the PromptHussle team and owned by us (or licensed).
- Legal: we do not host user photos; face-lock wording is a prompt instruction, not a guarantee of output.
- Ad-supported free tier (Google AdMob / AdSense).

## 10. Acceptance Criteria
- A visitor can land on any festival page, see prompts + example images, and copy a prompt in **one tap** — no login.
- A logged-in user can save favourites and see them in “My Prompts”.
- Pro user sees no ads and can access exclusive prompts.
- Admin can approve/reject a community-submitted prompt.
- All pages are mobile-responsive and pass Lighthouse ≥ 85.