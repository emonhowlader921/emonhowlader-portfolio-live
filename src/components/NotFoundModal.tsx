import { useEffect } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { BRAND } from '../data/studioData';

interface NotFoundModalProps {
  open: boolean;
  onClose: () => void;
}

export default function NotFoundModal({ open, onClose }: NotFoundModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="404 Page Preview"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040C1C]/95 p-6 text-white"
      onClick={onClose}
    >
      <div
        className="relative max-w-lg w-full rounded-3xl border border-cyan-400/25 bg-[#081733] p-8 sm:p-10 text-center space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close 404 preview"
          className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-blue-300/25 text-blue-100 hover:border-[#38BDF8] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <p className="font-mono text-xs tracking-widest text-[#22D3EE] uppercase">
          {BRAND.brandName}
        </p>
        <p className="font-display text-7xl sm:text-8xl font-extrabold tracking-tight bg-gradient-to-r from-[#2563EB] to-[#22D3EE] bg-clip-text text-transparent">
          404
        </p>
        <h3 className="font-display text-2xl font-bold text-white">
          Page not found in this print run.
        </h3>
        <p className="text-sm text-[#B8C7E0] leading-relaxed">
          The sheet or route you requested isn&apos;t in the current layout. Return to the main
          portfolio to explore garments accessories design and automation systems.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>
      </div>
    </div>
  );
}
