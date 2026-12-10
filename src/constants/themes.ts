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
    id: 'sunset',
    label: { ar: 'غروب', en: 'Sunset' },
    styleTag: { ar: 'دافئ', en: 'Warm' },
    swatch: { accent: '#EA580C', light: '#FBF3EC', dark: '#241B16' },
    metaColor: '#EA580C'
  },
  {
    id: 'rose',
    label: { ar: 'وردي', en: 'Rose' },
    styleTag: { ar: 'مخملي', en: 'Velvet' },
    swatch: { accent: '#E11D48', light: '#F9F0F3', dark: '#24181E' },
    metaColor: '#E11D48'
  },
  {
    id: 'paper',
    label: { ar: 'ورقي', en: 'Paper' },
    styleTag: { ar: 'دفتر', en: 'Notebook' },
    swatch: { accent: '#D97706', light: '#F4EFE4', dark: '#24201A' },
    metaColor: '#B45309'
  }
];

export const DEFAULT_THEME_PALETTE: ThemePalette = 'classic';

export function isThemePalette(value: unknown): value is ThemePalette {
  return typeof value === 'string' && THEME_PALETTES.some((p) => p.id === value);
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
