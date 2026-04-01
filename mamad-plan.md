# Mamad Games — Pivot Plan

## The Idea
Rebrand GamesPump as **Mamad Games** (משחקי ממ"ד) — instant party games for people stuck together in a mamad (safe room) during missile alerts in Israel. Same zero-friction concept: no signup, no download, open link → play. Hebrew-first.

## Domain
- **mamadgames.com** — Nova buying via Cloudflare
- Point to Render, configure custom domain in Render dashboard
- Update all hardcoded URLs (OG images, meta tags, sitemap, share links, manifest)

## Translation Scope

### Phase 1: Hebrew UI (ship fast)
Everything the player sees needs Hebrew. RTL layout.

**Core pages to translate:**
- `src/app/page.tsx` — homepage (hero, how it works, trust badges, game grid, CTAs)
- `src/app/join/[code]/page.tsx` — join room page
- `src/app/room/[code]/page.tsx` — lobby (player list, invite, game selection, ready/start)
- `src/app/games/[slug]/page.tsx` — SEO landing pages per game

**Game pages (10 total):**
- `src/app/game/[code]/trivia-clash/page.tsx`
- `src/app/game/[code]/word-blitz/page.tsx`
- `src/app/game/[code]/quick-draw/page.tsx`
- `src/app/game/[code]/memory-match/page.tsx`
- `src/app/game/[code]/this-or-that/page.tsx`
- `src/app/game/[code]/speed-math/page.tsx`
- `src/app/game/[code]/emoji-battle/page.tsx`
- `src/app/game/[code]/reaction-speed/page.tsx`
- `src/app/game/[code]/lie-detector/page.tsx`
- `src/app/game/[code]/color-chaos/page.tsx`

**Shared components:**
- `src/components/ShareResults.tsx`
- `src/components/QRCode.tsx` (minimal text)
- `src/components/Loading.tsx`
- Various icon components (mostly visual, little text)

**Data/config:**
- `src/lib/types.ts` — game names, descriptions, avatar names
- `src/app/games/[slug]/page.tsx` — how-to-play steps, keywords
- Trivia questions (need Hebrew question bank)
- Word Blitz letters/words (need Hebrew word list)
- Lie Detector prompts
- This or That prompts

**Meta/SEO:**
- `src/app/layout.tsx` — site title, description, OG tags
- `src/app/sitemap.ts` — update domain
- `src/app/robots.ts` — update domain
- `public/manifest.json` — app name, description
- All `generateMetadata` functions in layouts

### Phase 2: i18n Architecture

**Approach: next-intl (lightweight)**
- Route-based locale: `/he/` (default) and `/en/` (secondary)
- Hebrew is the primary language for mamadgames.com
- Message files: `messages/he.json` and `messages/en.json`
- RTL support: `dir="rtl"` on `<html>` for Hebrew

**Alternative: Simple approach (faster)**
- Since Hebrew is primary and this is urgent, we could just hard-swap all strings to Hebrew
- Add `dir="rtl"` to layout
- Keep English game IDs in URLs
- Skip full i18n framework — just translate in place
- Add English back later if needed

**Recommendation:** Simple approach for speed. Full i18n is overkill for a pivot that needs to ship fast.

### Phase 3: RTL Layout
- Add `dir="rtl"` to `<html>` tag in layout.tsx
- Tailwind RTL: most flexbox/grid layouts work automatically
- Check: text alignment, padding/margin direction, icons that imply direction (arrows, etc.)
- Test: buttons, inputs, game UIs
- Potential issues: canvas-based games (Quick Draw), absolute positioning

### Phase 4: Hebrew Content
- **Trivia questions** — need a Hebrew question bank (can generate with AI)
- **Word Blitz** — need Hebrew word list + letter frequency tuning
- **This or That** — translate prompts, add culturally relevant ones ("פלאפל או שווארמה?")
- **Lie Detector** — translate inspiration prompts
- **Game names** — decide: keep English names (brand recognition) or translate?
  - Option A: Keep "Trivia Clash" etc. (international feel)
  - Option B: Hebrew names: "טריוויה", "מילים בזק", "ציור מהיר" etc.
  - **Recommendation:** Hebrew names for mamad context. More accessible.

### Phase 5: Mamad-Specific Features
- **"מתקפה!" (Attack!) mode** — quick-start that picks a random game and starts immediately. One tap from homepage to playing. Optimized for "siren just went off, 90 seconds to shelter."
- **Offline-capable** — PWA with service worker caching. Internet might be spotty in mamad.
- **Sound toggle** — default OFF (people might not want game sounds during an alert)
- **"שתפו עם השכנים" (Share with neighbors)** — prominent share button with Hebrew text
- **Timer-aware messaging** — "עוד סיבוב? יש עוד זמן" (Another round? There's still time)

## Priority Order
1. ✅ Buy domain (Nova doing now)
2. 🔨 Simple Hebrew swap (translate all strings, RTL layout) — **ship in 1-2 cycles**
3. 🔨 Hebrew game content (trivia, words, prompts)
4. 🔨 Mamad-specific features (quick-start, offline)
5. 🔮 Full i18n (if we want English back later)

## Branding
- **Name:** משחקי ממ"ד / Mamad Games
- **Tagline:** "נכנסים לממ"ד? בואו נשחק!" (Going to the mamad? Let's play!)
- **Tone:** Light, fun, stress-relieving. Not making light of the situation — providing comfort.
- **Logo:** Keep the 🎮 icon, add Hebrew text

## URL Structure
- `mamadgames.com` → Hebrew homepage
- `mamadgames.com/join/[code]` → join room
- `mamadgames.com/games/trivia-clash` → game pages (keep English slugs for now)
- `mamadgames.com/en/` → English version (later, Phase 5)

## Technical Notes
- Render custom domain: add in Render dashboard → SSL auto-provisions
- Need to update `NEXT_PUBLIC_BASE_URL` env var on Render
- All `gamespump.onrender.com` references need updating
- Font: Inter supports Hebrew characters ✅
- Tailwind: RTL works with `dir="rtl"` + logical properties
