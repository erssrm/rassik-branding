// Rassik Native — shared Tailwind Play CDN config
// "Night Extension" tokens (ink, mist, teal-glow, amber-glow, ...) are
// native-specific alias names, but resolve (via shared/base.css custom
// properties) to the same real production token values admin-latest and
// web-latest use — see design.md §3.
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // --- Night Extension: theme-aware tokens, resolved via CSS custom
        // properties in shared/base.css. Both dark and light values are the
        // real packages/ui production tokens (see base.css and design.md §3
        // for the pairing) — only these alias names are native-specific.
        "ink": "var(--c-canvas)",
        "ink-raised": "var(--c-surface)",
        "ink-raised-2": "var(--c-surface-2)",
        "ink-text": "var(--c-text)",
        "mist": "var(--c-text-muted)",
        "mist-dim": "var(--c-text-faint)",
        "teal-glow": "var(--c-accent)",
        "teal-bright": "var(--c-accent-bright)",
        "amber-glow": "var(--c-amber)",
        // amber-deep stays a literal, theme-invariant hex: it is used as a
        // *content* fill (mood tiles, decorative icon-tile gradients), the
        // same role as the hardcoded mood-tile hex colors — not UI chrome,
        // so it does not flip with theme. See design.md §3.
        "amber-deep": "#ff9568"
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"]
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px",
        "round-eight": "12px"
      },
      boxShadow: {
        // rgba equivalents of the real primary token (--c-accent) — see design.md §3.
        "glow-teal": "0 8px 24px -4px rgba(192, 193, 255, 0.35)",
        // amber-deep is the intentionally fixed vinyl-label/content color (see colors.amber-deep) — unchanged.
        "glow-amber": "0 8px 24px -4px rgba(255, 149, 104, 0.35)"
      },
      keyframes: {
        spinSlow: { from: { transform: "rotate(0deg)" }, to: { transform: "rotate(360deg)" } },
        shimmer: { "0%": { backgroundPosition: "-400px 0" }, "100%": { backgroundPosition: "400px 0" } },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(192, 193, 255, 0.45), 0 8px 20px -4px rgba(192, 193, 255, 0.4)" },
          "50%": { boxShadow: "0 0 0 8px rgba(192, 193, 255, 0), 0 8px 20px -4px rgba(192, 193, 255, 0.4)" }
        }
      },
      animation: {
        "spin-slow": "spinSlow 12s linear infinite",
        shimmer: "shimmer 1.6s linear infinite",
        "glow-pulse": "glowPulse 2.4s ease-in-out infinite"
      }
    }
  }
};
