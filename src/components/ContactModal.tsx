import { useEffect, useState } from 'react';
import { Check, Copy, Mail, X } from 'lucide-react';
import { BRAND } from '../data/studioData';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ContactModal({ open, onClose }: ContactModalProps) {
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState('Garments Accessories & Automation Inquiry');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoUrl = `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact Emon Howlader"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040C1B]/88 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl border border-cyan-400/25 bg-[#081733] p-6 sm:p-8 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-blue-200/12 pb-4">
          <div>
            <p className="font-mono text-xs text-[#22D3EE] uppercase">{BRAND.bookingBadge}</p>
            <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
              Start a Project
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/25 px-3.5 py-1.5 text-xs font-medium text-blue-100 hover:border-[#38BDF8] hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Close</span>
          </button>
        </div>

        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-blue-300/15 bg-[#0E2247] p-4">
            <div>
              <p className="font-mono text-xs text-blue-200/70">Direct Email</p>
              <p className="mt-0.5 text-sm font-medium text-white">{BRAND.email}</p>
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 border border-blue-300/20 bg-[#0A1A36] px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-[#60A5FA] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="font-mono text-xs text-blue-200/75 uppercase">Project Scope</span>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1.5 w-full border border-blue-300/20 bg-[#06142B] px-3.5 py-2.5 text-sm text-white focus:border-[#60A5FA] focus:outline-none"
              >
                <option value="Hang Tags & Brand Packaging Inquiry">
                  Hang Tags &amp; Brand Packaging
                </option>
                <option value="Care Labels & Price Tags Inquiry">
                  Care Labels &amp; Price Tags
                </option>
                <option value="Barcode / QR / Data Matrix Stickers Inquiry">
                  Barcode, QR &amp; Data Matrix Stickers
                </option>
                <option value="Excel / CSV to InDesign Automation Inquiry">
                  Excel / CSV to InDesign Automation
                </option>
                <option value="Carton Stickers & Pre-Press Workflow Inquiry">
                  Carton Stickers &amp; Pre-Press Workflow
                </option>
              </select>
            </label>

            <label className="block">
              <span className="font-mono text-xs text-blue-200/75 uppercase">Brief Notes</span>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share your accessory type, spreadsheet format, or print spec requirements..."
                className="mt-1.5 w-full border border-blue-300/20 bg-[#06142B] px-3.5 py-2.5 text-sm text-white placeholder:text-blue-200/45 focus:border-[#60A5FA] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <span className="font-mono text-xs text-blue-200/75">{BRAND.city}</span>
            <a
              href={mailtoUrl}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-6 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Compose Email</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
