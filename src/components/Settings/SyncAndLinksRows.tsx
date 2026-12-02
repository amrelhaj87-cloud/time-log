import React from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Check,
  Cloud,
  MessageCircle,
  RefreshCw,
  Share2,
  Smartphone
} from 'lucide-react';
import { STRINGS } from '../../constants/config';
import { buildWhatsAppShareUrl } from '../../utils/shareApp';
import KofiButton from '../KofiButton';
import { SettingsSwitch } from './SettingsSwitch';

interface SyncAndLinksRowsProps {
  isUserLoggedIn: boolean;
  autoCloudSync: boolean;
  onToggleAutoCloudSync?: (enabled: boolean) => void;
  isSyncingAllWeeks: boolean;
  onTriggerManualCloudSync: () => void;
  syncResultMsg: string | null;
  isCalSyncConnected: boolean;
  currentUserEmail?: string | null;
  calSyncEnabled: boolean;
  onConnectGCal: () => void;
  onDisconnectGCal?: () => void;
  onToggleCalSync: (enabled: boolean) => void;
  onCloseModal: () => void;
  onOpenPwaModal: () => void;
  onOpenGuide: () => void;
  shareFeedback: 'shared' | 'copied' | null;
  onShareApp: () => void;
  lang: 'ar' | 'en';
}

/**
 * Direct fragment children of `.settings-flat`:
 * Full Cloud Sync, Google Calendar Sync, PWA Install, Guide, Share App, and Ko-fi Support.
 */
export const SyncAndLinksRows: React.FC<SyncAndLinksRowsProps> = ({
  isUserLoggedIn,
  autoCloudSync,
  onToggleAutoCloudSync,
  isSyncingAllWeeks,
  onTriggerManualCloudSync,
  syncResultMsg,
  isCalSyncConnected,
  currentUserEmail,
  calSyncEnabled,
  onConnectGCal,
  onDisconnectGCal,
  onToggleCalSync,
  onCloseModal,
  onOpenPwaModal,
  onOpenGuide,
  shareFeedback,
  onShareApp,
  lang
}) => {
  const t = STRINGS[lang];

  return (
    <>
      {/* Auto Cloud Sync Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col gap-2.5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <Cloud className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs text-[var(--ink)] block truncate">
                {lang === 'ar' ? 'المزامنة السحابية الشاملة' : 'Full Cloud Sync'}
              </h4>
              <span className="text-[11px] text-[var(--ink-soft)] block truncate">
                {isUserLoggedIn
                  ? autoCloudSync
                    ? lang === 'ar'
                      ? 'مفعلة ✓ (مزامنة كل الأسابيع تلقائياً)'
                      : 'Active ✓ (Auto-syncs all weeks)'
                    : lang === 'ar'
                      ? 'يدوية (يمكنك المزامنة بضغطة زر)'
                      : 'Manual (Sync on demand)'
                  : lang === 'ar'
                    ? 'يتطلب تسجيل الدخول'
                    : 'Requires sign-in'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {isUserLoggedIn && (
              <button
                type="button"
                disabled={isSyncingAllWeeks}
                onClick={onTriggerManualCloudSync}
                className="px-2.5 py-1 rounded-lg font-semibold text-xs transition-all shadow-xs cursor-pointer bg-[var(--card)] hover:bg-[var(--line)] border border-[var(--line)] text-[var(--ink)] flex items-center gap-1.5 disabled:opacity-50"
                title={
                  lang === 'ar'
                    ? 'مزامنة كل الأسابيع المسجلة محلياً إلى السحابة فوراً'
                    : 'Sync all local weeks to cloud now'
                }
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAllWeeks ? 'animate-spin text-blue-600' : ''}`} />
                <span>
                  {isSyncingAllWeeks
                    ? lang === 'ar'
                      ? 'جارٍ المزامنة...'
                      : 'Syncing...'
                    : lang === 'ar'
                      ? 'مزامنة الآن'
                      : 'Sync Now'}
                </span>
              </button>
            )}
            {isUserLoggedIn && (
              <SettingsSwitch
                checked={autoCloudSync}
                onChange={(next) => onToggleAutoCloudSync?.(next)}
                activeBgClass="peer-checked:bg-blue-600"
                title={lang === 'ar' ? 'المزامنة التلقائية لكل الأسابيع' : 'Auto Cloud Sync'}
              />
            )}
          </div>
        </div>
        {syncResultMsg && (
          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{syncResultMsg}</span>
          </div>
        )}
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[var(--ink-soft)] border-t border-dashed border-[var(--line)] pt-2">
          <span aria-hidden="true">🔒</span>
          <span>
            {lang === 'ar'
              ? 'بياناتك لك وحدك: محفوظة باسم حسابك ولا يقدر أحد غيرك يقرأها. لا إعلانات، لا تتبّع، ولا نبيع شيئاً. '
              : 'Your data is yours alone: stored under your account and readable by no one else. No ads, no tracking, nothing sold. '}
            <a
              href="/privacy/"
              target="_blank"
              rel="noopener"
              className="underline hover:text-[var(--ink)] whitespace-nowrap"
            >
              {lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy policy'}
            </a>
          </span>
        </p>
      </div>

      {/* Google Calendar Sync Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-xs text-[var(--ink)] block truncate">
              {lang === 'ar' ? 'ربط تقويم جوجل' : 'Google Calendar'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)] block truncate">
              {isCalSyncConnected
                ? lang === 'ar'
                  ? `متصل ✓ (${currentUserEmail || 'Google'})`
                  : `Connected ✓ (${currentUserEmail || 'Google'})`
                : calSyncEnabled
                  ? lang === 'ar'
                    ? 'مفعل ✓ (يحتاج تحديث الرمز 🔄)'
                    : 'Active ✓ (Refresh Token 🔄)'
                  : lang === 'ar'
                    ? 'غير متصل'
                    : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {isCalSyncConnected ? (
            <button
              type="button"
              onClick={onDisconnectGCal}
              className="px-2.5 py-1 rounded-lg font-semibold text-xs transition-all shadow-xs cursor-pointer bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800 hover:bg-rose-100"
              title={lang === 'ar' ? 'فصل حساب التقويم' : 'Disconnect calendar'}
            >
              {lang === 'ar' ? 'فصل' : 'Disconnect'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onConnectGCal}
              className="px-2.5 py-1 rounded-lg font-semibold text-xs transition-all shadow-xs cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {calSyncEnabled
                ? lang === 'ar'
                  ? 'تحديث الرمز'
                  : 'Refresh Token'
                : lang === 'ar'
                  ? 'ربط الحساب'
                  : 'Connect'}
            </button>
          )}
          <SettingsSwitch
            checked={calSyncEnabled}
            onChange={(next) => onToggleCalSync(next)}
            title={lang === 'ar' ? 'مزامنة أحداث التقويم' : 'Sync Calendar Events'}
          />
        </div>
      </div>

      {/* PWA / Install Application Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.appInstallSectionTitle}</h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {lang === 'ar' ? 'الشاشة الرئيسية' : 'Home Screen'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onCloseModal();
            onOpenPwaModal();
          }}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs cursor-pointer transition-all shadow-xs whitespace-nowrap"
        >
          {lang === 'ar' ? 'تثبيت' : 'Install'}
        </button>
      </div>

      {/* Time Log Comprehensive Guide Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-600 text-white shadow-xs">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">{t.guideSettingsLabel}</h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {lang === 'ar' ? 'فلسفة التاقات والأهداف' : 'Tags & Philosophy'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onCloseModal();
            onOpenGuide();
          }}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs cursor-pointer transition-all shadow-xs whitespace-nowrap flex items-center gap-1"
        >
          <span>{t.txtGuideSettingsBtn}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Share App Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-xs sm:col-span-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'شارك التطبيق مع أصدقائك' : 'Share Time Log'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {lang === 'ar'
                ? 'انسخ رسالة جاهزة أو أرسلها مباشرة في واتساب'
                : 'Copy a ready message or send directly on WhatsApp'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          <a
            href={buildWhatsAppShareUrl(lang)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs cursor-pointer transition-all shadow-xs whitespace-nowrap inline-flex items-center gap-1"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'واتساب' : 'WhatsApp'}</span>
          </a>
          <button
            type="button"
            onClick={onShareApp}
            className="px-3 py-1.5 rounded-lg bg-[var(--card)] hover:bg-indigo-600 hover:text-white border border-[var(--line)] hover:border-indigo-600 text-[var(--ink)] font-semibold text-xs cursor-pointer transition-all shadow-xs whitespace-nowrap inline-flex items-center gap-1"
          >
            {shareFeedback ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>
              {shareFeedback === 'copied'
                ? lang === 'ar'
                  ? 'تم النسخ ✓'
                  : 'Copied ✓'
                : shareFeedback === 'shared'
                  ? lang === 'ar'
                    ? 'تمت المشاركة ✓'
                    : 'Shared ✓'
                  : lang === 'ar'
                    ? 'مشاركة'
                    : 'Share'}
            </span>
          </button>
        </div>
      </div>

      {/* Ko-fi Support Card */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-3.5 flex items-center justify-between shadow-xs sm:col-span-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-[#ff5e5b]/10 text-[#ff5e5b] shrink-0">
            <span className="text-base">☕</span>
          </div>
          <div>
            <h4 className="font-bold text-xs text-[var(--ink)] block">
              {lang === 'ar' ? 'ادعم استمرار وتطوير التطبيق' : 'Support App Development'}
            </h4>
            <span className="text-[11px] text-[var(--ink-soft)]">
              {lang === 'ar' ? 'عبر منصة Ko-fi' : 'via Ko-fi'}
            </span>
          </div>
        </div>
        <KofiButton username="zerocold" lang={lang} />
      </div>
    </>
  );
};
