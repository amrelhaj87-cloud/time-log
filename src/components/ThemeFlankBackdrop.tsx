import React, { useMemo } from 'react';
import type { ThemePalette } from '../types';

interface ThemeFlankBackdropProps {
  palette: ThemePalette;
  isDark: boolean;
}

const MATRIX_COLS = [
  { x: 18, y0: 26, chars: ['0', '1', 'ｱ', '1', '0', 'ﾒ', '0', '1', 'ｶ', '1', '0', 'F'] },
  { x: 54, y0: 140, chars: ['1', '0', 'ｲ', 'A', '7', '0', '1', 'ｸ', '9', 'C'] },
  { x: 92, y0: 54, chars: ['0', 'ｻ', '1', '0', '3', 'F', '1', 'ｹ', '0', '1', '0', '1', 'ｱ', 'E'] },
  { x: 130, y0: 196, chars: ['1', 'ｳ', '0', '1', '0', 'ｼ', '1', '1', '0', '8'] },
  { x: 168, y0: 16, chars: ['ｴ', '0', '1', 'ｽ', '0', '1', '0', '2', '5', ':', '0', '0'] },
  { x: 206, y0: 112, chars: ['0', '1', '0', 'ｶ', '1', 'C', '0', '1', 'ﾅ', '1', '0', '7'] },
  { x: 242, y0: 224, chars: ['1', '0', 'ｸ', '0', '1', '1', '0', 'ﾒ', '1', 'A'] }
];

function makeNewsprintSvg(dark: boolean): string {
  const ink = dark ? '#e5decb' : '#12110f';
  const red = dark ? '#f87171' : '#b91c1c';
  const lineOp = dark ? '0.13' : '0.12';
  const softOp = dark ? '0.09' : '0.085';
  const textOp = dark ? '0.18' : '0.16';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="420" viewBox="0 0 280 420">
    <line x1="140" y1="0" x2="140" y2="420" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
    <line x1="278" y1="0" x2="278" y2="420" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="1" stroke-dasharray="3 4"/>
    <line x1="14" y1="22" x2="128" y2="22" stroke="${ink}" stroke-opacity="${textOp}" stroke-width="2"/>
    <line x1="14" y1="26" x2="128" y2="26" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="0.8"/>
    <text x="126" y="45" text-anchor="end" font-family="Amiri, serif" font-size="14" font-weight="700" fill="${ink}" fill-opacity="${textOp}">الطبعة اليومية</text>
    <text x="16" y="44" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${red}" fill-opacity="0.24">VOL.VI</text>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="20" y="58" width="106" height="3.2" rx="0.5"/>
      <rect x="34" y="67" width="92" height="3.2" rx="0.5"/>
      <rect x="16" y="76" width="110" height="3.2" rx="0.5"/>
      <rect x="42" y="85" width="84" height="3.2" rx="0.5"/>
      <rect x="18" y="94" width="108" height="3.2" rx="0.5"/>
      <rect x="28" y="103" width="98" height="3.2" rx="0.5"/>
      <rect x="52" y="112" width="74" height="3.2" rx="0.5"/>
    </g>
    <rect x="16" y="132" width="110" height="58" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1.2"/>
    <line x1="16" y1="136" x2="126" y2="136" stroke="${red}" stroke-opacity="0.2" stroke-width="1.5"/>
    <text x="118" y="156" text-anchor="end" font-family="Amiri, serif" font-size="12.5" font-weight="700" fill="${ink}" fill-opacity="${textOp}">« التركيز يصنع</text>
    <text x="118" y="174" text-anchor="end" font-family="Amiri, serif" font-size="12.5" font-weight="700" fill="${ink}" fill-opacity="${textOp}">أثر اليوم »</text>
    <text x="126" y="216" text-anchor="end" font-family="Amiri, serif" font-size="12" font-weight="700" fill="${ink}" fill-opacity="${textOp}">مذكرات التخطيط</text>
    <line x1="16" y1="222" x2="128" y2="222" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="24" y="232" width="102" height="3" rx="0.5"/>
      <rect x="16" y="241" width="110" height="3" rx="0.5"/>
      <rect x="38" y="250" width="88" height="3" rx="0.5"/>
      <rect x="18" y="259" width="108" height="3" rx="0.5"/>
      <rect x="48" y="268" width="78" height="3" rx="0.5"/>
      <rect x="20" y="286" width="106" height="3" rx="0.5"/>
      <rect x="30" y="295" width="96" height="3" rx="0.5"/>
      <rect x="16" y="304" width="110" height="3" rx="0.5"/>
      <rect x="56" y="313" width="70" height="3" rx="0.5"/>
    </g>
    <line x1="16" y1="334" x2="128" y2="334" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
    <text x="126" y="352" text-anchor="end" font-family="IBM Plex Sans Arabic, sans-serif" font-size="10" fill="${ink}" fill-opacity="${lineOp}">العدد ٠٦ · ملحق الإنتاجية</text>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="22" y="364" width="104" height="3" rx="0.5"/>
      <rect x="36" y="373" width="90" height="3" rx="0.5"/>
      <rect x="18" y="382" width="108" height="3" rx="0.5"/>
      <rect x="44" y="391" width="82" height="3" rx="0.5"/>
    </g>
    <text x="266" y="36" text-anchor="end" font-family="Amiri, serif" font-size="13.5" font-weight="700" fill="${ink}" fill-opacity="${textOp}">أخبار الإنجاز الأسبوعي</text>
    <line x1="154" y1="42" x2="266" y2="42" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1"/>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="160" y="54" width="106" height="3.2" rx="0.5"/>
      <rect x="174" y="63" width="92" height="3.2" rx="0.5"/>
      <rect x="154" y="72" width="112" height="3.2" rx="0.5"/>
      <rect x="186" y="81" width="80" height="3.2" rx="0.5"/>
      <rect x="158" y="90" width="108" height="3.2" rx="0.5"/>
    </g>
    <rect x="154" y="108" width="112" height="44" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="1" stroke-dasharray="2 2"/>
    <text x="256" y="128" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="9.5" fill="${ink}" fill-opacity="${textOp}">09:00 — 17:00</text>
    <text x="256" y="143" text-anchor="end" font-family="IBM Plex Sans Arabic, sans-serif" font-size="10" fill="${ink}" fill-opacity="${lineOp}">ساعات العمل · الكسب والرؤية</text>
    <line x1="154" y1="168" x2="266" y2="168" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="2"/>
    <line x1="154" y1="172" x2="266" y2="172" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.8"/>
    <text x="266" y="192" text-anchor="end" font-family="Amiri, serif" font-size="13" font-weight="700" fill="${ink}" fill-opacity="${textOp}">زاوية البومودورو</text>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="162" y="204" width="104" height="3" rx="0.5"/>
      <rect x="154" y="213" width="112" height="3" rx="0.5"/>
      <rect x="178" y="222" width="88" height="3" rx="0.5"/>
      <rect x="158" y="231" width="108" height="3" rx="0.5"/>
      <rect x="192" y="240" width="74" height="3" rx="0.5"/>
      <rect x="156" y="258" width="110" height="3" rx="0.5"/>
      <rect x="170" y="267" width="96" height="3" rx="0.5"/>
      <rect x="154" y="276" width="112" height="3" rx="0.5"/>
      <rect x="184" y="285" width="82" height="3" rx="0.5"/>
    </g>
    <rect x="154" y="304" width="112" height="24" fill="${red}" fill-opacity="0.08" stroke="${red}" stroke-opacity="0.2" stroke-width="1"/>
    <text x="210" y="320" text-anchor="middle" font-family="Amiri, serif" font-size="11.5" font-weight="700" fill="${red}" fill-opacity="0.26">الوقت أغلى ما تملك</text>
    <g fill="${ink}" fill-opacity="${softOp}">
      <rect x="160" y="344" width="106" height="3" rx="0.5"/>
      <rect x="172" y="353" width="94" height="3" rx="0.5"/>
      <rect x="154" y="362" width="112" height="3" rx="0.5"/>
      <rect x="180" y="371" width="86" height="3" rx="0.5"/>
      <rect x="158" y="389" width="108" height="3" rx="0.5"/>
      <rect x="196" y="398" width="70" height="3" rx="0.5"/>
    </g>
  </svg>`;
}

function makeTerminalSvg(dark: boolean): string {
  const fg = dark ? '#34d399' : '#0d5c32';
  const lead = dark ? '#a7f3d0' : '#064e3b';

  let content = '';
  for (const col of MATRIX_COLS) {
    content += `<line x1="${col.x}" y1="0" x2="${col.x}" y2="440" stroke="${fg}" stroke-opacity="${dark ? '0.05' : '0.055'}" stroke-width="1" stroke-dasharray="2 6"/>`;
    col.chars.forEach((ch, i) => {
      const y = (col.y0 + i * 22) % 440;
      const isLead = i === col.chars.length - 1;
      const isTail = i < 3;
      const op = isLead
        ? dark
          ? '0.36'
          : '0.26'
        : isTail
          ? dark
            ? '0.08'
            : '0.06'
          : dark
            ? (0.12 + (i / col.chars.length) * 0.14).toFixed(2)
            : (0.09 + (i / col.chars.length) * 0.11).toFixed(2);
      const fill = isLead ? lead : fg;
      content += `<text x="${col.x}" y="${y}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" font-weight="${isLead ? '700' : '500'}" fill="${fill}" fill-opacity="${op}">${ch}</text>`;
    });
  }

  content += `<text x="92" y="396" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="${fg}" fill-opacity="${dark ? '0.16' : '0.13'}">[OK]</text>`;
  content += `<text x="206" y="42" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="${fg}" fill-opacity="${dark ? '0.16' : '0.13'}">0x3F</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="260" height="440" viewBox="0 0 260 440">${content}</svg>`;
}

function makeKraftSvg(dark: boolean): string {
  const ink = dark ? '#e8d7be' : '#1b2845';
  const wax = dark ? '#f87171' : '#9b2c2c';
  const dotOp = dark ? '0.12' : '0.13';
  const ruleOp = dark ? '0.16' : '0.15';
  const stampOp = dark ? '0.16' : '0.15';

  let dots = '';
  for (let x = 36; x <= 240; x += 34) {
    for (let y = 20; y <= 385; y += 34) {
      dots += `<circle cx="${x}" cy="${y}" r="1.15" fill="${ink}" fill-opacity="${dotOp}"/>`;
    }
  }

  let ticks = '';
  for (let y = 0; y < 400; y += 8) {
    const isMajor = y % 40 === 0;
    const isMid = y % 20 === 0 && !isMajor;
    const len = isMajor ? 16 : isMid ? 10 : 5;
    ticks += `<line x1="0" y1="${y}" x2="${len}" y2="${y}" stroke="${ink}" stroke-opacity="${isMajor ? ruleOp : dotOp}" stroke-width="${isMajor ? '1.3' : '0.8'}"/>`;
    if (isMajor && y > 0) {
      ticks += `<text x="20" y="${y + 3}" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${ink}" fill-opacity="${ruleOp}">${String(y / 10).padStart(2, '0')}</text>`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="280" height="400" viewBox="0 0 280 400">
    ${dots}
    ${ticks}
    <line x1="258" y1="0" x2="258" y2="400" stroke="${ink}" stroke-opacity="${ruleOp}" stroke-width="1.2" stroke-dasharray="6 5"/>
    <g transform="translate(154, 114) rotate(-12)">
      <circle cx="0" cy="0" r="36" fill="none" stroke="${wax}" stroke-opacity="${stampOp}" stroke-width="1.5"/>
      <circle cx="0" cy="0" r="29" fill="none" stroke="${wax}" stroke-opacity="${stampOp}" stroke-width="0.9" stroke-dasharray="3 2"/>
      <text x="0" y="-4" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" font-weight="700" fill="${wax}" fill-opacity="${stampOp}">TIME LOG</text>
      <text x="0" y="9" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="8" fill="${wax}" fill-opacity="${stampOp}">V6.1 · LOG</text>
      <path d="M 39 -12 Q 52 -17 65 -12 T 91 -12" fill="none" stroke="${wax}" stroke-opacity="${stampOp}" stroke-width="1.1"/>
      <path d="M 39 -2 Q 52 -7 65 -2 T 91 -2" fill="none" stroke="${wax}" stroke-opacity="${stampOp}" stroke-width="1.1"/>
      <path d="M 39 8 Q 52 3 65 8 T 91 8" fill="none" stroke="${wax}" stroke-opacity="${stampOp}" stroke-width="1.1"/>
    </g>
    <g transform="translate(106, 286)">
      <rect x="-46" y="-20" width="92" height="40" rx="3" fill="none" stroke="${ink}" stroke-opacity="${ruleOp}" stroke-width="1.1"/>
      <line x1="-46" y1="-4" x2="46" y2="-4" stroke="${ink}" stroke-opacity="${dotOp}" stroke-width="0.9"/>
      <text x="0" y="-9" text-anchor="middle" font-family="IBM Plex Sans Arabic, sans-serif" font-size="9.5" font-weight="600" fill="${ink}" fill-opacity="${ruleOp}">توثيق يومي</text>
      <text x="0" y="12" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9" fill="${ink}" fill-opacity="${ruleOp}">№ 2026 · 12</text>
    </g>
    <g stroke="${ink}" stroke-opacity="${ruleOp}" stroke-width="1">
      <line x1="210" y1="252" x2="226" y2="252"/>
      <line x1="218" y1="244" x2="218" y2="260"/>
      <circle cx="218" cy="252" r="5" fill="none"/>
    </g>
  </svg>`;
}

function makeOceanSvg(dark: boolean): string {
  const ink = dark ? '#7dd3fc' : '#0c4a6e';
  const accent = dark ? '#38bdf8' : '#0284c7';
  const lineOp = dark ? '0.12' : '0.11';
  const accentOp = dark ? '0.16' : '0.15';
  const softOp = dark ? '0.08' : '0.085';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">
    <!-- Seamless horizontal ocean wave ribbons -->
    <path d="M 0 54 C 75 38, 75 70, 150 54 C 225 38, 225 70, 300 54" fill="none" stroke="${accent}" stroke-opacity="${accentOp}" stroke-width="1.3"/>
    <path d="M 0 65 C 75 49, 75 81, 150 65 C 225 49, 225 81, 300 65" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="1"/>
    <path d="M 0 198 C 75 182, 75 214, 150 198 C 225 182, 225 214, 300 198" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1.1"/>
    <path d="M 0 209 C 75 193, 75 225, 150 209 C 225 193, 225 225, 300 209" fill="none" stroke="${accent}" stroke-opacity="${softOp}" stroke-width="0.9"/>
    <path d="M 0 348 C 75 332, 75 364, 150 348 C 225 332, 225 364, 300 348" fill="none" stroke="${accent}" stroke-opacity="${accentOp}" stroke-width="1.2"/>
    <path d="M 0 359 C 75 343, 75 375, 150 359 C 225 343, 225 375, 300 359" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.9"/>

    <!-- Subtle nautical latitude chart lines & degree marks -->
    <line x1="0" y1="128" x2="300" y2="128" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.8" stroke-dasharray="4 6"/>
    <text x="24" y="121" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${ink}" fill-opacity="${accentOp}">24°N · 54°E</text>
    <text x="246" y="330" text-anchor="end" font-family="JetBrains Mono, monospace" font-size="8.5" fill="${ink}" fill-opacity="${lineOp}">SEA · LOG</text>

    <!-- Minimalist 8-point nautical compass rose -->
    <g transform="translate(196, 128)">
      <circle cx="0" cy="0" r="34" fill="none" stroke="${ink}" stroke-opacity="${lineOp}" stroke-width="1.1"/>
      <circle cx="0" cy="0" r="26" fill="none" stroke="${accent}" stroke-opacity="${softOp}" stroke-width="0.8" stroke-dasharray="2 3"/>
      <polygon points="0,-24 4,-4 24,0 4,4 0,24 -4,4 -24,0 -4,-4" fill="none" stroke="${accent}" stroke-opacity="${accentOp}" stroke-width="1"/>
      <line x1="-15" y1="-15" x2="15" y2="15" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.8"/>
      <line x1="15" y1="-15" x2="-15" y2="15" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.8"/>
      <circle cx="0" cy="0" r="2.5" fill="${accent}" fill-opacity="${accentOp}"/>
    </g>

    <!-- Gentle water-ripple arcs -->
    <g stroke="${accent}" fill="none">
      <circle cx="76" cy="280" r="18" stroke-opacity="${softOp}" stroke-width="1"/>
      <circle cx="76" cy="280" r="30" stroke-opacity="${lineOp}" stroke-width="0.9" stroke-dasharray="5 4"/>
      <circle cx="232" cy="264" r="14" stroke-opacity="${lineOp}" stroke-width="0.9"/>
    </g>
  </svg>`;
}

function makeForestSvg(dark: boolean): string {
  const ink = dark ? '#5eead4' : '#115e59';
  const accent = dark ? '#34d399' : '#0f766e';
  const lineOp = dark ? '0.12' : '0.12';
  const accentOp = dark ? '0.16' : '0.15';
  const softOp = dark ? '0.08' : '0.09';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420">
    <!-- Seamless organic topographic contour lines -->
    <path d="M 0 88 C 75 68, 75 108, 150 88 C 225 68, 225 108, 300 88" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="1"/>
    <path d="M 0 100 C 75 80, 75 120, 150 100 C 225 80, 225 120, 300 100" fill="none" stroke="${accent}" stroke-opacity="${softOp}" stroke-width="0.8" stroke-dasharray="4 5"/>
    <path d="M 0 236 C 75 218, 75 254, 150 236 C 225 218, 225 254, 300 236" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="1"/>
    <path d="M 0 382 C 75 366, 75 398, 150 382 C 225 366, 225 398, 300 382" fill="none" stroke="${ink}" stroke-opacity="${softOp}" stroke-width="0.9"/>

    <!-- Fine botanical fern / leaf sprig -->
    <g transform="translate(158, 128)" stroke="${accent}" fill="none" stroke-linecap="round">
      <path d="M 0 64 Q -8 8 10 -52" stroke-opacity="${accentOp}" stroke-width="1.4"/>
      <path d="M 0 40 C -18 32, -26 20, -24 14 C -16 14, -4 26, 0 40 Z" stroke-opacity="${lineOp}" stroke-width="1"/>
      <path d="M 1 32 C 18 24, 26 12, 24 6 C 16 6, 5 18, 1 32 Z" stroke-opacity="${lineOp}" stroke-width="1"/>
      <path d="M 0 14 C -18 6, -24 -6, -22 -12 C -14 -12, -3 0, 0 14 Z" stroke-opacity="${accentOp}" stroke-width="1"/>
      <path d="M 2 6 C 18 -2, 24 -14, 22 -20 C 14 -20, 4 -8, 2 6 Z" stroke-opacity="${accentOp}" stroke-width="1"/>
      <path d="M 4 -14 C -12 -20, -18 -30, -15 -35 C -8 -35, 1 -25, 4 -14 Z" stroke-opacity="${lineOp}" stroke-width="1"/>
      <path d="M 6 -22 C 19 -28, 22 -38, 19 -43 C 12 -43, 7 -32, 6 -22 Z" stroke-opacity="${lineOp}" stroke-width="1"/>
    </g>

    <!-- Delicate conifer / pine branch silhouette -->
    <g transform="translate(76, 304) rotate(-14)" stroke="${ink}" fill="none" stroke-linecap="round">
      <line x1="0" y1="42" x2="0" y2="-40" stroke-opacity="${accentOp}" stroke-width="1.3"/>
      <path d="M 0 24 L -18 8 M 0 24 L 18 8 M 0 10 L -16 -6 M 0 10 L 16 -6 M 0 -4 L -13 -19 M 0 -4 L 13 -19 M 0 -18 L -9 -31 M 0 -18 L 9 -31 M 0 -30 L -5 -39 M 0 -30 L 5 -39" stroke-opacity="${lineOp}" stroke-width="1.05"/>
    </g>

    <!-- Minimal leaf contour & botanical seed dots -->
    <g transform="translate(226, 298) rotate(18)" stroke="${accent}" fill="none">
      <path d="M 0 28 C -16 14, -14 -14, 0 -28 C 14 -14, 16 14, 0 28 Z" stroke-opacity="${lineOp}" stroke-width="1.1"/>
      <line x1="0" y1="24" x2="0" y2="-22" stroke-opacity="${softOp}" stroke-width="0.9"/>
      <path d="M 0 8 L -7 0 M 0 -4 L 7 -12" stroke-opacity="${softOp}" stroke-width="0.8"/>
    </g>
    <g fill="${ink}" fill-opacity="${lineOp}">
      <circle cx="44" cy="144" r="1.4"/>
      <circle cx="52" cy="154" r="1"/>
      <circle cx="248" cy="168" r="1.4"/>
      <circle cx="144" cy="336" r="1.3"/>
    </g>
  </svg>`;
}

const FLANK_MASK =
  'linear-gradient(to right, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.75) max(4%, calc(50% - 465px)), rgba(0,0,0,0.06) max(10%, calc(50% - 410px)), transparent 50%, rgba(0,0,0,0.06) min(90%, calc(50% + 410px)), rgba(0,0,0,0.75) min(96%, calc(50% + 465px)), rgba(0,0,0,0.96) 100%)';

/**
 * Renders subtle SVG side-flank textures along the left and right outer margins
 * on desktop viewports for editorial/tactile palettes (newsprint, terminal, kraft).
 */
export const ThemeFlankBackdrop: React.FC<ThemeFlankBackdropProps> = ({ palette, isDark }) => {
  const patternConfig = useMemo(() => {
    if (palette === 'ocean') {
      return {
        url: `url("data:image/svg+xml,${encodeURIComponent(makeOceanSvg(isDark))}")`,
        size: '300px 420px',
        isMatrix: false
      };
    }
    if (palette === 'forest') {
      return {
        url: `url("data:image/svg+xml,${encodeURIComponent(makeForestSvg(isDark))}")`,
        size: '300px 420px',
        isMatrix: false
      };
    }
    if (palette === 'newsprint') {
      return {
        url: `url("data:image/svg+xml,${encodeURIComponent(makeNewsprintSvg(isDark))}")`,
        size: '280px 420px',
        isMatrix: false
      };
    }
    if (palette === 'terminal') {
      return {
        url: `url("data:image/svg+xml,${encodeURIComponent(makeTerminalSvg(isDark))}")`,
        size: '260px 440px',
        isMatrix: true
      };
    }
    if (palette === 'kraft') {
      return {
        url: `url("data:image/svg+xml,${encodeURIComponent(makeKraftSvg(isDark))}")`,
        size: '280px 400px',
        isMatrix: false
      };
    }
    return null;
  }, [palette, isDark]);

  if (!patternConfig) return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden no-print hidden lg:block"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          WebkitMaskImage: FLANK_MASK,
          maskImage: FLANK_MASK
        }}
      >
        <div
          className={`absolute inset-x-0 ${patternConfig.isMatrix ? 'timelog-matrix-drift' : 'inset-y-0'}`}
          style={{
            backgroundImage: patternConfig.url,
            backgroundRepeat: 'repeat',
            backgroundPosition: 'top center',
            backgroundSize: patternConfig.size
          }}
        />
      </div>
    </div>
  );
};
