/**
 * Gift theme definitions (Issue #700).
 *
 * Each theme describes a visual style applied to the gift card in the send-flow
 * preview, the claim page, and the PDF export.  At least 8 themes are required
 * by the acceptance criteria; this file defines exactly that set plus a default.
 *
 * A theme carries:
 *   - `id`          — unique slug stored in the `theme_id` DB column.
 *   - `name`        — human-readable label shown in the theme picker.
 *   - `emoji`       — decorative icon shown in the picker and on the card.
 *   - `background`  — CSS gradient or colour used as the card background.
 *   - `textColor`   — primary text colour on the card.
 *   - `accentColor` — colour used for borders, dividers, and secondary text.
 *   - `pattern`     — optional CSS background-image for a subtle pattern overlay.
 */

export interface GiftTheme {
  id: string;
  name: string;
  emoji: string;
  background: string;
  textColor: string;
  accentColor: string;
  pattern?: string;
}

export const GIFT_THEMES: GiftTheme[] = [
  {
    id: "classic",
    name: "Classic",
    emoji: "🎁",
    background: "linear-gradient(135deg, #6c3bff 0%, #5a2ee0 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
  },
  {
    id: "sunrise",
    name: "Sunrise",
    emoji: "🌅",
    background: "linear-gradient(135deg, #f97316 0%, #ef4444 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
  },
  {
    id: "ocean",
    name: "Ocean",
    emoji: "🌊",
    background: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
  },
  {
    id: "forest",
    name: "Forest",
    emoji: "🌿",
    background: "linear-gradient(135deg, #22c55e 0%, #15803d 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
  },
  {
    id: "rose",
    name: "Rose",
    emoji: "🌹",
    background: "linear-gradient(135deg, #f43f5e 0%, #be185d 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
  },
  {
    id: "midnight",
    name: "Midnight",
    emoji: "🌙",
    background: "linear-gradient(135deg, #1e1b4b 0%, #0f0f1a 100%)",
    textColor: "#e2e8f0",
    accentColor: "rgba(255,255,255,0.15)",
    pattern:
      "radial-gradient(circle at 20% 50%, rgba(99,102,241,0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(168,85,247,0.1) 0%, transparent 40%)",
  },
  {
    id: "gold",
    name: "Gold",
    emoji: "✨",
    background: "linear-gradient(135deg, #d97706 0%, #92400e 100%)",
    textColor: "#ffffff",
    accentColor: "rgba(255,255,255,0.3)",
    pattern:
      "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px)",
  },
  {
    id: "sakura",
    name: "Sakura",
    emoji: "🌸",
    background: "linear-gradient(135deg, #fbcfe8 0%, #f9a8d4 100%)",
    textColor: "#831843",
    accentColor: "rgba(131,24,67,0.2)",
  },
  {
    id: "slate",
    name: "Slate",
    emoji: "🩶",
    background: "linear-gradient(135deg, #475569 0%, #1e293b 100%)",
    textColor: "#f1f5f9",
    accentColor: "rgba(255,255,255,0.2)",
  },
];

/** The default theme used when no theme has been chosen. */
export const DEFAULT_THEME: GiftTheme = GIFT_THEMES[0];

/**
 * Looks up a {@link GiftTheme} by its `id`.
 *
 * Returns `undefined` when no theme matches the given id — callers should fall
 * back to {@link DEFAULT_THEME} in that case.
 *
 * @param id - The theme slug to look up (e.g. `"ocean"`).
 */
export function getThemeById(id: string): GiftTheme | undefined {
  return GIFT_THEMES.find((t) => t.id === id);
}

/**
 * Returns the theme for the given id, falling back to the default theme when
 * the id is unknown or not provided.
 *
 * @param id - Theme slug, may be undefined/null for legacy gifts that predate theming.
 */
export function resolveTheme(id: string | null | undefined): GiftTheme {
  if (!id) return DEFAULT_THEME;
  return getThemeById(id) ?? DEFAULT_THEME;
}
