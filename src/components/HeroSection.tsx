import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Layers, Play } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BRAND,
  HERO_MARQUEE_TEXT,
  HERO_TRUST_BRANDS,
  UPLOADED_ASSETS,
} from '../data/studioData';

interface HeroSectionProps {
  onOpenContact: () => void;
}

interface CloudPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  vx: number;
  vy: number;
  phase: number;
  color: [number, number, number];
  alpha: number;
}

export default function HeroSection({ onOpenContact }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const skyCanvasRef = useRef<HTMLCanvasElement>(null);
  const parallaxRef = useRef({ targetX: 0, targetY: 0, curX: 0, curY: 0 });
  const [h1MouseRatio, setH1MouseRatio] = useState<number | null>(null);

  // Live animated drifting blue/cyan smoke clouds balanced cleanly across narrow & wide screens
  useEffect(() => {
    const canvas = skyCanvasRef.current;
    const container = heroRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = (canvas.width = container.clientWidth || window.innerWidth);
    let h = (canvas.height = container.clientHeight || 820);
    const widthScale = Math.min(1, Math.max(0.45, w / 1280));
    const isNarrow = w < 768;

    const cloudPalette: [number, number, number][] = [
      [37, 99, 235],
      [14, 165, 233],
      [6, 182, 212],
      [56, 189, 248],
      [29, 78, 216],
      [34, 211, 238],
    ];

    const clouds: CloudPuff[] = Array.from({ length: isNarrow ? 16 : 26 }, (_, i) => ({
      x: (((i * 173) % 120) - 10) * (w / 100),
      y: (((i * 67) % 90) + 5) * (h / 100),
      rx: (240 + (i % 4) * 90) * widthScale,
      ry: (145 + (i % 3) * 65) * widthScale,
      vx: (i % 2 === 0 ? 1 : -1) * (0.85 + (i % 4) * 0.24),
      vy: Math.sin(i) * 0.14,
      phase: i * 0.85,
      color: cloudPalette[i % cloudPalette.length],
      alpha: (isNarrow ? 0.2 : 0.34) + (i % 4) * (isNarrow ? 0.03 : 0.045),
    }));

    const motes = Array.from({ length: isNarrow ? 36 : 64 }, (_, i) => ({
      x: ((i * 89) % 100) * (w / 100),
      y: ((i * 53) % 100) * (h / 100),
      vx: ((i % 5) - 2) * 0.2 + 0.1,
      vy: -0.25 - (i % 4) * 0.08,
      r: 1.1 + (i % 3) * 0.6,
      a: 0.28 + (i % 4) * 0.1,
    }));

    const syncSize = () => {
      if (!canvas || !container) return;
      w = canvas.width = container.clientWidth || window.innerWidth;
      h = canvas.height = container.clientHeight || 820;
    };

    const ro = new ResizeObserver(syncSize);
    ro.observe(container);
    window.addEventListener('resize', syncSize);

    let rafId = 0;
    let t = 0;

    const tick = () => {
      t += 0.018;
      ctx.clearRect(0, 0, w, h);

      const p = parallaxRef.current;
      p.curX += (p.targetX - p.curX) * 0.06;
      p.curY += (p.targetY - p.curY) * 0.06;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      for (const c of clouds) {
        if (!prefersReduced) {
          c.x += c.vx;
          c.y += Math.sin(t + c.phase) * 0.32 + c.vy;
          if (c.x - c.rx > w + 120) c.x = -c.rx - 90;
          if (c.x + c.rx < -120) c.x = w + c.rx + 90;
          if (c.y - c.ry > h + 90) c.y = -c.ry;
          if (c.y + c.ry < -90) c.y = h + c.ry;
        }

        ctx.save();
        ctx.translate(c.x + p.curX, c.y + p.curY);
        ctx.scale(1, c.ry / c.rx);
        const grad = ctx.createRadialGradient(0, 0, c.rx * 0.08, 0, 0, c.rx);
        grad.addColorStop(0, `rgba(${c.color[0]}, ${c.color[1]}, ${c.color[2]}, ${c.alpha})`);
        grad.addColorStop(
          0.48,
          `rgba(${c.color[0]}, ${c.color[1]}, ${c.color[2]}, ${c.alpha * 0.52})`
        );
        grad.addColorStop(1, `rgba(${c.color[0]}, ${c.color[1]}, ${c.color[2]}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, c.rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const m of motes) {
        if (!prefersReduced) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -10) m.y = h + 10;
          if (m.x < -10) m.x = w + 10;
          if (m.x > w + 10) m.x = -10;
        }
        ctx.beginPath();
        ctx.arc(m.x + p.curX * 0.5, m.y + p.curY * 0.5, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(125, 211, 252, ${m.a})`;
        ctx.fill();
      }

      ctx.restore();

      if (!prefersReduced) rafId = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    parallaxRef.current.targetX = nx * 24;
    parallaxRef.current.targetY = ny * 18;
  };

  // Compute left-to-right mouse shade per word across the display headline
  const wordShadeColor = (wordPos: number, baseColor: string, highlightColor: string) => {
    if (h1MouseRatio === null) return baseColor;
    const dist = Math.abs(h1MouseRatio - wordPos);
    return dist < 0.28 ? highlightColor : dist < 0.52 ? '#BAE6FD' : baseColor;
  };

  const revealTransition = (idx: number) => ({
    duration: 0.62,
    delay: 0.08 + idx * 0.085,
    ease: [0.16, 1, 0.3, 1] as const,
  });

  return (
    <section
      ref={heroRef}
      id="top"
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b border-blue-200/15 bg-gradient-to-b from-[#061530] via-[#071A3C] to-[#06142B] pt-20 sm:pt-24"
    >
      {/* Continuous CSS Atmospheric Navy & Cyan Cloud Mist Layers (controlled opacity on narrow screens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-35 sm:opacity-60 lg:opacity-85"
      >
        <div className="animate-smoke-a absolute -top-24 -left-24 h-[34rem] w-[42rem] lg:h-[42rem] lg:w-[54rem] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.48)_0%,rgba(14,165,233,0.22)_48%,transparent_72%)] blur-3xl" />
        <div className="animate-smoke-b absolute top-4 right-[-10rem] h-[34rem] w-[40rem] lg:h-[44rem] lg:w-[52rem] rounded-full bg-[radial-gradient(circle,rgba(6,182,212,0.4)_0%,rgba(29,78,216,0.24)_50%,transparent_74%)] blur-3xl" />
        <div className="animate-smoke-c absolute bottom-0 left-1/4 h-[26rem] w-[36rem] lg:h-[32rem] lg:w-[46rem] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,transparent_70%)] blur-3xl" />
      </div>

      {/* Live Animated Volumetric Blue/Cyan Smoke & Cloud Canvas */}
      <canvas
        ref={skyCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Dark Navy Headline Contrast Scrim so typography stays crisp on every screen width */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#06142B]/80 via-[#06142B]/40 to-transparent lg:from-[#06142B]/55 lg:via-[#06142B]/15 lg:to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 pt-2 pb-6 lg:pt-4 lg:pb-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Column (5 / 12): Senior Graphic Designer (18+ years) first */}
          <div className="lg:col-span-5 space-y-5 relative z-20">
            {/* Booking Q4 2026 — two slots left Pill Badge with Pulsing Green Dot */}
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-white/18 bg-[#0B2046]/90 backdrop-blur-md px-4 py-1.5 text-xs font-sans text-blue-50 shadow-[0_6px_22px_rgba(6,20,43,0.45)]"
            >
              <span
                className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center"
                aria-hidden="true"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>{BRAND.bookingBadge}</span>
            </motion.div>

            <div className="space-y-4">
              {/* Word-by-Word Reveal Animation on Load + Mouse Left/Right Shade Sweep */}
              <h1
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setH1MouseRatio(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
                }}
                onMouseLeave={() => setH1MouseRatio(null)}
                className="font-display text-[2.45rem] sm:text-[3.75rem] xl:text-[4.65rem] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#F4F7FC] drop-shadow-[0_2px_18px_rgba(6,20,43,0.7)]"
              >
                <span className="block">
                  <motion.span
                    initial={{ opacity: 0, y: 26, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(0)}
                    className="inline-block transition-colors duration-150 mr-3"
                    style={{ color: wordShadeColor(0.12, '#F4F7FC', '#67E8F9') }}
                  >
                    Senior
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 26, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(1)}
                    className="inline-block transition-colors duration-150"
                    style={{ color: wordShadeColor(0.32, '#F4F7FC', '#67E8F9') }}
                  >
                    Graphic
                  </motion.span>
                </span>

                <span className="block">
                  <motion.span
                    initial={{ opacity: 0, y: 26, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(2)}
                    className="inline-block transition-colors duration-150 mr-3"
                    style={{ color: wordShadeColor(0.48, '#F4F7FC', '#67E8F9') }}
                  >
                    Designer
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 26, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(3)}
                    className="inline-block font-serif italic font-normal transition-colors duration-150"
                    style={{ color: wordShadeColor(0.65, '#7DD3FC', '#E0F2FE') }}
                  >
                    with
                  </motion.span>
                </span>

                <span className="relative inline-block pb-3.5">
                  <motion.span
                    initial={{ opacity: 0, y: 28, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(4)}
                    className="inline-block font-serif italic font-normal transition-colors duration-150 mr-3"
                    style={{ color: wordShadeColor(0.76, '#38BDF8', '#A5F3FC') }}
                  >
                    18+
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 28, clipPath: 'inset(0 0 100% 0)' }}
                    animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                    transition={revealTransition(5)}
                    className="inline-block font-serif italic font-normal transition-colors duration-150"
                    style={{ color: wordShadeColor(0.92, '#38BDF8', '#A5F3FC') }}
                  >
                    Years.
                  </motion.span>
                  {/* Hand-drawn tapered curved underline swoosh */}
                  <motion.svg
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    viewBox="0 0 290 24"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none origin-left absolute bottom-0 left-0 w-full h-4 sm:h-4.5"
                  >
                    <path
                      d="M4 13.5C78 4.2 198 2.8 284 9.5"
                      stroke="#38BDF8"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M22 19.5C96 12.2 204 11 274 16"
                      stroke="#22D3EE"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      strokeOpacity="0.88"
                    />
                  </motion.svg>
                </span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.45 }}
                className="max-w-[31rem] text-base sm:text-[16.5px] leading-[1.64] text-[#D3E0F4]"
              >
                Senior Graphic Designer with <strong className="font-semibold text-white">18+ years</strong> of experience in{' '}
                <strong className="font-semibold text-white">{BRAND.specialty}</strong> for Dhaka &amp; Gazipur
                garment and accessories factories—delivering hang tags, woven &amp; care labels, size &amp; main labels,
                barcode/QR labels, carton stickers, polybags, Excel to InDesign data merge, pre-press, and Bengali Excel training.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.52 }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              {/* Primary Start a project Button */}
              <button
                type="button"
                onClick={onOpenContact}
                className="group inline-flex items-center gap-3.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-6 pr-2 py-2 text-sm font-semibold text-white shadow-[0_10px_32px_rgba(37,99,235,0.45)] transition-all duration-200 hover:brightness-115 hover:scale-[1.03] hover:shadow-[0_14px_40px_rgba(56,189,248,0.58)] cursor-pointer whitespace-nowrap"
              >
                <span>Start a project</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#06142B] transition-transform duration-200 group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              {/* Secondary Dark Navy Glass Pill Button */}
              <a
                href="#work"
                className="inline-flex items-center gap-3 rounded-full border border-white/20 bg-[#0A1F44]/85 backdrop-blur-md pl-2 pr-5 py-2 text-sm font-semibold text-white transition-all duration-200 hover:border-[#38BDF8] hover:bg-[#102A5C] hover:text-[#7DD3FC] whitespace-nowrap"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#132F63] text-[#38BDF8]">
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
                <span>Explore my work</span>
              </a>

              {/* WhatsApp Brief CTA */}
              <a
                href={BRAND.whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/35 bg-[#081A3A]/90 px-4 py-2.5 text-xs font-mono font-semibold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:text-white whitespace-nowrap"
              >
                <span>WhatsApp Brief</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </motion.div>
          </div>

          {/* Right Column (7 / 12): Arched Frame + Crisp Portrait + Left-Edge Rotating Badge High on Arch + Side Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative z-10 flex flex-col sm:flex-row items-center lg:items-end justify-end gap-6 sm:gap-4 xl:gap-6 sm:pl-12 xl:pl-14"
          >
            {/* Arch Frame Container */}
            <div className="relative w-[258px] sm:w-[270px] xl:w-[340px] shrink-0 mx-auto sm:mx-0">
              {/* Thin Concentric Outer Halo Arch */}
              <div
                aria-hidden="true"
                className="pointer-events-none hidden sm:block absolute -inset-4 rounded-t-[999px] rounded-b-[34px] border border-cyan-300/25"
              />

              {/* Proper Arch Shape Frame: Sharp Portrait Underneath + Subtle Perimeter Blue/Cyan Shade Above/Over Rim */}
              <div className="relative z-10 h-[340px] sm:h-[410px] xl:h-[475px] w-full overflow-hidden rounded-t-[999px] rounded-b-[26px] border border-cyan-300/32 bg-[#071B3E] shadow-[0_32px_90px_rgba(2,10,28,0.88)]">
                {/* Portrait Below (z-10) */}
                <img
                  src={UPLOADED_ASSETS.portrait}
                  alt={UPLOADED_ASSETS.portraitAlt}
                  className="relative z-10 h-full w-full object-cover object-top"
                />

                {/* Subtle Blue/Cyan Edge Glow along top/rim ONLY (never washes out face/hair at narrow widths) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 rounded-t-[999px] bg-[radial-gradient(ellipse_at_84%_10%,rgba(56,189,248,0.28)_0%,rgba(37,99,235,0.14)_28%,transparent_52%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 sm:h-24 rounded-t-[999px] bg-gradient-to-b from-[#38BDF8]/18 via-[#2563EB]/8 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-[#06142B]/92 via-[#06142B]/40 to-transparent"
                />

                <div className="absolute bottom-4 left-5 right-5 z-30 flex items-center justify-between text-[11px] font-mono text-blue-100">
                  <span className="font-semibold text-white">{BRAND.name}</span>
                  <span className="text-[#38BDF8]">{BRAND.role}</span>
                </div>
              </div>

              {/* Rotating Circular Badge Clearly Visible HIGH UP on LEFT EDGE Half Outside Arch Rim (never covering face/shoulder) */}
              <div className="flex absolute top-20 -left-5 sm:top-24 sm:-left-11 xl:top-28 xl:-left-12 z-30 h-20 w-20 sm:h-24 sm:w-24 xl:h-26 xl:w-26 items-center justify-center rounded-full border border-white/24 bg-[#06142B]/95 backdrop-blur-md shadow-[0_12px_36px_rgba(2,10,28,0.88)]">
                <svg
                  viewBox="0 0 120 120"
                  className="animate-spin-slow h-16 w-16 sm:h-20 sm:w-20 xl:h-22 xl:w-22 origin-center"
                  aria-hidden="true"
                >
                  <defs>
                    <path
                      id="heroBadgePath"
                      d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
                    />
                  </defs>
                  <text
                    fill="#E2E8F0"
                    fontSize="8.8"
                    fontFamily="JetBrains Mono, monospace"
                    letterSpacing="2.2"
                  >
                    <textPath href="#heroBadgePath">
                      SMART AUTOMATION BY EMON •
                    </textPath>
                  </text>
                </svg>
                <a
                  href="#work"
                  aria-label="Explore portfolio work"
                  className="absolute flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white shadow-lg transition-transform duration-150 hover:scale-110"
                >
                  <ArrowUpRight
                    className="animate-spin-arrow h-3.5 w-3.5 sm:h-4 sm:w-4"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>

            {/* Separate Side Column (Zero overlap over portrait arch) */}
            <div className="w-full max-w-[330px] sm:w-[228px] xl:w-[258px] shrink-0 flex flex-col gap-3.5">
              {/* Tall Dark-Navy Glass Stat Card */}
              <div className="relative overflow-hidden rounded-[24px] border border-white/15 bg-gradient-to-b from-[#0E2F6B]/92 via-[#081D45]/95 to-[#06142B]/98 backdrop-blur-xl p-5 min-h-[192px] flex flex-col justify-between shadow-[0_24px_64px_rgba(2,8,24,0.85)]">
                <div className="relative z-10 grid grid-cols-3 gap-2">
                  <span className="h-[2px] rounded-full bg-white/30" />
                  <span className="h-[2px] rounded-full bg-[#38BDF8]/75" />
                  <span className="h-[2px] rounded-full bg-white/30" />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-6 right-0 h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.46)_0%,rgba(37,99,235,0.28)_52%,transparent_75%)] blur-xl"
                />

                <div className="relative z-10 mt-auto pt-4">
                  <p className="font-display text-[3.1rem] xl:text-[3.4rem] font-extrabold tracking-tight text-white tabular-nums leading-none">
                    18<span className="text-[#38BDF8]">+</span>
                  </p>
                  <p className="mt-2 text-xs sm:text-[13px] text-blue-100/85 leading-snug">
                    Years Experience · Garments Accessories &amp; Automation
                  </p>
                </div>
              </div>

              {/* TRUSTED BY BRANDS IN Card with 8 Specialty Marks + Visible 4.9/5 Rating Row */}
              <div className="rounded-[24px] border border-white/15 bg-[#071633]/95 backdrop-blur-xl p-4 sm:p-5 shadow-2xl space-y-3.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tracking-wider text-blue-100/85 uppercase">
                  <span>TRUSTED BY BRANDS IN</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                </div>

                {/* 8 Clean Logo Marks Grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  {HERO_TRUST_BRANDS.map((b) => (
                    <div
                      key={b.code}
                      title={b.name}
                      className="flex flex-col items-center justify-center rounded-xl border border-blue-200/12 bg-[#0B2046] px-1.5 py-2 text-center"
                    >
                      <span className="font-mono text-[10px] font-bold text-[#38BDF8]">
                        {b.code}
                      </span>
                      <span className="mt-0.5 text-[8.5px] leading-tight text-blue-100/75 truncate max-w-full">
                        {b.name.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Visible 4.9/5 Client Rating Row */}
                <div className="flex items-center justify-between border-t border-white/12 pt-3 text-xs font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#38BDF8] tracking-tight" aria-hidden="true">
                      ★★★★★
                    </span>
                    <span className="font-bold text-white tabular-nums">{BRAND.ratingScore}</span>
                  </div>
                  <span className="text-[11px] text-blue-100/80">Client Rating</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Non-Clipping CORE WORKFLOW STACK Strip */}
        <div className="mt-6 border-t border-blue-200/12 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
          <span className="tracking-[0.18em] text-[#38BDF8] uppercase">{BRAND.tagline}</span>
          <div className="inline-flex flex-wrap items-center gap-2 text-blue-100/85">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE]">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CORE WORKFLOW STACK:</span>
            </span>
            <span>
              InDesign · Illustrator · Photoshop · Excel CSV · Barcode/QR · Thermal Pre-press
            </span>
          </div>
        </div>
      </div>

      {/* Giant Outlined Sliding-Text Marquee */}
      <div className="relative z-0 border-t border-blue-200/12 bg-[#051228] py-3 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8">
          {[0, 1].map((dup) => (
            <span
              key={dup}
              className="text-stroke-cyan font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight uppercase whitespace-nowrap"
            >
              {HERO_MARQUEE_TEXT}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
