import { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../data/studioData';

interface FaqSectionProps {
  onNavigate?: (pathOrHash: string) => void;
  showViewAllLink?: boolean;
}

export default function FaqSection({ onNavigate, showViewAllLink = true }: FaqSectionProps) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="border-b border-blue-200/12 bg-[#06142B] py-14 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-7xl px-5 sm:px-8"
      >
        {/* Top Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-10 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(07) FREQUENTLY ASKED QUESTIONS</span>
          <span className="text-blue-200/70">GARMENTS ACCESSORIES · PRE-PRESS · AUTOMATION</span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
              Answers for{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">factories</span>{' '}
              &amp; merchandisers.
            </h2>
            <p className="text-sm sm:text-base text-[#B8C7E0] leading-relaxed">
              Practical answers covering hang tags, woven &amp; care labels, size labels, barcode
              &amp; QR variable data, carton stickers, and Excel to InDesign data merge in Dhaka
              and Gazipur.
            </p>
            {showViewAllLink && onNavigate && (
              <a
                href="/faq"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/faq');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-blue-300/25 bg-[#091D42] px-5 py-2.5 text-sm font-semibold text-white hover:border-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
              >
                <span>Open Full FAQ Page</span>
                <ArrowRight className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              </a>
            )}
          </div>

          <div className="lg:col-span-7 border-t border-b border-blue-200/15 divide-y divide-blue-200/15">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.question} className="py-4 sm:py-5">
                  <button
                    type="button"
                    data-cursor="read"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-lg sm:text-xl font-bold text-white transition-colors hover:text-[#7DD3FC]">
                      {item.question}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isOpen
                          ? 'border-[#38BDF8] bg-[#2563EB] text-white rotate-45'
                          : 'border-blue-200/25 text-blue-100'
                      }`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 pr-8 text-sm sm:text-base leading-relaxed text-[#B8C7E0]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
