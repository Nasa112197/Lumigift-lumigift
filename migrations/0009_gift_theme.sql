-- Migration 0009: gift theme support
-- Adds a theme_id column to the gifts table so the sender-chosen visual theme
-- is stored with the gift record and used on the claim page and in PDF generation.

ALTER TABLE gifts
  ADD COLUMN IF NOT EXISTS theme_id VARCHAR(64) NOT NULL DEFAULT 'classic';

-- Index for any future queries that filter or group by theme.
CREATE INDEX IF NOT EXISTS idx_gifts_theme_id ON gifts (theme_id);
