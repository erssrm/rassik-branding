# Rassik marketing site

Standalone, static, no build step. Plain HTML/CSS/JS — host it anywhere (Vercel, Netlify, S3 + CDN, GitHub Pages, or a plain nginx container).

## Preview locally

```bash
cd marketing-site
python3 -m http.server 8080
# open http://localhost:8080
```

## Files

- `index.html` — all page content and copy
- `styles.css` — design tokens + styles (see `:root` for the color/type system)
- `script.js` — hero waveform generation, pointer-reactive animation, stat count-up, mobile nav toggle, CTA form handler

## Before going live

- **CTA form has no backend.** `script.js` currently just shows a local "thanks" message and does not send the email anywhere. Wire it to your CRM/email tool (e.g. a Formspree/HubSpot endpoint, or a small serverless function) before launch.
- **Stats in the hero readout strip are placeholders** (`99.98%` uptime, `<80ms` latency, etc.), marked with a footnote disclaimer. Replace with real numbers from your own deployment before this goes out publicly.
- Swap the `rassik.in` references in copy/links if this ships under a different public domain.
- Fonts load from Google Fonts (IBM Plex family) via `<link>` in `index.html` — self-host them instead if you need to avoid the external request (e.g. strict CSP, GDPR font concerns).
