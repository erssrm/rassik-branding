# Rasik Web — Design Reference (from the real app)

## 1. What this is, and what it isn't
This is **not** a new design direction — it's a faithful, polished reference of `rasik-web` as it actually runs today. Every color, font-size token, spacing value, radius, and shadow in `shared/` is transcribed from the real production source:

| Token source | Real file |
| :--- | :--- |
| Color tokens (light) | `packages/ui/src/themes/rasik-light.css` |
| Color tokens (dark) | `packages/ui/src/themes/rasik-dark.css` |
| Tailwind scale (type/spacing/radius/shadow/motion) | `packages/ui/src/foundations/tailwind-preset.ts` |
| Utilities (glass nav, safe-area padding, fade-in) | `apps/web/app/globals.css` |
| Layout shell (sidebar/header/player) | `apps/web/shared/components/layout/*`, `apps/web/features/player/components/MusicPlayer.tsx` |
| Icons | [lucide](https://lucide.dev) — hand-drawn inline SVGs in the same stroke style (2px, round caps), since this is a static mockup with no icon package |

Where `app-design/web` (the older folder) invented a teal Material-3 palette that the product never adopted, this folder starts from what's actually shipped: an **indigo primary** (`hsl(239 62% 55.3%)`) with a **teal tertiary**, Inter-family sans-serif, and a mature token system the real engineering team already built. If you're deciding what the web app should look like, trust this folder over the older one.

**Font note**: the real app self-hosts **Geist** via `next/font`. Geist isn't available on a public CDN this mockup can safely embed, so **Inter** stands in — closest available geometric-grotesque match, loaded from Google Fonts. Swap it for Geist in the real build; nothing else here depends on the substitution.

## 2. Color System
Full token tables in `shared/base.css` (copied verbatim, not summarized, so there's no transcription drift). Headline pairing:

| Role | Light | Dark |
| :--- | :--- | :--- |
| `background` / `surface` | `hsl(231 100% 98.6%)` — pale indigo-tinted white | `hsl(212 63% 11.6%)` — deep navy |
| `foreground` / `on-surface` | `hsl(212 63% 11.6%)` | `hsl(220 100% 95.9%)` |
| `primary` | `hsl(239 62% 55.3%)` — indigo | `hsl(239 100% 87.6%)` — periwinkle (brighter for dark contrast) |
| `tertiary` | `hsl(180 83% 30%)` — teal | `hsl(174 72% 56%)` — bright teal |
| `border` / `outline-variant` | `hsl(249 19% 80.6%)` | `hsl(226 19% 30.4%)` |

The full Material-3-style set (surface-container-low/…/highest, primary/secondary/tertiary-fixed variants, success/warning/info) is defined but this reference only exercises the roles the real UI actually uses — same discipline as the source.

## 3. Typography
Real scale, real names — `display-*`, `headline-*`, `title-*`, `body-*`, `label-*` (see `shared/tailwind-config.js`). The one **new** convention in this reference is using `font-mono` (JetBrains Mono) for timestamps/durations in track rows and the player scrubber — the real app currently sets those in the body sans font; tabular mono numerals are a small, low-risk polish worth carrying into the real build (numbers stop jittering as the clock ticks).

## 4. The Shell
Every screen (except `now-playing.html`) shares the real app's layout exactly:
- **Sidebar** (`side-menu.tsx`): 240px, fixed, Home / Artists / Radio / My Profile / About Us, active item gets `bg-primary/10 text-primary`.
- **Desktop header** (`header.tsx`): pill search field, language dropdown (`locale-switcher.tsx` — English/हिन्दी/ଓଡ଼ିଆ/বাংলা/অসমীয়া, the exact five locales the real app ships), theme dropdown (`theme-toggle.tsx` — Light/Dark/System via `next-themes`), Login pill.
- **Mobile header + bottom nav** (`mobile-header.tsx`, `mobile-bottom-nav.tsx`): hamburger + search + avatar; Home / Artists / **Play** (raised, primary-filled) / Radio / Profile.
- **Player bar** (`MusicPlayer.tsx`): persistent, 30/40/30 desktop layout (track info / transport / volume+queue), compact mini-bar + full-screen expanded overlay on mobile — see `now-playing.html`.

`shared/theme.js` and `shared/language.js` are real, working (not decorative): they persist to `localStorage` (keys `theme` and `NEXT_LOCALE`, matching the real app's own storage keys) and apply live, including the header's own dropdowns.

## 5. Screen Inventory
| File | Screen | Source component |
| :--- | :--- | :--- |
| `index.html` | Gallery | — |
| `home.html` | Home / landing | `features/landing/components/LandingPage.tsx` |
| `artists.html` | Artists list | `features/artists/components/ArtistGrid.tsx` + `ArtistCard.tsx` |
| `artist-detail.html` | Artist profile | `features/artists/components/ArtistDetails.tsx` |
| `genres.html` | Genres / moods list | `features/genres/components/GenresGrid.tsx` |
| `genre-detail.html` | Genre detail + track list | `features/genres/components/GenreDetailPage.tsx` |
| `search.html` | Search results | `shared/components/layout/header.tsx` (search dropdown, expanded to a full page) |
| `profile.html` | My Profile | `features/profile/components/ProfileContent.tsx` |
| `settings.html` | Settings | `features/settings/components/SettingsContent.tsx` — real scope is just password update; see note below |
| `radio.html` | Radio (coming soon) | `features/radio/components/radio-page.tsx` |
| `about.html` | About Us | `features/about/components/AboutPage.tsx` — copy is the real `en.json` strings, not invented |
| `now-playing.html` | Now Playing (mobile) | `MusicPlayer.tsx`'s mobile-expanded branch |

**Not built** (out of scope, same convention `app-design/native` used): dedicated Albums/Songs listing pages, individual song/playlist detail pages, onboarding, and auth screens. Links that would point to these (e.g. tapping a track) go to `now-playing.html` instead of a dead link — a defensible stand-in, not a real destination.

## 6. Scope note on Settings
The real `/settings` page is, today, just a password-update form — no theme or language controls live there, because those already live in the header (one tap away on every page, not buried in a sub-page). `settings.html` matches that real scope and adds a callout explaining *why*, rather than inventing an "Appearance & Language" section that would contradict the actual information architecture. If Settings grows real estate later (notification prefs, account deletion, etc.), extend this page — don't move theme/language into it.

## 7. What's a deliberate polish, not a translation
A few small, low-risk upgrades layered on top of the faithful transcription — flag these explicitly so nobody mistakes them for "how it already looks":
- **Tabular mono numerals** for durations/timestamps (§3) — the real app uses the body sans font today.
- **Verified-artist badges and Follow/Following states** are shown with more visual variety here (mixed states across the Artists grid) than a single fresh page load would typically show, to demonstrate both states at once.
- The **browser-window frame** around every desktop screenshot is presentation chrome for this gallery only — it doesn't exist in the product and disables itself below 900px so you can review the real, unframed responsive layout.
- **Shell layout: tonal layering instead of borders.** The real app currently separates the sidebar, header, and player bar from content with `border-r`/`border-b`/`border-t` lines. This reference replaces those with `admin-latest`'s approach — no borders between shell regions, only tonal contrast (`md:bg-surface-container/30` on the content column so it reads as a distinct zone from the sidebar) and shadow elevation (`shadow-elevation-1` on headers, a soft upward shadow on the docked player bar/mobile nav instead of a top border). Sidebar nav items also move to `rounded-xl`/`px-4` to match admin's nav-item proportions. No new tokens — same `surface-container`/`shadow-elevation-*` values already in `shared/base.css`, just not used by the shell until now.
