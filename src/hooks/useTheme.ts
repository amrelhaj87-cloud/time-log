import { useCallback, useEffect, useState } from 'react';
import { db, doc, setDoc } from '../services/firebase';
import type { ArabicMonthStyle, ClockStyle, FontFamilyId, ThemeMode, ThemePalette } from '../types';
import {
  DEFAULT_FONT_FAMILY,
  DEFAULT_THEME_PALETTE,
  THEME_PALETTES,
  isFontFamily,
  normalizeThemePalette
} from '../constants/themes';

/**
 * App theme mode (light / dark / system), the effective dark state, the system
 * preference listener and the <html class="dark"> effect.
 * Extracted from App.tsx (step 4 of the decomposition).
 * Persists to localStorage and, when logged in, to Firestore.
 */
export function useTheme(currentUser: { uid: string } | null) {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('themeMode');
    if (saved === 'system' || saved === 'light' || saved === 'dark') return saved as ThemeMode;
    // Legacy darkMode boolean
    const legacy = localStorage.getItem('darkMode');
    if (legacy === 'true') return 'dark';
    if (legacy === 'false') return 'light';
    return 'light';
  });

  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Track system theme changes dynamically in real-time
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const isDarkEffective = themeMode === 'system' ? systemIsDark : themeMode === 'dark';

  const handleCycleThemeMode = useCallback(() => {
    setThemeMode((prev) => {
      let next: ThemeMode;
      if (prev === 'light') next = 'dark';
      else if (prev === 'dark') next = 'system';
      else next = 'light';
      localStorage.setItem('themeMode', next);
      localStorage.setItem('darkMode', String(next === 'dark' || (next === 'system' && systemIsDark)));
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { themeMode: next, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
      return next;
    });
  }, [systemIsDark, currentUser]);

  const handleChangeThemeMode = useCallback(
    (mode: ThemeMode) => {
      setThemeMode(mode);
      localStorage.setItem('themeMode', mode);
      localStorage.setItem('darkMode', String(mode === 'dark' || (mode === 'system' && systemIsDark)));
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { themeMode: mode, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
    },
    [systemIsDark, currentUser]
  );

  // Apply the effective theme to the <html> element
  useEffect(() => {
    if (isDarkEffective) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkEffective]);

  // Color theme (palette) — independent of light/dark mode.
  const [themePalette, setThemePaletteState] = useState<ThemePalette>(() => {
    const saved = localStorage.getItem('themePalette');
    const normalized = normalizeThemePalette(saved);
    if (normalized) {
      if (normalized !== saved) localStorage.setItem('themePalette', normalized);
      return normalized;
    }
    return DEFAULT_THEME_PALETTE;
  });

  /** Sets the palette from any source (Firestore, backup); normalizes legacy IDs and ignores unknown values. */
  const setThemePalette = useCallback((palette: unknown) => {
    const normalized = normalizeThemePalette(palette);
    if (!normalized) return;
    setThemePaletteState(normalized);
    localStorage.setItem('themePalette', normalized);
  }, []);

  const handleChangeThemePalette = useCallback(
    (palette: ThemePalette) => {
      setThemePalette(palette);
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { themePalette: palette, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
    },
    [setThemePalette, currentUser]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (themePalette === DEFAULT_THEME_PALETTE) delete root.dataset.palette;
    else root.dataset.palette = themePalette;
    const meta = document.querySelector('meta[name="theme-color"]');
    const def = THEME_PALETTES.find((p) => p.id === themePalette);
    if (meta && def) meta.setAttribute('content', def.metaColor);
  }, [themePalette]);

  // Selectable UI font family — independent of light/dark & palette.
  const [fontFamily, setFontFamilyState] = useState<FontFamilyId>(() => {
    const saved = localStorage.getItem('fontFamily');
    return isFontFamily(saved) ? saved : DEFAULT_FONT_FAMILY;
  });

  /** Sets the font family from any source (Firestore, backup); ignores unknown values. */
  const setFontFamily = useCallback((font: unknown) => {
    if (!isFontFamily(font)) return;
    setFontFamilyState(font);
    localStorage.setItem('fontFamily', font);
  }, []);

  const handleChangeFontFamily = useCallback(
    (font: FontFamilyId) => {
      setFontFamily(font);
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { fontFamily: font, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
    },
    [setFontFamily, currentUser]
  );

  useEffect(() => {
    const root = document.documentElement;
    if (fontFamily === DEFAULT_FONT_FAMILY) delete root.dataset.font;
    else root.dataset.font = fontFamily;
  }, [fontFamily]);

  // Clock display style (digital vs analog watch)
  const [clockStyle, setClockStyleState] = useState<ClockStyle>(() => {
    return localStorage.getItem('clockStyle') === 'analog' ? 'analog' : 'digital';
  });

  const setClockStyle = useCallback((style: unknown) => {
    if (style !== 'digital' && style !== 'analog') return;
    setClockStyleState(style);
    localStorage.setItem('clockStyle', style);
  }, []);

  const handleChangeClockStyle = useCallback(
    (style: ClockStyle) => {
      setClockStyle(style);
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { clockStyle: style, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
    },
    [setClockStyle, currentUser]
  );

  // Arabic month naming style (Gregorian: يناير/فبراير vs Levantine: كانون/شباط)
  const [arabicMonthStyle, setArabicMonthStyleState] = useState<ArabicMonthStyle>(() => {
    return localStorage.getItem('arabicMonthStyle') === 'levantine' ? 'levantine' : 'gregorian';
  });

  const setArabicMonthStyle = useCallback((style: unknown) => {
    if (style !== 'gregorian' && style !== 'levantine') return;
    setArabicMonthStyleState(style);
    localStorage.setItem('arabicMonthStyle', style);
  }, []);

  const handleChangeArabicMonthStyle = useCallback(
    (style: ArabicMonthStyle) => {
      setArabicMonthStyle(style);
      if (db && currentUser) {
        const docRef = doc(db, 'users', currentUser.uid, 'settings', 'preferences');
        setDoc(docRef, { arabicMonthStyle: style, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
      }
    },
    [setArabicMonthStyle, currentUser]
  );

  return {
    themeMode,
    setThemeMode,
    systemIsDark,
    isDarkEffective,
    handleCycleThemeMode,
    handleChangeThemeMode,
    themePalette,
    setThemePalette,
    handleChangeThemePalette,
    fontFamily,
    setFontFamily,
    handleChangeFontFamily,
    clockStyle,
    setClockStyle,
    handleChangeClockStyle,
    arabicMonthStyle,
    setArabicMonthStyle,
    handleChangeArabicMonthStyle
  };
}
