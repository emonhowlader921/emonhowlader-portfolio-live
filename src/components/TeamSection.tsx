import { useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Plus, RotateCcw } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { PROFILE_FLIP_CARDS } from '../data/studioData';

interface TeamSectionProps {
  onNavigate: (pathOrHash: string) => void;
}

export default function TeamSection({ onNavigate }: TeamSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const cardY = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [-4, 0]);

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      ref={sectionRef}
      id="team"
      className="border-b border-blue-200/12 bg-[#071633] py-14 sm:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-10 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(06) ABOUT ME &amp; DISCIPLINES</span>
          <span className="text-blue-200/70">1 PERSON · 6 INTERACTIVE CARDS</span>
        </div>

        {/* Heading & Intro */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
          <div className="space-y-3">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#F4F7FC] [text-wrap:balance]">
              The person behind the{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">pixels.</span>
            </h2>
            <p className="max-w-xl text-sm sm:text-base leading-[1.65] text-[#B8C7E0]">
              One senior designer and automation specialist—click or tap any of these 6 cards to
              flip and inspect my background and core production crafts.
            </p>
          </div>

          <p className="inline-flex items-center gap-2 font-mono text-xs tracking-widest text-[#22D3EE] uppercase">
            <span>CLICK ANY CARD TO FLIP</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </p>
        </div>

        {/* 6 Discipline & Profile Flip Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-2">
          {PROFILE_FLIP_CARDS.map((card, idx) => {
            const isFlipped = !!flippedIds[card.id];

            return (
              <motion.div
                key={card.id}
                style={{
                  y: cardY,
                  rotate: idx % 2 === 0 ? cardRotate : 0,
                  transformOrigin: 'bottom center',
                }}
                data-cursor="flip"
                onClick={() => toggleFlip(card.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFlip(card.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`${card.title} — click to flip`}
                className="group perspective-1200 w-full h-[430px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] rounded-3xl"
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-all duration-500 ease-out group-hover:-translate-y-2 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Front */}
                  <div className="backface-hidden absolute inset-0 rounded-3xl border border-blue-300/20 bg-gradient-to-b from-[#0C244E] to-[#06142B] p-5 flex flex-col justify-between shadow-[0_24px_60px_rgba(2,8,24,0.75)]">
                    <div className="relative flex-1 overflow-hidden rounded-2xl border border-cyan-400/20 bg-[#081A3A]">
                      <img
                        src={card.image}
                        alt={card.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className={`h-full w-full object-cover ${
                          card.isPortrait ? 'object-top' : 'object-center'
                        } transition-transform duration-300 group-hover:scale-[1.03]`}
                      />
                      <span className="absolute bottom-3 left-3 rounded-full border border-blue-200/25 bg-[#06142B]/85 px-2.5 py-1 font-mono text-[10px] tracking-wider text-blue-100 backdrop-blur-sm">
                        {card.badge}
                      </span>
                    </div>

                    <div className="mt-4 flex items-end justify-between gap-4">
                      <div>
                        <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs font-mono text-[#93C5FD]">
                          {card.subtitle}
                        </p>
                      </div>

                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-blue-300/25 bg-[#0E2652] text-white transition-colors duration-200 group-hover:border-[#2563EB] group-hover:bg-[#2563EB]">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>

                  {/* Card Back */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-3xl border border-cyan-400/35 bg-[#091D42] p-6 flex flex-col justify-between shadow-[0_24px_60px_rgba(2,8,24,0.85)]">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-blue-200/15 pb-3">
                        <span className="font-mono text-xs text-[#22D3EE] uppercase">
                          {card.title}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-200/75">
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          <span>Flip back</span>
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#E2E8F0]">{card.bio}</p>

                      <div className="rounded-2xl border border-cyan-400/25 bg-[#06142B] p-4">
                        <p className="font-mono text-[10px] tracking-widest text-[#22D3EE] uppercase">
                          {card.insightTitle}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#B8C7E0]">
                          {card.insight}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex flex-wrap items-center gap-4 border-t border-blue-200/15 pt-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {card.socials.map((soc) => (
                        <a
                          key={soc.label}
                          href={soc.href}
                          onClick={(e) => {
                            if (soc.href.startsWith('/') || soc.href.startsWith('#')) {
                              e.preventDefault();
                              onNavigate(soc.href);
                            }
                          }}
                          className="inline-flex items-center gap-1 font-mono text-xs text-white hover:text-[#38BDF8]"
                        >
                          <span>{soc.label}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
