# Rassik marketing site

Standalone, static, no build step. Plain HTML/CSS/JS — host it anywhere (Vercel, Netlify, S3 + CDN, GitHub Pages, or a plain nginx container).

## Positioning

Rassik is presented as a **white-label music streaming platform for businesses** — record labels, streaming entrepreneurs, media companies — not a consumer music app. Two things are load-bearing across every section and must stay consistent if you edit copy:

1. **We don't host anything.** The platform is deployed and configured inside the client's own cloud account, VPC, or on-premises servers — never on infrastructure we operate. Don't reintroduce "we host / managed instance" language.
2. **No sales team.** Every CTA is a direct call, WhatsApp, or email to the person building the platform — not a form or a sales queue.

## Preview locally

```bash
cd rassik-branding
python3 -m http.server 8090
# open http://localhost:8090
```

## Structure

- `index.html` — the marketing page: hero, live product showcase, architecture embed, customization, feature/security/deployment sections, About, FAQ, direct-contact CTA. Full SEO head: title, meta description/keywords, canonical, robots, Open Graph, Twitter Card, and three JSON-LD blocks (`Organization`, `SoftwareApplication`, `FAQPage`).
- `styles.css` — premium **light** theme. Palette, type scale, and radii are the real production light-mode tokens the web/admin apps ship (`hsl(239 62% 55.3%)` indigo, `hsl(180 83% 28%)` teal, Inter + JetBrains Mono) — this site is a visual sibling of the product, not a separate brand. The embedded product showcase and architecture diagram deliberately keep a **dark device-bezel chrome** (`--device-*` tokens) as a fixed contrast element against the light page — not themed, by design.
- `script.js` — hero waveform, channel-strip switching, scroll reveals, count-up stats, mobile nav toggle. The FAQ accordion is native `<details>/<summary>` — no JS required, works with JS disabled, fully crawlable.
- `showcase/{web,admin,native,analytics}/` — self-contained copies of the real static mockups from `app-design/`. The "Channel Strip" section on the homepage embeds these live in an iframe — visitors click through the actual pages, not screenshots. Excluded from `robots.txt` (thin/duplicate content, not meant to rank on their own).
- `architecture/` — self-contained copy of `docs/architecture-portal/`, embedded live in the Architecture section (pan/zoom/click-through diagram). Also excluded from `robots.txt`.
- `assets/logo/` — the real Rassik "R" mark and app icon (PNG, transparent).
- `assets/og-image.png` — 1200×630 social share image (generated via headless Chrome from a throwaway HTML source, not checked in as source).
- `robots.txt`, `sitemap.xml` — swap the `rassik.io` domain for the real one before deploying.

To refresh the showcase content after `app-design/` changes, re-copy the relevant folder:

```bash
cp -R ../app-design/web rassik-branding/showcase/web
cp -R ../app-design/admin rassik-branding/showcase/admin
cp -R ../app-design/native rassik-branding/showcase/native
cp -R ../app-design/analytics rassik-branding/showcase/analytics
cp -R ../docs/architecture-portal rassik-branding/architecture
```

## Contact details in use

Every CTA (nav, hero, About, FAQ mentions, bottom CTA, footer, floating WhatsApp button) points at:

- **Phone / WhatsApp:** `+91 72049 95711`
- **Email:** `er.ssrm@gmail.com`

If either changes, update `index.html` — the number and email are hardcoded into multiple `tel:`, `wa.me`, and `mailto:` links plus the `Organization` JSON-LD block, not pulled from one shared constant.

## Before going live

- **Swap `rassik.io` for the real domain** everywhere it appears: canonical link, Open Graph/Twitter `url`/`image`, JSON-LD `url`/`logo`, `robots.txt`, `sitemap.xml`.
- **Stats in the hero readout strip are placeholders** (`99.98%` uptime, `<80ms` latency, etc.), marked with a footnote disclaimer. Replace with real numbers from a reference deployment before this goes out publicly.
- Fonts load from Google Fonts (Inter + JetBrains Mono) via `<link>` in `index.html` — self-host them instead if you need to avoid the external request (e.g. strict CSP, GDPR font concerns).
- The About the Creator section's content is sourced from a real LinkedIn profile — keep it current as the bio changes. Employer names are deliberately omitted throughout; keep it that way if you edit.
- If you add real testimonials/case studies later, consider adding `Review`/`AggregateRating` structured data — skipped for now since none exist yet and fabricating them would violate Schema.org guidelines.
