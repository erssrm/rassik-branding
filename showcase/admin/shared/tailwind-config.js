// Rasik Admin — shared Tailwind Play CDN config.
// Transcribed directly from packages/ui/src/foundations/tailwind-preset.ts,
// the real single source of truth shared by rasik-web AND rasik-admin
// (both apps' tailwind.config.ts do `presets: [rasikPreset]`). Every
// color/type/spacing/radius/shadow token below is the actual production
// token, not a reinterpretation — see design.md §2.
tailwind.config = {
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },

        surface: "hsl(var(--surface))",
        "on-surface": "hsl(var(--on-surface))",
        "on-surface-variant": "hsl(var(--on-surface-variant))",
        "surface-variant": "hsl(var(--surface-variant))",
        "surface-dim": "hsl(var(--surface-dim))",
        "surface-bright": "hsl(var(--surface-bright))",
        "surface-container-lowest": "hsl(var(--surface-container-lowest))",
        "surface-container-low": "hsl(var(--surface-container-low))",
        "surface-container": "hsl(var(--surface-container))",
        "surface-container-high": "hsl(var(--surface-container-high))",
        "surface-container-highest": "hsl(var(--surface-container-highest))",

        "primary-container": "hsl(var(--primary-container))",
        "on-primary-container": "hsl(var(--on-primary-container))",
        "primary-fixed": "hsl(var(--primary-fixed))",
        "primary-fixed-dim": "hsl(var(--primary-fixed-dim))",
        "on-primary-fixed": "hsl(var(--on-primary-fixed))",
        "on-primary-fixed-variant": "hsl(var(--on-primary-fixed-variant))",

        "secondary-container": "hsl(var(--secondary-container))",
        "on-secondary-container": "hsl(var(--on-secondary-container))",
        "secondary-fixed": "hsl(var(--secondary-fixed))",
        "secondary-fixed-dim": "hsl(var(--secondary-fixed-dim))",
        "on-secondary-fixed": "hsl(var(--on-secondary-fixed))",
        "on-secondary-fixed-variant": "hsl(var(--on-secondary-fixed-variant))",

        tertiary: { DEFAULT: "hsl(var(--tertiary))", foreground: "hsl(var(--tertiary-foreground))" },
        "tertiary-container": "hsl(var(--tertiary-container))",
        "on-tertiary-container": "hsl(var(--on-tertiary-container))",
        "tertiary-fixed": "hsl(var(--tertiary-fixed))",
        "tertiary-fixed-dim": "hsl(var(--tertiary-fixed-dim))",
        "on-tertiary-fixed": "hsl(var(--on-tertiary-fixed))",
        "on-tertiary-fixed-variant": "hsl(var(--on-tertiary-fixed-variant))",

        error: { DEFAULT: "hsl(var(--error))", foreground: "hsl(var(--error-foreground))" },
        "error-container": "hsl(var(--error-container))",
        "on-error": "hsl(var(--error-foreground))",
        "on-error-container": "hsl(var(--on-error-container))",

        success: { DEFAULT: "hsl(var(--success))", foreground: "hsl(var(--success-foreground))" },
        "success-container": "hsl(var(--success-container))",
        "on-success-container": "hsl(var(--on-success-container))",

        warning: { DEFAULT: "hsl(var(--warning))", foreground: "hsl(var(--warning-foreground))" },
        "warning-container": "hsl(var(--warning-container))",
        "on-warning-container": "hsl(var(--on-warning-container))",

        info: { DEFAULT: "hsl(var(--info))", foreground: "hsl(var(--info-foreground))" },
        "info-container": "hsl(var(--info-container))",
        "on-info-container": "hsl(var(--on-info-container))",

        outline: "hsl(var(--outline))",
        "outline-variant": "hsl(var(--outline-variant))",

        "inverse-surface": "hsl(var(--inverse-surface))",
        "inverse-on-surface": "hsl(var(--inverse-on-surface))",
        "inverse-primary": "hsl(var(--inverse-primary))",

        "surface-tint": "hsl(var(--surface-tint))",
        shadow: "hsl(var(--shadow))",
        knob: "hsl(var(--knob))",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        sm: "0.125rem",
        md: "0.375rem",
        lg: "var(--radius)",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        full: "9999px",
      },
      boxShadow: {
        "elevation-1": "var(--shadow-1)",
        "elevation-2": "var(--shadow-2)",
        "elevation-3": "var(--shadow-3)",
        "elevation-4": "var(--shadow-4)",
        "elevation-5": "var(--shadow-5)",
      },
      fontFamily: {
        // apps/admin self-hosts real Inter via next/font (apps/admin/app/layout.tsx) —
        // unlike web-latest, this is not a stand-in, it's the actual production face.
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-lg": ["3.5rem", { lineHeight: "4rem", letterSpacing: "-0.025em", fontWeight: "700" }],
        "display-md": ["2.75rem", { lineHeight: "3.25rem", letterSpacing: "-0.02em", fontWeight: "700" }],
        "display-sm": ["2.25rem", { lineHeight: "2.75rem", letterSpacing: "-0.015em", fontWeight: "600" }],
        "headline-lg": ["2rem", { lineHeight: "2.5rem", letterSpacing: "0", fontWeight: "700" }],
        "headline-md": ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "0", fontWeight: "600" }],
        "headline-sm": ["1.5rem", { lineHeight: "2rem", letterSpacing: "0", fontWeight: "600" }],
        "title-lg": ["1.375rem", { lineHeight: "1.75rem", letterSpacing: "0", fontWeight: "600" }],
        "title-md": ["1.125rem", { lineHeight: "1.5rem", letterSpacing: "0", fontWeight: "600" }],
        "title-sm": ["1rem", { lineHeight: "1.25rem", letterSpacing: "0", fontWeight: "600" }],
        "body-lg": ["1rem", { lineHeight: "1.5rem", letterSpacing: "0", fontWeight: "400" }],
        "body-md": ["0.875rem", { lineHeight: "1.25rem", letterSpacing: "0", fontWeight: "400" }],
        "body-sm": ["0.75rem", { lineHeight: "1rem", letterSpacing: "0", fontWeight: "400" }],
        "label-lg": ["0.875rem", { lineHeight: "1.25rem", letterSpacing: "0.01em", fontWeight: "500" }],
        "label-md": ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.025em", fontWeight: "500" }],
        "label-sm": ["0.625rem", { lineHeight: "0.75rem", letterSpacing: "0.05em", fontWeight: "500" }],
      },
      spacing: {
        "space-1": "0.25rem", "space-2": "0.5rem", "space-3": "0.75rem", "space-4": "1rem",
        "space-5": "1.25rem", "space-6": "1.5rem", "space-7": "1.75rem", "space-8": "2rem",
        "space-9": "2.25rem", "space-10": "2.5rem", "space-11": "2.75rem", "space-12": "3rem",
        "space-14": "3.5rem", "space-16": "4rem", "space-20": "5rem", "space-24": "6rem",
        "space-32": "8rem", "space-40": "10rem",
      },
      transitionDuration: {
        "motion-instant": "0ms", "motion-fast": "100ms", "motion-normal": "200ms",
        "motion-slow": "300ms", "motion-slower": "500ms",
      },
      transitionTimingFunction: {
        "motion-standard": "cubic-bezier(0.4, 0, 0.2, 1)",
        "motion-enter": "cubic-bezier(0, 0, 0.2, 1)",
        "motion-exit": "cubic-bezier(0.4, 0, 1, 1)",
        "motion-emphasized": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
};
