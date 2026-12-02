import React from 'react';
import { Mail } from 'lucide-react';
import { STRINGS } from '../../constants/config';

export const ContactFeedbackForm: React.FC<{ lang: 'ar' | 'en' }> = ({ lang }) => {
  const t = STRINGS[lang];

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-xl p-4 flex flex-col gap-3.5 shadow-xs">
      <form
        action="https://formsubmit.co/amr.elhaj87@gmail.com"
        method="POST"
        className="flex flex-col gap-3"
      >
        <input type="hidden" name="_subject" value="[سجل الوقت] رسالة جديدة" />

        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-[var(--ink)]">{t.contactSectionTitle}</h4>
            <p className="text-xs text-[var(--ink-soft)] leading-relaxed mt-0.5">
              {lang === 'ar'
                ? 'التطبيق يكبر بأفكاركم ودعمكم المستمر. يسعدنا معرفة رأيك أو ما يجول في خاطرك.'
                : 'Time Log grows with your ideas and kind support. We would love to hear your thoughts!'}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-3 border-t border-[var(--line)]">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1">
              {lang === 'ar' ? 'الاسم (اختياري):' : 'Name (optional):'}
            </label>
            <input
              type="text"
              name="name"
              placeholder={lang === 'ar' ? 'اسمك الكريم...' : 'Your name...'}
              className="w-full bg-[var(--card)] border border-[var(--line)] rounded-xl px-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1">
              {t.lblContactEmail}
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder={t.contactEmailPlaceholder}
              className="w-full bg-[var(--card)] border border-[var(--line)] rounded-xl px-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink-soft)] mb-1">
              {t.lblContactMessage}
            </label>
            <textarea
              name="message"
              required
              rows={3}
              placeholder={t.contactMessagePlaceholder}
              className="w-full bg-[var(--card)] border border-[var(--line)] rounded-xl px-3 py-2 text-xs text-[var(--ink)] focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>{t.btnSendContactText}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
