import React from 'react';

interface KofiButtonProps {
  username?: string;
  className?: string;
  lang?: 'ar' | 'en';
  variant?: 'default' | 'pill' | 'compact' | 'link';
}

export default function KofiButton({
  username = 'zerocold',
  className = '',
  lang = 'en',
  variant = 'default'
}: KofiButtonProps) {
  if (variant === 'compact') {
    return (
      <a
        href={`https://ko-fi.com/${username}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border border-[#ff5e5b]/35 bg-[var(--card)] text-[#ff5e5b] hover:bg-[#ff5e5b] hover:text-white transition-all shadow-2xs cursor-pointer active:scale-95 ${className}`}
      >
        <span aria-hidden="true">☕</span>
        <span>{lang === 'ar' ? 'ادعمني بقهوة' : 'Buy me a coffee'}</span>
      </a>
    );
  }

  if (variant === 'link') {
    return (
      <a
        href={`https://ko-fi.com/${username}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1 text-[var(--ink-soft)] hover:text-[#ff5e5b] underline-offset-2 hover:underline transition-colors cursor-pointer ${className}`}
      >
        <span aria-hidden="true">☕</span>
        <span>{lang === 'ar' ? 'ادعمني بقهوة' : 'Buy me a coffee'}</span>
      </a>
    );
  }

  if (variant === 'pill') {
    return (
      <a
        href={`https://ko-fi.com/${username}`}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border border-[#ff5e5b]/30 bg-[#ff5e5b]/10 text-[#ff5e5b] hover:bg-[#ff5e5b] hover:text-white transition-all cursor-pointer ${className}`}
      >
        <span aria-hidden="true">☕</span>
        <span>{lang === 'ar' ? 'ادعمني بقهوة' : 'Buy me a coffee'}</span>
      </a>
    );
  }

  return (
    <a
      href={`https://ko-fi.com/${username}`}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 px-4 py-2 bg-[#ff5e5b] hover:bg-[#e04a47] text-white font-medium text-sm rounded-lg shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer ${className}`}
    >
      <span className="text-base">☕</span>
      <span>{lang === 'ar' ? 'ادعمني على Ko-fi' : 'Support on Ko-fi'}</span>
    </a>
  );
}
