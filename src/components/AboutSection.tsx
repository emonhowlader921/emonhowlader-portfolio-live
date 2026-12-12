import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import {
  ABOUT_PRINCIPLES,
  ABOUT_STATS,
  ABOUT_TICKER_ITEMS,
  UPLOADED_ASSETS,
} from '../data/studioData';

interface WordRevealProps {
  word: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  mouseRatio: number | null;
  tone?: 'white' | 'cyanItalic' | 'grey';
}

function ScrollLitWord({
  word,
  index,
  total,
  progress,
  mouseRatio,
  tone = 'white',
}: WordRevealProps) {
  const start = (index / total) * 0.7;
  const end = Math.min(start + 0.14, 1);
  const opacity = useTransform(progress, [start, end], [0.28, 1]);

  const wordPos = total > 1 ? index / (total - 1) : 0.5;
  const proximity =
    mouseRatio === null ? 0 : Math.max(0, 1 - Math.abs(mouseRatio - wordPos) * 2.4);

  let color = '#F4F7FC';
  if (tone === 'cyanItalic') {
    color = proximity > 0.35 ? '#67E8F9' : '#38BDF8';
  } else if (tone === 'grey') {
    color = proximity > 0.45 ? '#CBD5E1' : '#8BA3C7';
  } else {
    color = proximity > 0.55 ? '#7DD3FC' : proximity > 0.2 ? '#BAE6FD' : '#F4F7FC';
  }

  return (
    <motion.span
      style={{ opacity, color }}
      className={`transition-colors duration-200 ${
        tone === 'cyanItalic' ? 'font-serif italic font-normal' : ''
      }`}
    >
      {word}{' '}
    </motion.span>
  );
}

const ABOUT_OUTLINE_ITEMS = [
  'GARMENTS ACCESSORIES',
  'EXCEL TO INDESIGN',
  'BARCODE & QR',
  'PRE-PRESS AUTOMATION',
];

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [tickerIdx, setTickerIdx] = useState(0);
  const [counts, setCounts] = useState<number[]>(ABOUT_STATS.map(() => 0));
  const [headingMouseRatio, setHeadingMouseRatio] = useState<number | null>(null);
  const statsAnimated = useRef(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.85', 'center 0.45'],
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % ABOUT_TICKER_ITEMS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;

    const triggerCountUp = () => {
      if (statsAnimated.current) return;
      statsAnimated.current = true;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setCounts(ABOUT_STATS.map((s) => s.value));
        return;
      }

      const duration = 1200;
      const start = performance.now();

      const step = (now: number) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        setCounts(ABOUT_STATS.map((s) => Math.round(eased * s.value)));
        if (p < 1) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          triggerCountUp();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const lineStart = ['Nineteen', 'years', 'of'];
  const italicWords = ['garments', 'accessories'];
  const midWords = ['craft,'];
  const lastLineGreyWords = ['engineered', 'for', 'automated', 'print', 'production.'];
  const totalWords =
    lineStart.length + italicWords.length + midWords.length + lastLineGreyWords.length;

  return (
    <section
      ref={sectionRef}
      id="about"
      className="border-b border-blue-200/12 bg-[#071633] py-10 sm:py-14 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Row Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-3 mb-5 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(01) ABOUT &amp; STORY</span>
          <span className="text-blue-200/70">19+ YEARS — DHAKA / GAZIPUR</span>
        </div>
      </div>

      {/* Sliding Outline Text Strip */}
      <div
        aria-hidden="true"
        className="mb-7 border-b border-blue-200/10 pb-4 overflow-hidden select-none"
      >
        <div className="animate-marquee items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center">
              {ABOUT_OUTLINE_ITEMS.map((item) => (
                <div key={`${dup}-${item}`} className="flex items-center">
                  <span className="text-stroke-cyan font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight uppercase px-5 whitespace-nowrap opacity-80">
                    {item}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#38BDF8]/65" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-7xl px-5 sm:px-8"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Left Column: Arched Dark Navy Grid Panel with Replaced Polyhedron Wireframe + Contained EST. 19+ & Currently Crafting */}
          <div className="lg:col-span-5 relative">
            <div
              style={{
                backgroundImage:
                  'repeating-linear-gradient(to right, rgba(56, 189, 248, 0.065) 0 1px, transparent 1px 64px)',
              }}
              className="relative overflow-hidden rounded-t-[260px] rounded-b-[24px] border border-white/14 bg-[#06142B] p-5 sm:p-7 min-h-[420px] sm:min-h-[465px] flex flex-col justify-end shadow-[0_28px_80px_rgba(2,8,24,0.8)]"
            >
              {/* Attached Polyhedron Wireframe Graphic replacing the blue sphere */}
              <div className="pointer-events-none absolute inset-x-0 top-6 bottom-28 flex items-center justify-center p-4">
                <svg viewBox="0 0 200 200" role="img" aria-label="Animated blue geometric wireframe polyhedron by Emon Howlader" className="h-full w-full animate-[spin_24s_linear_infinite]"><g fill="none" stroke="#38bdf8" strokeWidth="1.5"><polygon points="100,10 180,60 160,150 100,190 40,150 20,60" /><polygon points="100,10 140,80 100,190 60,80" /><polygon points="20,60 140,80 180,60" /><polygon points="40,150 60,80 160,150" /><circle cx="100" cy="100" r="34" stroke="#818cf8" /></g><g fill="#e0f2fe"><circle cx="100" cy="10" r="3" /><circle cx="180" cy="60" r="3" /><circle cx="160" cy="150" r="3" /><circle cx="100" cy="190" r="3" /><circle cx="40" cy="150" r="3" /><circle cx="20" cy="60" r="3" /></g></svg>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#06142B] via-[#06142B]/80 to-transparent"
              />

              {/* Strictly Contained Bottom Row INSIDE Arch Box: EST. 19+ Left + CURRENTLY CRAFTING Right */}
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="shrink-0">
                  <p className="font-mono text-xs tracking-widest text-blue-200/80">EST.</p>
                  <p className="font-display text-5xl sm:text-[4.25rem] font-extrabold leading-[0.95] tracking-tight bg-gradient-to-r from-[#3B82F6] via-[#38BDF8] to-[#22D3EE] bg-clip-text text-transparent tabular-nums">
                    19+
                  </p>
                </div>

                {/* Cleanly Contained Currently Crafting Card (never sticks out of arch bounds) */}
                <div className="w-full sm:w-[13.5rem] rounded-[18px] border border-white/15 bg-[#081A3A]/92 backdrop-blur-xl px-4 py-3.5 shadow-xl">
                  <div className="flex items-center gap-2 text-[9.5px] font-mono tracking-widest text-blue-200/85 uppercase">
                    <span
                      className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">CURRENTLY CRAFTING</span>
                  </div>
                  <p className="mt-1.5 font-display text-xs sm:text-[13px] font-bold text-white leading-snug truncate">
                    {ABOUT_TICKER_ITEMS[tickerIdx]}
                  </p>
                  <p className="mt-0.5 text-[11px] text-blue-200/70 truncate">
                    Senior craft · Dhaka, BD
                  </p>
                </div>
              </div>
            </div>

            {/* Overlapping Top-Right Rotating Badge straddling arch rim */}
            <div className="flex absolute top-2 right-1 sm:top-4 sm:-right-2 z-20 h-22 w-22 sm:h-26 sm:w-26 items-center justify-center rounded-full border border-white/15 bg-[#06142B]/95 shadow-2xl">
              <svg
                viewBox="0 0 120 120"
                className="animate-spin-slow h-18 w-18 sm:h-22 sm:w-22"
                aria-hidden="true"
              >
                <defs>
                  <path
                    id="aboutBadgePath"
                    d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                  />
                </defs>
                <text
                  fill="#E2E8F0"
                  fontSize="8.8"
                  fontFamily="JetBrains Mono, monospace"
                  letterSpacing="2"
                >
                  <textPath href="#aboutBadgePath">
                    SMART AUTOMATION BY EMON •
                  </textPath>
                </text>
              </svg>
              <span className="absolute flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#06B6D4] shadow-lg">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-white" fill="currentColor" aria-hidden="true">
                  <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
                </svg>
              </span>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            <h2
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                setHeadingMouseRatio(ratio);
              }}
              onMouseLeave={() => setHeadingMouseRatio(null)}
              className="font-display text-3xl sm:text-5xl lg:text-[3.1rem] font-extrabold leading-[1.12] tracking-[-0.025em] [text-wrap:balance]"
            >
              {lineStart.map((w, i) => (
                <ScrollLitWord
                  key={`b-${i}`}
                  word={w}
                  index={i}
                  total={totalWords}
                  progress={scrollYProgress}
                  mouseRatio={headingMouseRatio}
                  tone="white"
                />
              ))}
              {/* Inline Work Image 1 */}
              <span className="inline-flex align-middle mx-1.5 -mt-1.5 h-9 w-16 sm:h-11 sm:w-20 overflow-hidden rounded-full border border-cyan-300/40 shadow-md">
                <img
                  src={UPLOADED_ASSETS.hangTagThumb}
                  alt="Garment hang tag artwork sample"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </span>
              {italicWords.map((w, i) => (
                <ScrollLitWord
                  key={`a-${i}`}
                  word={w}
                  index={lineStart.length + i}
                  total={totalWords}
                  progress={scrollYProgress}
                  mouseRatio={headingMouseRatio}
                  tone="cyanItalic"
                />
              ))}
              {midWords.map((w, i) => (
                <ScrollLitWord
                  key={`m-${i}`}
                  word={w}
                  index={lineStart.length + italicWords.length + i}
                  total={totalWords}
                  progress={scrollYProgress}
                  mouseRatio={headingMouseRatio}
                  tone="white"
                />
              ))}
              {/* Inline Work Image 2 */}
              <span className="inline-flex align-middle mx-1.5 -mt-1.5 h-9 w-16 sm:h-11 sm:w-20 overflow-hidden rounded-full border border-cyan-300/40 shadow-md">
                <img
                  src={UPLOADED_ASSETS.excelThumb}
                  alt="Excel to InDesign data merge spreadsheet"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </span>
              {lastLineGreyWords.map((w, i) => (
                <ScrollLitWord
                  key={`g-${i}`}
                  word={w}
                  index={lineStart.length + italicWords.length + midWords.length + i}
                  total={totalWords}
                  progress={scrollYProgress}
                  mouseRatio={headingMouseRatio}
                  tone="grey"
                />
              ))}
            </h2>

            <p className="text-base sm:text-[17px] leading-[1.68] text-[#B8C7E0]">
              I am Emon Howlader, a Senior Graphic Designer with 19+ years in garments accessories design and pre-press. I build Excel to InDesign automation for bulk hang tags and labels, and I teach this automation in Bengali so other designers can work with fewer mistakes. When you work with <strong className="font-semibold text-white">Smart Automation by Emon</strong>,
              you work directly with me from first trim file audit to final pre-press release. No account
              managers, no junior hand-offs—just senior craftsmanship across garment factory accessories
              design, Excel formula engineering, and bulk Excel to InDesign data merge.
            </p>

            {/* Three Principles Rows */}
            <div className="border-t border-b border-white/10 divide-y divide-white/10">
              {ABOUT_PRINCIPLES.map((item) => (
                <div
                  key={item.number}
                  className="group -mx-4 px-4 py-5 transition-colors duration-200 hover:bg-[#1D4ED8]/18"
                >
                  <div className="flex items-center justify-between gap-5">
                    <div className="flex items-baseline gap-5 sm:gap-8">
                      <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                        {item.number}
                      </span>
                      <div>
                        <h3 className="font-display text-lg sm:text-[1.35rem] font-bold text-white transition-colors duration-200 group-hover:text-[#38BDF8]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#B8C7E0] leading-relaxed">
                          {item.body}
                        </p>
                      </div>
                    </div>

                    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-blue-100/80 transition-colors duration-200 group-hover:border-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white">
                      <ArrowUpRight
                        className="h-4 w-4 transition-opacity duration-150 group-hover:opacity-0"
                        aria-hidden="true"
                      />
                      <ArrowRight
                        className="absolute h-4 w-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Unboxed Plain Stats Row */}
            <div
              ref={statsRef}
              className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-blue-200/15 border-t border-b border-blue-200/15"
            >
              {ABOUT_STATS.map((stat, idx) => (
                <div key={stat.label} className="py-3 sm:py-3.5 sm:px-6 first:sm:pl-0">
                  <div className="flex items-baseline gap-0.5">
                    <span className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white tabular-nums">
                      {counts[idx]}
                    </span>
                    {stat.suffix && (
                      <span className="font-display text-2xl sm:text-3xl font-bold text-[#22D3EE]">
                        {stat.suffix}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs font-mono text-[#B8C7E0]">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#team"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:brightness-110 hover:scale-[1.02]"
              >
                <span>Meet me</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="#process"
                className="inline-flex items-center gap-2 rounded-full border border-blue-300/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <span>My process</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
