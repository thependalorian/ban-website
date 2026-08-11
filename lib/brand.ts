/**
 * BAN brand tokens — single source of truth for colors, type, and layout rhythm.
 * Location: /lib/brand.ts
 * Inspired by ACT (joinact.org) information architecture; palette is BAN Blue, not ACT green.
 */

/** Canonical hex values from the logo lockup (also mirrored in daisyUI theme). */
export const brandColors = {
  blue: "#1E1EF5",
  blueDark: "#4D4DFF",
  lavender: "#A9B4F5",
  charcoal: "#2B2B2B",
  ink: "#16162A",
  white: "#FFFFFF",
  surface: "#F4F5FB",
} as const;

/**
 * Display type matches the logo wordmark: bold geometric sans, uppercase, tight tracking.
 * Montserrat is the web implementation until vector brand files confirm the exact face.
 */
export const brandFonts = {
  display: "var(--font-ban-display)",
  body: "var(--font-ban-display)",
  mono: "var(--font-ban-mono)",
} as const;

/** Vertical rhythm — every marketing page should use these section presets. */
export const brandLayout = {
  container: "mx-auto max-w-7xl px-4 sm:px-6",
  sectionY: "py-20 md:py-28",
  sectionYSm: "py-16 md:py-20",
  sectionTint: "border-y border-base-200 bg-base-200/40",
  heroY: "py-16 md:py-24",
} as const;
