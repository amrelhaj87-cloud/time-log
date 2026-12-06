import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ContactFeedbackForm } from '../Settings/ContactFeedbackForm';

interface ContactFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: 'ar' | 'en';
}

export const ContactFeedbackModal: React.FC<ContactFeedbackModalProps> = ({ isOpen, onClose, lang }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[var(--card)] border border-[var(--line)] rounded-3xl p-4 md:p-5 w-full max-w-md shadow-2xl flex flex-col gap-3 relative animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
          <h3 className="font-bold text-sm text-[var(--ink)]">
            {lang === 'ar' ? '✉️ اقتراح، شكر، أو رسالة' : '✉️ Feedback, Thanks, or Message'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
            className="text-[var(--ink-soft)] hover:text-rose-500 p-1.5 rounded-xl transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ContactFeedbackForm lang={lang} />
      </div>
    </div>
  );
};
