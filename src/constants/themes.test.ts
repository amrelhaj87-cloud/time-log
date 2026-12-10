import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_THEME_PALETTE,
  FONT_FAMILIES,
  THEME_PALETTES,
  isFontFamily,
  isThemePalette,
  normalizeThemePalette
} from './themes';

describe('themes & fonts definitions', () => {
  it('defines 6 themes each with bilingual label and styleTag', () => {
    expect(THEME_PALETTES.map((p) => p.id)).toEqual([
      'classic',
      'ocean',
      'forest',
      'newsprint',
      'terminal',
      'kraft'
    ]);
    for (const p of THEME_PALETTES) {
      expect(p.label.ar.length).toBeGreaterThan(0);
      expect(p.label.en.length).toBeGreaterThan(0);
      expect(p.styleTag.ar.length).toBeGreaterThan(0);
      expect(p.styleTag.en.length).toBeGreaterThan(0);
      expect(isThemePalette(p.id)).toBe(true);
    }
    expect(DEFAULT_THEME_PALETTE).toBe('classic');
    expect(isThemePalette('unknown')).toBe(false);
  });

  it('normalizes legacy v6.0 palette IDs safely', () => {
    expect(normalizeThemePalette('paper')).toBe('kraft');
    expect(normalizeThemePalette('sunset')).toBe('classic');
    expect(normalizeThemePalette('rose')).toBe('classic');
    expect(normalizeThemePalette('terminal')).toBe('terminal');
    expect(normalizeThemePalette('invalid')).toBeNull();
    expect(normalizeThemePalette(null)).toBeNull();
  });

  it('defines 4 selectable font families and validates IDs', () => {
    expect(FONT_FAMILIES.map((f) => f.id)).toEqual(['cairo', 'plex', 'readex', 'hand']);
    expect(DEFAULT_FONT_FAMILY).toBe('cairo');
    expect(isFontFamily('plex')).toBe(true);
    expect(isFontFamily('readex')).toBe(true);
    expect(isFontFamily('hand')).toBe(true);
    expect(isFontFamily('comic-sans')).toBe(false);
    expect(isFontFamily(123)).toBe(false);
  });
});
