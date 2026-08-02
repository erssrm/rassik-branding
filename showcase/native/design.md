# Native Design Strategy: The Night Session

## 1. Overview & Creative North Star
`app-design/web-latest` is the living-room experience: browse, compare, linger, mouse around a big canvas. The native app is a different ritual entirely — earphones in, one thumb, screen mostly off. It is used on a commute, mid-workout, last thing before sleep. It should not feel like the website "shrunk to fit."

**Creative North Star: "The Night Session."** The chrome recedes; the album art and the music are the interface. Where the web app is bright and browsable, native is dim, tactile, and immersive — closer to holding a record sleeve than reading a page.

This is a design language for `apps/native` (Expo/React Native), delivered here as static HTML mockups so it can be reviewed and iterated on before any component code is written.

## 2. Why Dark-First, Not Just "Dark Mode"
Native **defaults to dark**, but light is a fully working, equally-supported theme — see §7. The default isn't cosmetic indecision, it's a deliberate call:
- **Context**: the app is opened in low light far more than the web dashboard is — commute, night, in bed.
- **Battery**: most target devices are OLED; a near-black canvas is materially cheaper to render.
- **Brand fit**: the real primary (`hsl(239 62% 55.3%)` indigo in light, a soft periwinkle `hsl(239 100% 87.6%)` in dark) reads as a quiet, professional accent on white, but glows convincingly on a dark canvas — it becomes a light source instead of a swatch.

Light mode reuses the exact same real production tokens `admin-latest` and `web-latest` transcribe from `packages/ui` (accessibility, daytime use, or simple preference), and every screen in this folder is *built* in the dark "performance" mode — it's the one shown throughout this document — but the two are switched live from Profile → Appearance, not a hypothetical.

**Note on token history**: an earlier pass of this folder invented its own teal-as-primary palette (the same abandoned draft the pre-`web-latest` `app-design/web` mockup used) — `teal-glow` and `amber-glow` are now grounded in the real `primary`/`warning` production tokens below, matching `admin-latest`/`web-latest` exactly. Only the alias *names* (`ink`, `mist`, `teal-glow`, ...) stay native-specific, as a stand-in for whatever token-resolution layer the real React Native build ends up using — see §7.

## 3. Color System
No new brand hues are invented. The "Night Extension" tokens below are native-specific *alias names* that resolve (via CSS custom properties in `shared/base.css`) to the same real `packages/ui` production tokens `admin-latest` and `web-latest` use — dark values are the real `.dark` theme, light values are the real `:root` theme. See §7 for the mechanism.

| Token | Dark value | Light value | Source token | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `ink` | `hsl(212 63% 11.6%)` | `hsl(231 100% 98.6%)` | `surface` | App canvas. Never pure `#000`/`#fff`. |
| `ink-raised` | `hsl(212 63% 8.0%)` | `hsl(0 0% 100%)` | `surface-container-lowest` | Cards, sheets, list rows. |
| `ink-raised-2` | `hsl(213 35% 18.0%)` | `hsl(218 100% 93.1%)` | `surface-container-high` | Hover / active / pressed state. |
| `ink-text` | `hsl(220 100% 95.9%)` | `hsl(212 63% 11.6%)` | `on-surface` | Primary "on-canvas" text (was hardcoded `text-white`). |
| `mist` | `hsl(226 19% 30.4%)` | `hsl(224 15% 39.6%)` | `secondary` | Secondary text on canvas. |
| `mist-dim` | `hsl(243 7% 49.2%)` | `hsl(243 7% 49.2%)` | `outline` | Tertiary / disabled text, icons. |
| `teal-glow` | `hsl(239 100% 87.6%)` (periwinkle) | `hsl(239 62% 55.3%)` (indigo) | `primary` | The one saturated chrome color — buttons, active tab, progress, focus. Same real `primary` token as `admin-latest`/`web-latest`; no longer teal. |
| `teal-bright` | `hsl(242 100% 93.9%)` | `hsl(239 81% 65.5%)` | `primary-container` | Glow/shadow highlight only, never body text. |
| `amber-glow` | `hsl(36 100% 65.1%)` | `hsl(32 98% 47.0%)` | `warning` | Likes, eyebrows, warmth accents. Sourced from the real `warning` token (genuinely amber/orange in both themes), not `tertiary` — mapping to `tertiary` would make "amber" render teal. |
| `amber-deep` | `#ff9568` (fixed, both themes) | — | — (intentionally fixed) | **Not themed.** Content fill only (a mood tile, decorative icon-tile gradients) — see the mood-tile exception below. |

**Exception — mood/genre tiles**: the mood-tile colors (`#00875f`, `#1e4fd6`, `#ff9568`/`amber-deep`, `#c23b2f`, `#6a3fc2`, `#0f766e`, seen on Home/Search/Mood) are *content*, not chrome. They exist to make a browsable grid scannable, the same way album covers do, and stay fixed in both themes — same reason album art doesn't repaint when you flip your phone's appearance. The "teal + amber only" rule below applies to UI chrome — buttons, nav, indicators — not to editorial content tiles. The vinyl disc (§5) and the device bezel in these mockups are unthemed for the same reason: physical objects, not UI.

## 4. Typography
- **Inter** — matches `admin-latest`/`web-latest`'s real production face (an earlier pass used Plus Jakarta Sans, inherited from the same abandoned draft palette described in §2; corrected for brand continuity across all three platforms). Every headline, label, and body string a person reads.
- **JetBrains Mono** — used only for *measurements*: track duration, timestamps, listener/follower counts, "v1.0.0". Tabular figures stop numbers from jittering as they update (e.g. a live progress clock), and the monospace grid reads as precise/technical against the humanist Inter — a native music player's version of a stopwatch face, and the same readout convention `admin-latest` uses for its stat/ID columns.

| Role | Face | Size / Weight |
| :--- | :--- | :--- |
| Screen title | Inter | 18px / 800 |
| Now-Playing track title | Inter | 24px / 800 |
| Section header | Inter | 15px / 700 |
| Body / list title | Inter | 13px / 700 |
| Secondary / caption | Inter | 11–12px / 500 |
| Eyebrow / tab label | Inter | 9–10px / 700, uppercase, wide tracking |
| Timestamps, counts, versions | JetBrains Mono | 10.5–15px / 500–600 |

## 5. The Signature: Vinyl Now-Playing
The one element this app should be remembered by: `now-playing.html`. The album art sits inside a spinning record — concentric groove rings, an amber label dot at the hub, a thin primary-glow rim-light — instead of a flat square with a play button on top. It's a direct, literal reference to Rassik's catalogue (Bollywood/Hindi playback music has a strong analogue heritage) rather than a generic "big gradient hero."

Supporting details:
- **Ambient backdrop**: the current album art, blurred and darkened, washes the whole screen behind the record — the color of the song bleeds into the room.
- **Waveform scrubber** replaces the flat progress bar — primary-colored bars for played time, dim bars for remaining — a small, tactile, unmistakably-audio touch.
- **Swipe-down affordance** (chevron top-left) implies the real gesture: in React Native this maps to `react-native-gesture-handler` + `reanimated`, dismissing to the mini-player.

## 6. Components

**Tab bar / player** — 5 equal-width slots in one row (`flex-1` each), evenly spaced so the center slot sits flush with Home, Search, Library, and Profile rather than floating above them. Frosted (`glass-darker`), never opaque, with a 1px primary hairline at 10–15% opacity as its only border. The center slot is a plain `play_circle` icon at `teal-glow`, styled the same flat way as its four siblings — no disc, no glow animation, no glass overlay. An earlier pass gave it a miniature spinning-vinyl treatment (echoing the Now-Playing signature at small scale); it read as fussy and inconsistent sitting next to four plain Material icons, so it was simplified back to match them. The vinyl signature stays reserved for `now-playing.html`, where there's room for it to mean something. It's a plain link, not a toggle: tapping it opens the full player. There is deliberately no separate mini-player bar — one persistent, tappable playback entry point, not two.

**Cards / rows** — `round-eight` (12px) radius, matching web. On dark surfaces, cards are `ink-raised` with a `teal-glow/10` hairline instead of a solid `outline-variant` border — glass and hairlines, never a hard box.

**Buttons**
- Primary: solid `teal-glow` pill, `ink` text — the only fully-opaque saturated surface in the UI, reserved for the one action per screen that matters most (Play, Follow-confirm).
- Secondary: `ink-raised` pill with a `teal-glow/20` border and white text.
- Tertiary: text-only, `teal-glow`.

**Motion (for RN implementation, not literal in the static HTML)**
- Tab and mini-player transitions: spring physics via `react-native-reanimated`, not linear easing.
- Now-Playing sheet: gesture-driven swipe-to-dismiss, not a modal fade.
- List/grid loading: shimmer skeleton (`.skeleton` in `shared/base.css` shows the color pairing), not spinners.
- Tab switch and like-toggle: light haptic tick via `expo-haptics`.

## 7. Theming: Light & Dark
This isn't a design intention, it's a working toggle: **Profile → Appearance** (`appearance.html`) lets a person pick Light, Dark, or Match System, and it applies immediately — including to the Appearance screen itself, as a live preview.

**Mechanism**: every `ink-*` / `mist-*` / `teal-glow` / `teal-bright` / `amber-glow` Tailwind color in `shared/tailwind-config.js` resolves to a CSS custom property (e.g. `"ink": "var(--c-canvas)"`). `shared/base.css` defines both value sets — dark on `:root`, light on `:root[data-theme="light"]`. `shared/theme.js`:
- reads the stored preference (`localStorage['rassik-theme']`, one of `light` / `dark` / `system`) and resolves `system` against `prefers-color-scheme`;
- sets `data-theme` on `<html>` **synchronously**, before first paint, so there's no flash of the wrong theme when navigating between pages (this is why it's a plain `<script src="shared/theme.js">` in `<head>`, not deferred, on every app screen);
- exposes `window.RassikTheme.set(pref)` for the Appearance screen's picker to call, and re-applies live if the OS preference changes while `system` is selected.

Because the tokens are the same names every screen already used, **no page markup changes to re-theme** — only `tailwind-config.js` and `base.css` changed. The one exception was `text-white`: it was hardcoded (not a token) wherever it meant "primary text on the canvas," so every such instance was swapped to the new `ink-text` token. Every *other* `text-white` — the mood-tile headings, the mood hero title — was deliberately left alone: that text sits on a fixed content color, not the canvas, and shouldn't move when the canvas does.

**What stays fixed in both themes** (and why): the vinyl disc, the phone bezel/notch in these mockups, and all mood-tile fills. Each represents a physical object or fixed content color, not app chrome — see §3's mood-tile exception.

**For the RN build**: this maps directly to `useColorScheme()` + a context provider setting a theme object, or Tamagui/Restyle-style themed tokens — the CSS-variable indirection here is standing in for whatever token-resolution layer the app's component library uses. The token *names* and the dark/light *value pairs* in §3's table are the part worth carrying over exactly.

## 8. Language & Localization
**Profile → Language** (`language.html`) is a real, working picker for English, हिंदी (Hindi), ଓଡ଼ିଆ (Odia), অসমীয়া (Assamese), and বাংলা (Bangla) — selection persists (`localStorage['rassik-language']`, via `shared/language.js`) and the current choice shows on the Profile row and is pre-selected when you reopen the picker.

**Scope, stated plainly**: this mockup does not translate its own interface copy into four languages — retrofitting real translations across every screen's English strings is an i18n-library task (`react-i18next`, `expo-localization`, or similar) for the actual RN build, not something a static HTML set should fake with a handful of translated labels that would just be wrong when engineering wires up the real strings. `language.html` says as much in its own footer copy, in-product, rather than pretending the feature is more finished than it is. What *is* fully designed and reusable: the picker pattern itself (native-script primary label + English caption, radio selection, persisted choice reflected in Settings), and the font stack (`Noto Sans Devanagari/Oriya/Bengali`) needed to render Hindi, Odia, and Bangla script correctly — Assamese shares the Bengali script/font.

## 9. Do's and Don'ts

**Do**
- Keep `teal-glow` as the only saturated *chrome* color — active tab, primary button, progress, focus. Scarcity is what makes it read as "signal."
- Let `amber` appear only where warmth is earned: likes, the vinyl label, premium badges. If amber shows up more than teal on a screen, pull it back.
- Keep every floating surface (tab bar, mini-player, now-playing utility row) translucent. Glass is the material that separates native from the web app's flat white chrome.

**Don't**
- Don't invent colors outside the Material-3 set the brand already generated (§3). If a new accent is needed, look for an unused `*-fixed` token before reaching for a new hex.
- Don't use pure black or pure gray — always `ink` / `mist`, which carry the brand's indigo tint (the same neutral undertone `admin-latest`/`web-latest` use).
- Don't put JetBrains Mono on anything a person reads as language (titles, bios, button labels) — it's for numbers only.
- Don't hardcode `text-white` (or any literal color) for text that sits on the canvas — use `ink-text`/`mist`/`mist-dim` so it re-themes. Literal white is only correct on a fixed content color (a mood tile, the vinyl label).
- Don't fake translated copy to make the language picker look "more done." Ship the honest scope note (§8) instead of a handful of translated strings surrounded by untranslated English.

## 10. Screen Inventory
| File | Screen | Notes |
| :--- | :--- | :--- |
| `index.html` | Gallery | Overview of every screen below, open this first. |
| `home.html` | Home / Feed | Continue Listening, Daily Mix, Top Artists, Mood grid, tab bar. |
| `search.html` | Search | Search field, trending chips, mood grid, recent searches. |
| `daily-mix.html` | Daily Mix listing | Reached via Home's Daily Mix "See All". Play All / Shuffle CTA + full 12-track grid. Pushed screen — no tab bar. |
| `top-artists.html` | Top Artists listing | Reached via Home's Top Artists "See All". Vertical artist rows with Follow toggle, reuses `app-design/web-latest`'s artist-list content reskinned to Night Extension tokens. Pushed screen — no tab bar. |
| `artist-details.html` | Artist profile | Ambient hero, stats, Play/Follow, Popular Songs, Albums & Singles, Fans Also Like. Pushed screen — no tab bar. |
| `mood.html` | Mood detail | Reached by tapping any mood tile (Home or Search). Colored hero (content color, not chrome), Play/Shuffle CTA, playlists-in-mood rail, top songs list. One representative mood ("Jai Shri Krishna") stands in for all mood tiles — see note below. Pushed screen — no tab bar. |
| `now-playing.html` | Now Playing | The signature vinyl player — full-screen, no tab bar. |
| `library.html` | Library | Segmented control, create-playlist, playlist rows. |
| `profile.html` | Profile | Stats, grouped settings (incl. Appearance + Language rows, live values), sign out. |
| `appearance.html` | Appearance | Reached via Profile → Appearance. Light/Dark/Match-System picker, applies live. Pushed screen — no tab bar. |
| `language.html` | Language | Reached via Profile → Language. English/Hindi/Odia/Assamese/Bangla picker, selection persists. Pushed screen — no tab bar. |
| `shared/tailwind-config.js` | — | Shared token definitions (Tailwind Play CDN config), loaded by every screen. |
| `shared/base.css` | — | Device-frame mockup chrome, theme CSS custom properties (§7), glass utilities, vinyl/waveform/skeleton styles. |
| `shared/theme.js` | — | Theme resolution + persistence (`RassikTheme`), loaded synchronously in `<head>` on every app screen (not `index.html`). |
| `shared/language.js` | — | Language list + persistence (`RassikLanguage`), loaded on Profile and Language. |
| `shared/follow-toggle.js` | — | Follow/Following toggle (`toggleFollow`, `toggleFollowLabel`), loaded on Top Artists and Artist Details. |

**Navigation map:** Home/Search are the two tab-root entry points into the pushed screens. All Top Artists avatars (Home, Top Artists listing, Fans Also Like) point at the same `artist-details.html` — as a static mockup this stands in for "any artist," the same convention `app-design/web-latest` already used. All mood tiles (Home's 4-tile grid, Search's 6-tile grid) point at the same `mood.html` for the same reason: one fully-designed example demonstrates the pattern rather than shipping ten near-duplicate mood pages. Wire real per-entity routing (`artist-details.html?id=`, `mood.html?slug=`) when this becomes a live React Native screen.
