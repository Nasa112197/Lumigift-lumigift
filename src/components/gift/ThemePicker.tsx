"use client";

import { GIFT_THEMES, type GiftTheme } from "@/lib/giftThemes";
import styles from "./ThemePicker.module.css";

interface ThemePickerProps {
  selectedId: string;
  onChange: (theme: GiftTheme) => void;
}

/**
 * Renders a grid of theme swatches for the gift send flow (Issue #700).
 * Selecting a swatch immediately calls `onChange` so the preview updates in real time.
 */
export function ThemePicker({ selectedId, onChange }: ThemePickerProps) {
  return (
    <div className={styles.container}>
      <p className={styles.label}>Choose a card theme</p>
      <div className={styles.grid} role="radiogroup" aria-label="Gift card theme">
        {GIFT_THEMES.map((theme) => {
          const isSelected = theme.id === selectedId;
          return (
            <button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={theme.name}
              className={`${styles.swatch} ${isSelected ? styles.selected : ""}`}
              style={{ background: theme.background }}
              onClick={() => onChange(theme)}
            >
              <span className={styles.swatchEmoji}>{theme.emoji}</span>
              <span className={styles.swatchName}>{theme.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
