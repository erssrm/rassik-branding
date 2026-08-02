# Admin Design Strategy: The Mixing Console

## 1. Overview & Creative North Star
`apps/admin` (rasik-admin, live at `localhost:3001`) is where the catalogue actually gets run: verifying artists, publishing tracks, chasing missing SEO metadata, resolving user reports. It is already a genuinely well-built product — real production tokens, `rounded-2xl` tonal cards, glass stat tiles, a working light/dark switch. This folder is not a from-scratch reinvention like `app-design/admin` (the older "Digital Maestro" mockup, which invented its own indigo palette from nothing). It's the same relationship `app-design/web-latest` has to `app-design/web`: **take the real, running app and its real tokens, and push the parts that are inconsistent or unfinished toward the level its best screens already hit.**

**Creative North Star: "The Mixing Console."** An admin panel for a music platform should feel like the operator's side of the glass — the console a sound engineer sits at, not a generic SaaS CRUD scaffold. Stat tiles read as channel meters, status pills read as LED indicators, IDs and counts run in a monospace "readout" face instead of the humanist body font. Nothing about this is skeuomorphic decoration — it's a coherent metaphor for what the screen actually does (dense, numeric, operational data at a glance), applied through the exact same production color/spacing/radius tokens the real app already ships.

This is a design language for `apps/admin`, delivered as static HTML mockups for review before touching component code.

## 2. Source of Truth: One Token Set, Two Apps
Every color, radius, shadow, and type scale below is transcribed from `packages/ui/src/foundations/tailwind-preset.ts` and `packages/ui/src/styles/globals.css` (aliased by `packages/ui/src/themes/rasik-light.css` / `rasik-dark.css`) — **the same preset `apps/web` consumes**, confirmed by reading both apps' `tailwind.config.ts` (`presets: [rasikPreset]` in both). There is no separate "admin theme." `shared/tailwind-config.js` and `shared/base.css` in this folder are the identical token set already used in `app-design/web-latest/shared/` — copied here rather than invented, because inventing a second palette for the same design system would be the exact mistake the old `app-design/admin` made.

**One real difference from web**: admin's `apps/admin/app/layout.tsx` loads **Inter** via `next/font`, not Geist. Unlike `web-latest`, where Inter stands in for a font the CDN can't serve, here Inter *is* the actual production font — no substitution asterisk needed.

| Token | Light | Dark | Usage |
| :--- | :--- | :--- | :--- |
| `surface` | `hsl(231 100% 98.6%)` | `hsl(212 63% 11.6%)` | App canvas |
| `surface-container-lowest` | `#fff` | `hsl(212 63% 8%)` | Cards, tables — the "lifted panel" surface |
| `surface-container` | `hsl(219 100% 94.9%)` | `hsl(218 32% 14%)` | Table header band, zone backgrounds |
| `on-surface` / `secondary` | `hsl(212 63% 11.6%)` / `hsl(224 15% 39.6%)` | `hsl(220 100% 95.9%)` / `hsl(226 19% 30.4%)`* | Primary / secondary text |
| `primary` | `hsl(239 62% 55.3%)` (indigo) | `hsl(239 100% 87.6%)` (lavender) | The one saturated chrome color — CTAs, active states, focus |
| `tertiary` | `hsl(180 83% 30%)` (teal) | `hsl(174 72% 56%)` | Secondary accent — artist-stat icons, pending states |
| `destructive` / `error` | `hsl(0 76% 41.6%)` | `hsl(6 100% 92%)` | Delete actions, incomplete/error states |
| `primary-fixed` / `on-primary-fixed-variant` | — | — | Verified / active / published LED pills (§5) |
| `tertiary-fixed` / `on-tertiary-fixed-variant` | — | — | Pending / unverified / draft LED pills (§5) |

*(dark-mode `secondary-foreground` pairing — see `shared/base.css` for the full 40+ variable set, transcribed verbatim, both themes.)*

Radius: `rounded-2xl` (1rem) is the house radius for every panel — stat tiles, table containers, form sections, profile cards. `rounded-xl` (0.75rem) for inputs, buttons, and small chips. `rounded-full` for pills and avatars. Shadows are the real `--shadow-1`..`--shadow-5` elevation tokens, always faint (see §4).

## 3. Typography
**Inter** — every label, table cell, button, and heading a person reads as language. No second UI face.

**JetBrains Mono** — new to admin, not present in the live app today, and the one deliberate typographic addition this redesign makes. Reserved strictly for *readouts*: entity IDs (`art10`, `g2`, `4ecb5824`), stat values, track durations, dates, follower/track counts. The real app currently sets these in Inter like everything else, which is why a stat block like "22 / 10 / 37 / 0" on the dashboard doesn't visually separate itself from the labels around it. A monospace face for the numbers a person is actually scanning for is the same "instrument readout" logic `app-design/native` used for timestamps — a small, low-risk change that makes every dense list easier to scan.

| Role | Face | Size / Weight |
| :--- | :--- | :--- |
| Page title | Inter | 20–24px / 700 |
| Section header | Inter | 16–18px / 600 |
| Table header | Inter | 10px / 700, uppercase, wide tracking |
| Body / row title | Inter | 13–14px / 600 |
| Secondary / caption | Inter | 11–12px / 500 |
| Stat values, IDs, counts, dates, durations | JetBrains Mono | 12–24px / 600–700, tabular-nums |

## 4. Elevation: Tonal Layering, Not Borders
The real app already mostly follows this; this redesign makes it a hard rule instead of an inconsistency. Depth comes from **stacking surfaces**, never from a drawn line:
- Layer 0 — `surface` (canvas, faint indigo-tinted off-white / near-black).
- Layer 1 — `surface-container` (table header bands, filter-bar zones).
- Layer 2 — `surface-container-lowest` (the actual card/table/form panel — the "lifted paper" layer, `shadow-elevation-1` or `-2` only).

**The one real inconsistency found in the live app**: `apps/admin/app/dashboard/page.tsx` (the dashboard home) still uses the older `rounded-lg shadow` idiom, while every list page (Artists, Tracks, Users, Genres, SEO) has already moved to `rounded-2xl shadow-sm`. `dashboard.html` in this folder is the fix — same stat-tile and card language as the list pages, applied to the home screen so the whole app reads as one system instead of two eras of the same product.

Row/list separation uses `divide-y divide-surface-container/40` — a wash, not a border — exactly as the real `ArtistsTable`/`TracksTable`/`UsersTable` already do. Where a boundary must be felt (rarely), use `outline-variant` at ~15% opacity, never full-strength.

## 5. The Signature: Status LEDs
The one thing every list page in the real app needs and does differently today: **Artists** renders verified/unverified as a filled `primary-fixed/40` pill; **Tracks** gives Published/Draft/Unlisted three different fill treatments; **Genres** uses an outline "ACTIVE" pill; **SEO** uses a solid destructive "Incomplete" pill. Four screens, four status vocabularies for the same underlying idea: is this thing live or not.

This redesign standardizes one `StatusLED` pattern, used identically everywhere: a small 6px dot in the semantic color, plus an uppercase label, on a quiet tinted-transparent background — closer to a console's status light than a badge:

```
<span class="inline-flex items-center gap-1.5 pl-2 pr-2.5 py-1 rounded-full bg-{color}-fixed/30">
  <span class="w-1.5 h-1.5 rounded-full bg-{color}"></span>
  <span class="text-[10px] font-bold uppercase tracking-wider text-on-{color}-fixed-variant">{label}</span>
</span>
```
- **Live / good** (Verified, Published, Active, Complete, Indexed): `primary` dot.
- **Pending / neutral** (Unverified, Draft, Pending): `tertiary` dot.
- **Needs attention** (Incomplete, Inactive, Unlisted): `destructive` dot, on `destructive/10`.

Every list screen in this folder (`artists.html`, `tracks.html`, `genres.html`, `seo.html`) uses this exact pattern. It's the smallest possible change with the widest payoff: once it's a shared component, "does this list correctly show me what's live" stops being a per-page design decision.

## 6. Components

**Stat tiles** — `rounded-2xl` panel, tinted `bg-{accent}/10`, icon in a `{accent}/20` chip, JetBrains Mono value, Inter uppercase label. Identical shape on every list page and now the dashboard too (§4). Hover: `hover:shadow-md hover:scale-[1.01]`, matching the real `StatCard`.

**Buttons**
- Primary: solid `primary`, `on-primary` text, `rounded-xl`, `shadow-lg shadow-primary/20` — reserved for the one committing action per screen (Add Artist, Save, Sign in with Authentik).
- Secondary/Outline: `surface-container` fill or bordered, `primary` text — filters, Cancel.
- Destructive: `destructive` fill or text-only, reserved for delete/remove.

**Tables** — `surface-container-lowest` panel, `surface-container/30` header band, `10px` uppercase Inter headers, `divide-y divide-surface-container/40` rows, `hover:bg-surface-container/10`. Row-level actions collapse into a single kebab `ActionMenu` (View / Edit / Verify / Delete), destructive item in `destructive` text — matches the real `ActionMenu` pattern exactly.

**Forms** — `FormLayout`'s real two-column shape: fields in a `surface-container-lowest rounded-2xl` card (`lg:col-span-8`), an `ImageUpload` dropzone + secondary cards (verification toggle, status) in a right rail (`lg:col-span-4`). Inputs are borderless `bg-surface-container rounded-xl h-11`; errors switch to a `destructive` ring plus inline message, never a border-only cue.

**Sidebar** — unchanged structural pattern from the real app (fixed 256px, `surface` fill, active route in `primary` weight, no visible rail border) — it already reads clean; this redesign doesn't touch its mechanics, only reinforces the tonal-layering rule already there.

## 7. Theming: Light & Dark
Both fully live in the real app via `next-themes` (`attribute="class"`, `defaultTheme="system"`) — this redesign doesn't add theming, it documents and preserves the exact mechanism. `shared/theme.js` mirrors it: reads `localStorage['theme']` (`light`/`dark`/`system`), resolves `system` against `prefers-color-scheme`, toggles the `dark` class on `<html>` synchronously before paint. Every screen in this folder is built and shown in **light**, matching the live app's default (`defaultTheme="system"`, and the account we reviewed was light-mode-first) — dark is a fully-supported equal citizen, not an afterthought, exactly as it already is in production. Toggle it from the top-nav theme control on any screen.

## 8. Do's and Don'ts

**Do**
- Reuse the real tokens exactly — if a color isn't in `shared/base.css`, it isn't in the palette. No new hex values.
- Use JetBrains Mono only for numbers a person scans for (IDs, counts, dates, durations) — never for a label, title, or button.
- Keep `primary` scarce — one solid CTA per screen. Everything else is tonal (`/10`, `/20`, `/40` opacity fills).
- Use the one `StatusLED` pattern (§5) everywhere a live/pending/attention state is shown.

**Don't**
- Don't draw a border to separate sections — shift `surface`→`surface-container`→`surface-container-lowest` instead (§4).
- Don't reintroduce the dashboard's old `rounded-lg`/flat-`shadow` idiom — every panel in this app is `rounded-2xl` with an elevation-token shadow now.
- Don't invent a fifth status-badge treatment for a screen this folder doesn't cover — extend `StatusLED`, don't design a new one.
- Don't use the generic shadcn `Card` primitive (`rounded-xl border`) outside auth screens — feature UI uses the app's own `rounded-2xl bg-surface-container-lowest shadow-sm` idiom.

## 9. Screen Inventory
| File | Screen | Notes |
| :--- | :--- | :--- |
| `index.html` | Gallery | Overview of every screen below, open this first. |
| `login.html` | Sign in | Authentik SSO card — real copy/flow from `apps/admin/app/login`. |
| `dashboard.html` | Dashboard home | Signature screen: stat tiles brought onto the `rounded-2xl` system, plus a weekly-activity readout and top-tracks rail the real dashboard doesn't have yet — see §4. |
| `artists.html` | Artist Management | Stat tiles, All/Verified/Pending tabs, search, table with `StatusLED`, row actions. |
| `artist-detail.html` | Artist profile | Avatar/stat/linked-account rail + Tracks/Albums tab table — mirrors the real `artist-detail-view`. |
| `artist-form.html` | Add/Edit Artist | `FormLayout` two-column pattern: identity fields + platform association, image upload + verification toggle rail. |
| `albums.html` | Album Management | Cover-art table, artist(s)/track-count/release-date columns, `StatusLED` for Public/Private visibility. |
| `tracks.html` | Track Management | Filter row (Status/Genre/Artist selects), cover-art table, `StatusLED` for Published/Draft/Unlisted. |
| `playlists.html` | Playlist Management | Owner + track-count + likes columns, `StatusLED` for Public/Private visibility. |
| `genres.html` | Genre Management | Simplest list — good reference for the base table pattern with minimal chrome. |
| `seo.html` | SEO Management | Metadata audit table, `StatusLED` for Indexed/Incomplete, index toggle switches per row. |
| `users.html` | Users Management | All/Artists/Listeners tabs, contact + location columns, join-date in JetBrains Mono. |
| `shared/tailwind-config.js` | — | Real `packages/ui` tokens (Tailwind Play CDN config), loaded by every screen. |
| `shared/base.css` | — | CSS custom properties transcribed from `packages/ui/src/styles/globals.css` (both themes), plus mockup-only browser-frame chrome. |
| `shared/theme.js` | — | `next-themes`-equivalent resolution + persistence, loaded synchronously in `<head>`. |

**Navigation map**: the sidebar and top nav are identical on every screen and fully linked — open `dashboard.html` and click through like the real app. `artist-detail.html` and `artist-form.html` stand in for "any entity's detail/edit page" the same way `app-design/native`'s `artist-details.html` stood in for any artist; wire real per-entity routing (`/dashboard/artists/:id`) when this becomes live component code.
