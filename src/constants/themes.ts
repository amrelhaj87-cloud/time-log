import type { FontFamilyId, ThemePalette } from '../types';

export interface ThemePaletteDefinition {
  id: ThemePalette;
  label: { ar: string; en: string };
  styleTag: { ar: string; en: string };
  /** Swatch colors for the picker: accent dot + light/dark surface. */
  swatch: { accent: string; light: string; dark: string };
  /** Browser UI color (<meta name="theme-color">) for this palette. */
  metaColor: string;
}

/** Color + personality themes shown in Settings. Visual styles live in src/themes.css. */
export const THEME_PALETTES: ThemePaletteDefinition[] = [
  {
    id: 'classic',
    label: { ar: 'كلاسيكي', en: 'Classic' },
    styleTag: { ar: 'نظيف', en: 'Minimal' },
    swatch: { accent: '#4F46E5', light: '#F1F3F7', dark: '#1A1E27' },
    metaColor: '#4F46E5'
  },
  {
    id: 'ocean',
    label: { ar: 'محيط', en: 'Ocean' },
    styleTag: { ar: 'زجاجي', en: 'Glass' },
    swatch: { accent: '#0284C7', light: '#ECF3F8', dark: '#17222D' },
    metaColor: '#0284C7'
  },
  {
    id: 'forest',
    label: { ar: 'غابة', en: 'Forest' },
    styleTag: { ar: 'عضوي', en: 'Organic' },
    swatch: { accent: '#0D9488', light: '#EDF4F1', dark: '#18231F' },
    metaColor: '#0D9488'
  },
  {
    id: 'newsprint',
    label: { ar: 'جريدة', en: 'Newsprint' },
    styleTag: { ar: 'مطبوع', en: 'Editorial' },
    swatch: { accent: '#B91C1C', light: '#F4F1EA', dark: '#171613' },
    metaColor: '#B91C1C'
  },
  {
    id: 'terminal',
    label: { ar: 'طرفية', en: 'Terminal' },
    styleTag: { ar: 'ماتركس', en: 'Matrix' },
    swatch: { accent: '#10B981', light: '#F1F5EF', dark: '#080C0A' },
    metaColor: '#0D5C32'
  },
  {
    id: 'kraft',
    label: { ar: 'كرافت', en: 'Kraft' },
    styleTag: { ar: 'قرطاسية', en: 'Stationery' },
    swatch: { accent: '#9B2C2C', light: '#E5D5BE', dark: '#231B14' },
    metaColor: '#9B2C2C'
  }
];

export const DEFAULT_THEME_PALETTE: ThemePalette = 'classic';

export function isThemePalette(value: unknown): value is ThemePalette {
  return typeof value === 'string' && THEME_PALETTES.some((p) => p.id === value);
}

/** Maps legacy v6.0 palette IDs (`paper`, `sunset`, `rose`) to current equivalents. */
export function normalizeThemePalette(value: unknown): ThemePalette | null {
  if (isThemePalette(value)) return value;
  if (value === 'paper') return 'kraft';
  if (value === 'sunset' || value === 'rose') return 'classic';
  return null;
}

export interface FontFamilyDefinition {
  id: FontFamilyId;
  label: { ar: string; en: string };
  sublabel: { ar: string; en: string };
  stack: string;
}

export const FONT_FAMILIES: FontFamilyDefinition[] = [
  {
    id: 'cairo',
    label: { ar: 'عصري (Cairo)', en: 'Modern (Cairo)' },
    sublabel: { ar: 'هندسي واضح', en: 'Crisp & clean' },
    stack: "'Cairo', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
  },
  {
    id: 'plex',
    label: { ar: 'تقني هادئ (IBM Plex)', en: 'Editorial (IBM Plex)' },
    sublabel: { ar: 'مريح للقراءة', en: 'Calm & sharp' },
    stack: "'IBM Plex Sans Arabic', 'Inter', system-ui, -apple-system, sans-serif"
  },
  {
    id: 'readex',
    label: { ar: 'ناعم (Readex Pro)', en: 'Rounded (Readex)' },
    sublabel: { ar: 'انسيابي ولطيف', en: 'Soft & friendly' },
    stack: "'Readex Pro', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
  },
  {
    id: 'hand',
    label: { ar: 'يدوي (Playpen)', en: 'Handwritten' },
    sublabel: { ar: 'طابع دفتر حي', en: 'Notebook ink' },
    stack: "'Playpen Sans Arabic', 'Caveat', 'Cairo', cursive, sans-serif"
  }
];

export const DEFAULT_FONT_FAMILY: FontFamilyId = 'cairo';

export function isFontFamily(value: unknown): value is FontFamilyId {
  return typeof value === 'string' && FONT_FAMILIES.some((f) => f.id === value);
}
