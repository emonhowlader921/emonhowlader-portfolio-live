import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICES } from '../data/studioData';

interface ServicesSectionProps {
  onOpenContact: () => void;
  onNavigate: (pathOrHash: string) => void;
}

export default function ServicesSection({ onOpenContact, onNavigate }: ServicesSectionProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);
  const [overAccordionBody, setOverAccordionBody] = useState(false);
  const [previewPos, setPreviewPos] = useState<{ x: number; y: number } | null>(null);

  // Eagerly preload and decode all 5 service preview images so hover never shows blank
  useEffect(() => {
    SERVICES.forEach((srv) => {
      const img = new Image();
      img.src = srv.previewImage;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, []);

  // Automatically hide floating preview on scroll
  useEffect(() => {
    const onScroll = () => {
      setHoveredIdx(null);
      setPreviewPos(null);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const updatePreviewPosition = (e: React.MouseEvent<HTMLElement>) => {
    const rect = listRef.current?.getBoundingClientRect();
    if (!rect) return;

    const cardW = 272;
    const cardH = 236;

    // Place card safely in the middle gap between left titles and right tags
    const minSafeX = Math.round(rect.width * 0.36);
    const maxSafeX = Math.max(minSafeX, Math.round(rect.width * 0.62) - cardW);
    const rawX = e.clientX - rect.left - cardW * 0.45;
    const clampedX = Math.min(Math.max(rawX, minSafeX), maxSafeX);

    // Clamp vertically BOTH inside the visible browser viewport AND inside listRef bounds
    const desiredViewportTop = Math.min(
      Math.max(e.clientY - cardH * 0.5, 78),
      window.innerHeight - cardH - 16
    );
    const rawY = desiredViewportTop - rect.top;
    const maxContainerY = Math.max(8, rect.height - cardH - 8);
    const clampedY = Math.min(Math.max(rawY, 8), maxContainerY);

    setPreviewPos({ x: clampedX, y: clampedY });
  };

  // Hide preview if hovered row is already expanded OR pointer is inside expanded body
  const activeService =
    hoveredIdx !== null &&
    hoveredIdx !== expandedIdx &&
    !overAccordionBody &&
    previewPos !== null
      ? SERVICES[hoveredIdx]
      : null;

  return (
    <section id="services" className="border-b border-blue-200/12 bg-[#06142B] py-10 sm:py-14">
      {/* Hidden preloaded image cache so preview switches instantaneously */}
      <div aria-hidden="true" className="hidden">
        {SERVICES.map((srv) => (
          <img key={srv.slug} src={srv.previewImage} alt="" />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-7xl px-5 sm:px-8"
      >
        {/* Top Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-7 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(02) SERVICES</span>
          <span className="text-blue-200/70">FIVE DISCIPLINES — ONE PERSON</span>
        </div>

        {/* Section Header */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end mb-8">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.3rem] font-extrabold leading-[1.06] tracking-[-0.025em] text-[#F4F7FC] [text-wrap:balance]">
              Everything your factory needs to{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">stand out</span>{' '}
              — under one roof.
            </h2>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <p className="text-sm sm:text-base leading-[1.65] text-[#B8C7E0]">
              Pick one discipline or the full trim automation stack. Every hang tag, woven label,
              care label, and Excel to InDesign pipeline is led directly by me.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline decoration-[#38BDF8] underline-offset-4 transition-colors hover:text-[#38BDF8] cursor-pointer"
              >
                <span>Capabilities deck</span>
                <ArrowRight className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
              </button>
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:brightness-110 hover:scale-[1.02]"
              >
                <span>Explore all work</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Accordion List */}
        <div
          ref={listRef}
          onMouseMove={updatePreviewPosition}
          onMouseLeave={() => {
            setHoveredIdx(null);
            setOverAccordionBody(false);
            setPreviewPos(null);
          }}
          className="relative border-t border-b border-blue-200/15 divide-y divide-blue-200/15"
        >
          {/* Floating Preview Position Container (left/top kept separate from inner Motion scale so zero transform conflict) */}
          <AnimatePresence>
            {activeService && previewPos && (
              <div
                aria-hidden="true"
                style={{ left: `${previewPos.x}px`, top: `${previewPos.y}px` }}
                className="pointer-events-none absolute z-30 hidden lg:block w-[272px] transition-[left,top] duration-100 ease-out"
              >
                <motion.div
                  key={activeService.number}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  className="overflow-hidden rounded-2xl border border-cyan-400/50 bg-[#081A3A] shadow-[0_24px_60px_rgba(2,8,24,0.88)]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#06142B]">
                    <img
                      src={activeService.previewImage}
                      alt={activeService.previewAlt}
                      loading="eager"
                      decoding="sync"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between px-4 py-2.5 text-[11px] font-mono text-blue-100 bg-[#081A3A]">
                    <span className="text-[#22D3EE]">{activeService.number} · Preview</span>
                    <span>{activeService.timeline}</span>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {SERVICES.map((service, idx) => {
            const isHovered = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;
            const isExpanded = expandedIdx === idx;

            return (
              <div
                key={service.number}
                onMouseEnter={(e) => {
                  setHoveredIdx(idx);
                  updatePreviewPosition(e);
                }}
                className={`transition-all duration-200 ${
                  isHovered ? 'bg-[#0C244E] rounded-2xl' : isDimmed ? 'opacity-55' : 'opacity-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    const next = isExpanded ? null : idx;
                    setExpandedIdx(next);
                    if (next !== null) {
                      setHoveredIdx(null);
                      setPreviewPos(null);
                    }
                  }}
                  aria-expanded={isExpanded}
                  className="group w-full py-5 sm:py-6 px-3 sm:px-6 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#38BDF8]"
                >
                  <div className="flex items-baseline gap-4 sm:gap-8">
                    <span
                      className={`font-mono text-xs sm:text-sm tabular-nums transition-colors duration-200 ${
                        isHovered || isExpanded ? 'text-[#7DD3FC]' : 'text-[#22D3EE]'
                      }`}
                    >
                      {service.number}
                    </span>
                    <h3
                      className={`font-display text-2xl sm:text-4xl font-bold tracking-tight transition-all duration-200 ${
                        isHovered
                          ? 'font-serif italic font-normal text-[#38BDF8]'
                          : isExpanded
                            ? 'text-[#BAE6FD]'
                            : 'text-white'
                      }`}
                    >
                      {service.title}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-8 sm:pl-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {service.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-full px-3 py-1 text-[11px] font-mono transition-colors duration-200 whitespace-nowrap ${
                            isHovered || isExpanded
                              ? 'bg-[#22D3EE] text-[#06142B] font-semibold'
                              : 'border border-blue-200/20 bg-[#0A1F44] text-blue-100/85'
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isHovered || isExpanded
                          ? 'border-[#38BDF8] bg-[#2563EB] text-white'
                          : 'border-blue-200/25 text-blue-100'
                      } ${isExpanded ? 'rotate-45' : ''}`}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </button>

                {/* Smooth Animated Expanded Details Accordion */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      onMouseEnter={() => setOverAccordionBody(true)}
                      onMouseLeave={() => setOverAccordionBody(false)}
                      className="overflow-hidden"
                    >
                      <div className="px-3 sm:px-6 pb-6 pt-1 sm:pl-16">
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 rounded-2xl border border-blue-300/20 bg-[#091C3E] p-5 sm:p-6">
                          <div className="lg:col-span-5 space-y-4">
                            <p className="text-sm sm:text-base text-[#C5D4EA] leading-relaxed">
                              {service.summary}
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="inline-block rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-3.5 py-1 font-mono text-xs font-semibold text-white">
                                {service.timeline}
                              </span>
                              <a
                                href={`/services/${service.slug}/`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onNavigate(`/services/${service.slug}/`);
                                }}
                                className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#7DD3FC] hover:text-white underline decoration-[#38BDF8]/60 underline-offset-4 transition-colors"
                              >
                                <span>Service Details &amp; FAQ</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            </div>
                          </div>

                          <div className="lg:col-span-4 space-y-2">
                            <p className="font-mono text-xs text-blue-200/70 uppercase">
                              Deliverables
                            </p>
                            <ul className="space-y-1.5 text-sm text-blue-100/90">
                              {service.deliverables.map((del) => (
                                <li key={del} className="flex items-start gap-2">
                                  <span className="mt-2 h-1 w-1 shrink-0 bg-[#22D3EE]" aria-hidden="true" />
                                  <span>{del}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="lg:col-span-3">
                            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-blue-300/25 bg-[#06142B]">
                              <img
                                src={service.previewImage}
                                alt={service.previewAlt}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
