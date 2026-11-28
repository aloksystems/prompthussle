# Design Specification — PromptHussle

## 1. Brand Direction
- **Vibe:** festive, vibrant, Indian, modern, Pinterest-meets-Instagram.
- **Tone:** warm, celebratory, desi but premium.
- **Logo:** “PromptHussle” wordmark with a small diya/flame accent or camera-shutter icon.

## 2. Color Palette

### Light Mode (default for SEO pages)
| Token | Hex | Usage |
|---|---|---|
| `--bg` | `#FFFBF5` | Warm off-white page bg |
| `--surface` | `#FFFFFF` | Cards |
| `--text` | `#1C1917` | Primary text (warm black) |
| `--text-muted` | `#78716C` | Secondary |
| `--border` | `#E7E5E4` | Dividers |
| `--primary` | `#E11D48` | Festive rose-red (Diwali/Holi energy) |
| `--primary-hover` | `#BE123C` | Hover |
| `--accent` | `#F59E0B` | Marigold amber (festival accent) |
| `--success` | `#16A34A` | Copy success |
| `--premium` | `#7C3AED` | Pro / locked badge |

### Dark Mode (optional toggle)
| Token | Hex |
|---|---|
| `--bg` | `#0C0A09` |
| `--surface` | `#1C1917` |
| `--text` | `#FAFAF9` |
| `--text-muted` | `#A8A29E` |
| `--border` | `#292524` |
| `--primary` | `#FB7185` |
| `--accent` | `#FBBF24` |

### Festival Accent Gradients
- **Diwali:** `linear-gradient(135deg, #E11D48 0%, #F59E0B 100%)`
- **Holi:** `linear-gradient(135deg, #EC4899 0%, #8B5CF6 50%, #06B6D4 100%)`
- **Navratri:** `linear-gradient(135deg, #F97316 0%, #EAB308 100%)`
- **Eid:** `linear-gradient(135deg, #059669 0%, #D4AF37 100%)`
- **Chhath:** `linear-gradient(135deg, #EA580C 0%, #FACC15 100%)`

## 3. Typography
- **Headings:** `Poppins` (600/700) — friendly, Indian-friendly geometric sans.
- **Body:** `Inter` (400/500).
- **Prompt code block:** `JetBrains Mono` (400) — clearly copyable.
- **Devanagari (Hindi UI option):** `Noto Sans Devanagari`.

| Style | Size | Weight |
|---|---|---|
| Hero H1 | 48px / 3rem | 700 |
| Section H2 | 32px / 2rem | 600 |
| Card title | 18px / 1.125rem | 600 |
| Body | 16px | 400 |
| Small / meta | 14px | 400 |
| Prompt code | 14px | 400 |
| Badge | 12px | 500 |

## 4. Spacing — 8pt Grid
- Unit: **8px**.
- Scale: `4, 8, 12, 16, 24, 32, 48, 64`.
- Page max-width: **1200px** (`max-w-6xl`).
- Gutter: 16px mobile / 24px tablet / 32px desktop.

## 5. Border Radius
- `--radius-sm: 8px` (badges, inputs)
- `--radius-md: 12px` (prompt cards)
- `--radius-lg: 20px` (hero cards, modals)
- `--radius-full: 9999px` (chips, avatar)

## 6. Shadows
- Card default: `0 1px 3px rgba(0,0,0,0.06)`
- Card hover: `0 8px 24px rgba(225,29,72,0.12)` + `translateY(-2px)`
- Modal: `0 20px 50px rgba(0,0,0,0.2)`

## 7. Components

### 7.1 Prompt Card (the hero component)
- **Layout:** Example image (4:5 or 9:16) → overlay on hover → title (2-line clamp) → festival badge + subject badge → “Copy Prompt” button → ♡ favourite icon.
- **Image:** rounded 12px, `object-cover`, lazy-loaded.
- **Overlay on hover (desktop):** gradient bottom + “View Prompt” button.
- **Locked (premium):** 🔒 badge top-right, blurred prompt area, “Unlock with Pro” CTA.
- **Mobile:** tap card → detail; copy button visible.

### 7.2 Buttons
| Variant | Bg | Text | Radius |
|---|---|---|---|
| Primary (Copy Prompt) | `--primary` | white | 10px |
| Secondary | transparent | `--text` | 10px, 1px border |
| Ghost | transparent | `--text-muted` | 10px |
| Premium | `--premium` | white | 10px |

States: hover darken 8%, active scale 0.98, disabled opacity 0.5, **copied state → green with check ✓ for 2s**.

### 7.3 Badges / Chips
- Festival badge: gradient background per festival (see §2).
- Subject badge: `Boys` (blue), `Girls` (pink), `Couple` (purple), `Family` (green).
- Tool badge: “Works with ChatGPT / Gemini / Midjourney” — small outline chips.
- Radius: full, padding 4px 10px, font 12px.

### 7.4 Prompt Code Block
- bg `#1C1917` (dark) or `#F5F5F4` (light), radius 12px, padding 16px.
- Font: `JetBrains Mono` 14px, line-height 1.6.
- Top-right **Copy** button (icon + text).
- Max-height 300px with “Show full prompt” expand.
- Locked state: blur + lock overlay + “Unlock with Pro”.

### 7.5 Navigation Bar
- Height 64px, sticky, bg `--bg/80` + backdrop-blur.
- Left: logo. Center: festival links (Diwali, Holi, Navratri, Eid, More ▾). Right: search icon, ♡, Avatar / “Sign in”.
- Mobile: hamburger → drawer with festival list.

### 7.6 Festival Hero (S2)
- Full-width gradient banner (per festival) + festival name (H1) + 1-line description + prompt count + filter chips below.

### 7.7 Example Image Viewer (S3)
- Large image, click → lightbox (full screen, swipe on mobile).
- Caption: “Generated with this exact prompt.”

### 7.8 Toast
- Bottom-center on mobile, bottom-right desktop.
- Success: green left border; Error: red.

## 8. Layout Patterns

### Home (S1)
1. **Hero** — gradient bg, H1 “Festival AI Photos, Ready in One Tap”, search bar, trending chips.
2. **Trending This Week** — horizontal scroll of prompt cards.
3. **Festival Collections** — grid of festival cards (Diwali, Holi, Navratri, Eid, Chhath, New Year, + “View all”).
4. **How It Works** — 3 steps: Upload photo → Copy prompt → Paste in ChatGPT/Gemini.
5. **New Arrivals** — grid.
6. **Pro CTA banner** — “Unlock exclusive festival prompts”.
7. **Footer** — festival links, tools, legal.

### Festival Page (S2)
- Hero banner (festival gradient) → filter bar (Subject / Style / Tool / Sort) → masonry grid (2 col mobile, 3–4 desktop) → infinite scroll.

### Prompt Detail (S3)
- Two-column desktop:
  - **Left (60%)**: example image + lightbox, prompt code block, negative prompt (collapsible), “Works best with” chips, tags.
  - **Right (40%, sticky)**: title, festival badge, subject/style, Copy button (large), favourite, “Unlock with Pro” if premium, related prompts.
- Mobile: stacked, sticky bottom Copy bar.

## 9. Dark / Light Mode
- **Default: light** (better for SEO + festival colours pop).
- Toggle in navbar; persists via `next-themes`.
- All festival gradients adjusted for dark mode (slightly desaturated).

## 10. Iconography
- **Lucide React**, stroke 1.75.
- Custom festival icons (diya, rangoli, dandiya, crescent, soop) as SVG.

## 11. Accessibility
- WCAG **AA**.
- Contrast ≥ 4.5:1 (festival gradients used only behind white text with overlay).
- Focus ring: 2px `--primary` offset 2px on all interactive elements.
- Alt text on every example image: “Example output: Diwali diya portrait for girls”.
- Copy button: `aria-live="polite"` announcement “Prompt copied”.
- Keyboard: all cards focusable; Enter opens detail; C copies (when focused).
- `prefers-reduced-motion` respected.

## 12. Motion
- Card hover lift: 200ms ease-out.
- Copy success: check icon pop 150ms.
- Page transitions: fade 200ms.
- Confetti burst on Pro upgrade (optional, respect reduced motion).

## 13. Responsive Breakpoints
- `sm` 640, `md` 768, `lg` 1024, `xl` 1280.
- Prompt grid: 2 → 3 → 4 columns.
- Sticky Copy bar on mobile S3.

## 14. Images
- Example images: **4:5** (Instagram) or **9:16** (Reels/Status) — match `aspect_ratio` field.
- WebP/AVIF via `next/image`, CDN (Cloudinary).
- LQIP blur placeholder.
- Watermark on free-tier example images; HD clean for Pro.

## 15. Empty States
- Line-art SVG (diya, rangoli, or camera) + 1 heading + 1 sentence + CTA.
- Example: “No prompts here yet — explore Diwali instead.”

## 16. SEO / Social
- Each festival page: H1, meta description, `ItemList` schema, OG image (festival gradient + top prompt).
- Each prompt: `HowTo` schema + `ImageObject`.
- Share card: 1200×630 with example image + “Copy this prompt on PromptHussle”.