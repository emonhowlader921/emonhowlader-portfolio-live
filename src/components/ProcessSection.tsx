import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Cpu,
  Layers,
  PenTool,
  Rocket,
} from 'lucide-react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react';
import { BRAND, PROCESS_STEPS } from '../data/studioData';

interface ProcessSectionProps {
  onOpenContact: () => void;
}

const STEP_ICONS = [Compass, Layers, PenTool, Cpu, Rocket];

export default function ProcessSection({ onOpenContact }: ProcessSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const slidingRowRef = useRef<HTMLDivElement>(null);
  const [maxShiftPx, setMaxShiftPx] = useState(1090);
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const measure = () => {
      const vp = viewportRef.current;
      const row = slidingRowRef.current;
      if (!vp || !row) return;
      const shift = Math.max(0, row.scrollWidth - vp.clientWidth);
      if (shift > 0) {
        setMaxShiftPx(shift);
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (viewportRef.current) ro.observe(viewportRef.current);
    if (slidingRowRef.current) ro.observe(slidingRowRef.current);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 64px', 'end end'],
  });

  // Exact pixel horizontal shift across full 5-card width so active card and 01/05->05/05 counter always match 1:1
  const xTransform = useTransform(scrollYProgress, [0, 1], [0, -maxShiftPx]);
  const progressWidth = useTransform(scrollYProgress, [0, 1], ['20%', '100%']);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.min(1, Math.max(0, latest));
    const idx = Math.min(5, Math.max(1, Math.round(clamped * 4) + 1));
    setActiveStep(idx);
  });

  const jumpToStep = (stepNumber: number) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollableDistance = Math.max(1, track.offsetHeight - window.innerHeight + 64);
    const trackTop = track.getBoundingClientRect().top + window.scrollY - 64;
    const ratio = (stepNumber - 1) / 4;
    window.scrollTo({
      top: trackTop + ratio * scrollableDistance,
      behavior: 'smooth',
    });
  };

  return (
    <section id="process" className="border-b border-blue-200/12 bg-[#06142B]">
      {/* Desktop Pinned Horizontal Scroll Track */}
      <div ref={trackRef} className="hidden lg:block relative h-[215vh]">
        <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden flex items-center">
          <div className="mx-auto w-full max-w-7xl px-8">
            <div className="grid grid-cols-12 gap-8 items-center">
              {/* Sticky Left Heading Column (higher z-index + bg so cards never overlap/clip heading) */}
              <div className="col-span-4 relative z-20 bg-[#06142B] pr-4 flex flex-col justify-between min-h-[400px]">
                <div className="space-y-4">
                  <p className="font-mono text-[11px] tracking-[0.22em] text-[#38BDF8] uppercase">
                    (03) PROCESS
                  </p>
                  <h2 className="font-display text-5xl lg:text-[3.85rem] font-extrabold leading-[0.95] tracking-tight text-[#F4F7FC]">
                    How I
                    <span className="block font-serif italic font-normal text-[#38BDF8]">
                      work
                    </span>
                  </h2>
                  <p className="text-base leading-[1.65] text-[#B8C7E0]">
                    Excel / CSV data → InDesign template & data merge → barcode / QR variable data → bulk hang tag & label print-ready PDF. I check size, colour and spec before output, so production does not stop for artwork mistakes.
                    transparent milestones and zero guesswork.
                  </p>
                </div>

                <p className="inline-flex items-center gap-3 pt-6 font-mono text-[11px] tracking-[0.2em] text-blue-200/75 uppercase">
                  <span className="h-[1.5px] w-8 bg-[#38BDF8]" aria-hidden="true" />
                  <span>SCROLL TO EXPLORE</span>
                </p>
              </div>

              {/* Sliding 5 Cards Track with w-max so all 5 cards travel cleanly 01 -> 05 */}
              <div ref={viewportRef} className="col-span-8 overflow-hidden py-2">
                <motion.div
                  ref={slidingRowRef}
                  style={{ x: xTransform }}
                  className="flex w-max gap-6 will-change-transform"
                >
                  {PROCESS_STEPS.map((step, i) => {
                    const Icon = STEP_ICONS[i];
                    const isActive = activeStep === i + 1;
                    return (
                      <article
                        key={step.number}
                        className={`group w-[355px] h-[420px] shrink-0 rounded-[28px] border p-8 flex flex-col justify-between transition-all duration-300 ${
                          isActive
                            ? 'border-[#38BDF8]/80 bg-[#0E2857] shadow-[0_22px_54px_rgba(37,99,235,0.34)] ring-1 ring-[#38BDF8]/40'
                            : 'border-white/12 bg-[#081A3A] ring-1 ring-inset ring-white/[0.04] hover:bg-[#0D2550] hover:border-[#38BDF8]/40'
                        }`}
                      >
                        <div className="space-y-6">
                          <div className="flex items-start justify-between">
                            <span
                              className={`flex h-14 w-14 items-center justify-center rounded-full border transition-colors duration-200 ${
                                isActive
                                  ? 'border-[#38BDF8] bg-[#2563EB] text-white'
                                  : 'border-[#38BDF8]/30 bg-[#1D4ED8]/22 text-[#38BDF8]'
                              }`}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span
                              className={`font-display text-[5rem] font-extrabold leading-none tabular-nums transition-all duration-200 ${
                                isActive
                                  ? 'text-transparent [-webkit-text-stroke:1.8px_#22D3EE]'
                                  : 'process-num-outline'
                              }`}
                            >
                              {step.number}
                            </span>
                          </div>

                          <div className="space-y-2.5 pt-1">
                            <h3 className="font-display text-[1.6rem] font-bold text-[#F4F7FC]">
                              {step.title}
                            </h3>
                            <p className="text-sm leading-relaxed text-[#B8C7E0]">
                              {step.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                          <span className="inline-block shrink-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-1.5 text-xs font-sans font-semibold text-white">
                            {step.duration}
                          </span>
                          <p className="font-sans text-xs text-blue-200/75 truncate">{step.tags}</p>
                        </div>
                      </article>
                    );
                  })}
                </motion.div>
              </div>
            </div>

            {/* Full-Width Synced Bottom Progress Row + Step Buttons */}
            <div className="mt-8 flex items-center gap-5">
              <span className="shrink-0 font-mono text-xs font-semibold text-white tabular-nums">
                0{activeStep} <span className="text-blue-200/45">/ 05</span>
              </span>
              <div className="h-[2px] w-full bg-white/10 overflow-hidden rounded-full">
                <motion.div
                  style={{ width: progressWidth }}
                  className="h-full bg-gradient-to-r from-[#2563EB] to-[#22D3EE]"
                />
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => jumpToStep(n)}
                    aria-label={`Jump to step 0${n}`}
                    className={`h-6 px-2 rounded-full font-mono text-[10px] transition-colors cursor-pointer ${
                      activeStep === n
                        ? 'bg-[#2563EB] text-white font-bold'
                        : 'text-blue-200/60 hover:text-white'
                    }`}
                  >
                    0{n}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet 390px Horizontal Swipe Track */}
      <div className="lg:hidden px-5 sm:px-8 py-12 space-y-6">
        <div className="space-y-3">
          <p className="font-mono text-xs tracking-widest text-[#38BDF8] uppercase">
            (03) PROCESS
          </p>
          <h2 className="font-display text-4xl font-extrabold leading-[0.98] tracking-tight text-[#F4F7FC]">
            How I <span className="block font-serif italic font-normal text-[#38BDF8]">work</span>
          </h2>
          <p className="text-sm leading-[1.65] text-[#B8C7E0]">
            A clear, proven path from raw Excel PO sheet to press-ready bulk output.
          </p>
        </div>

        <div
          data-cursor="drag"
          className="no-scrollbar flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2"
        >
          {PROCESS_STEPS.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <article
                key={step.number}
                className="group snap-start w-[285px] min-h-[350px] shrink-0 rounded-[28px] border border-white/12 bg-[#081A3A] ring-1 ring-inset ring-white/[0.04] p-6 flex flex-col justify-between transition-colors duration-200 hover:bg-[#0D2550]"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#38BDF8]/30 bg-[#1D4ED8]/22 text-[#38BDF8]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="process-num-outline font-display text-6xl font-extrabold leading-none tabular-nums">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#F4F7FC]">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-[#B8C7E0]">{step.description}</p>
                </div>

                <div className="flex items-center gap-2.5 pt-4 border-t border-white/10">
                  <span className="inline-block shrink-0 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-3.5 py-1 text-xs font-sans font-semibold text-white">
                    {step.duration}
                  </span>
                  <p className="font-sans text-xs text-blue-200/75 truncate">{step.tags}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Process CTA Band */}
      <div className="border-t border-blue-200/12 bg-gradient-to-r from-[#081A3A] via-[#0C2654] to-[#081A3A] py-10 sm:py-12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <p className="font-mono text-xs tracking-widest text-[#38BDF8] uppercase">
              HAVE A PROJECT IN MIND?
            </p>
            <h3 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white">
              Let&apos;s make it{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">
                unforgettable.
              </span>
            </h3>
            <a
              href={`mailto:${BRAND.email}`}
              className="inline-block pt-1 font-mono text-sm sm:text-base text-blue-100 underline decoration-[#38BDF8] underline-offset-4 hover:text-[#38BDF8]"
            >
              {BRAND.email}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={onOpenContact}
              aria-label="Start a project"
              className="group relative flex h-26 w-26 sm:h-30 sm:w-30 items-center justify-center rounded-full border border-[#38BDF8]/35 bg-[#06142B]/90 shadow-[0_12px_40px_rgba(37,99,235,0.35)] transition-transform duration-200 hover:scale-105 cursor-pointer"
            >
              <svg
                viewBox="0 0 120 120"
                className="animate-spin-slow h-22 w-22 sm:h-26 sm:w-26"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="processCtaPath"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text
                  fill="#BAE6FD"
                  fontSize="8.6"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="2.2"
                >
                  <textPath href="#processCtaPath">
                    START A PROJECT • LET&apos;S TALK •
                  </textPath>
                </text>
              </svg>
              <span className="absolute flex h-11 w-11 sm:h-13 sm:w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white shadow-lg transition-all duration-200 group-hover:scale-110 group-hover:brightness-115">
                <ArrowUpRight className="animate-spin-arrow h-5 w-5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenContact}
              className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-6 pr-2 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.4)] transition-all duration-200 hover:brightness-115 hover:scale-[1.03] cursor-pointer"
            >
              <span>Start a project</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#06142B] transition-transform duration-200 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
