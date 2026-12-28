import { useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, MoveHorizontal } from 'lucide-react';
import { motion } from 'motion/react';
import { MORE_PROJECTS, SELECTED_WORK, type SelectedWorkCard } from '../data/studioData';

interface PortfolioSectionProps {
  onNavigate: (pathOrHash: string) => void;
}

function splitProjectTitle(title: string): [string, string] {
  const words = title.trim().split(/\s+/);
  if (words.length <= 1) return [title, ''];
  if (words.length === 2) return [words[0], words[1]];
  if (words.length === 3) return [`${words[0]} ${words[1]}`, words[2]];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function StackedWorkCard({
  card,
  stackIndex,
  onNavigate,
}: {
  card: SelectedWorkCard;
  stackIndex: number;
  onNavigate: (pathOrHash: string) => void;
}) {
  const [idxNum, idxTotal] = card.index.split('/');
  const [lineOne, lineTwo] = splitProjectTitle(card.title);

  return (
    <article
      data-cursor="view"
      onClick={() => onNavigate(`/services/${card.serviceSlug}/`)}
      style={{ top: `${84 + stackIndex * 20}px` }}
      className="group lg:sticky relative min-h-[410px] sm:min-h-[490px] lg:min-h-[545px] overflow-hidden rounded-[32px] border border-white/14 bg-[#06142B] p-6 sm:p-10 lg:p-12 flex flex-col justify-between shadow-[0_28px_80px_rgba(2,8,23,0.82)] transition-colors duration-300 hover:border-[#38BDF8]/55 cursor-pointer"
    >
      {/* Full-Bleed Photographic Image with Hover Zoom */}
      <img
        src={card.image}
        alt={card.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
      />

      {/* Directional Atmospheric Gradient Overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#082459]/92 via-[#071C45]/62 to-[#06142B]/42 transition-opacity duration-300 group-hover:opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051128]/94 via-[#06142B]/28 to-[#06142B]/35"
      />

      {/* Top Bar: Index Counter + Progress Invert Bar + Tag Pills & Solid Year Pill */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#06142B]/75 px-3.5 py-1.5 font-mono text-xs tracking-wider tabular-nums transition-colors duration-300 group-hover:bg-white group-hover:text-[#06142B]">
          <span className="font-bold">{idxNum}</span>
          <span className="opacity-65">/ {idxTotal ?? '04'}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {card.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/18 bg-[#06142B]/78 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-blue-50 transition-colors duration-300 group-hover:border-[#38BDF8]/55 group-hover:bg-[#0D2754]"
            >
              {tag}
            </span>
          ))}
          <span className="rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-1.5 text-xs font-mono font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.4)] transition-all duration-300 group-hover:bg-white group-hover:from-white group-hover:to-white group-hover:text-[#06142B]">
            {card.year}
          </span>
        </div>
      </div>

      {/* Bottom Row: Client Label + Two-Line Headline Left (inverts accent on hover), Spec Chips Right */}
      <div className="relative z-10 mt-auto pt-20 sm:pt-28 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="inline-flex items-center gap-3 font-mono text-[11px] tracking-[0.2em] text-[#7DD3FC] uppercase">
            <span className="h-[1px] w-6 bg-[#38BDF8] transition-all duration-300 group-hover:w-10" aria-hidden="true" />
            <span>{card.clientLabel}</span>
          </p>
          <h3 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.0] tracking-tight text-white">
            <span className="block transition-colors duration-300 group-hover:text-[#BAE6FD]">
              {lineOne}
            </span>
            {lineTwo && (
              <span className="block font-serif italic font-normal text-[#7DD3FC] transition-colors duration-300 group-hover:text-white">
                {lineTwo}
              </span>
            )}
          </h3>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-3">
          {card.stats.map((st) => (
            <div
              key={st.label}
              className="min-w-[144px] sm:min-w-[164px] rounded-2xl border border-white/15 bg-[#06142B]/84 backdrop-blur-md px-5 py-4 transition-colors duration-300 group-hover:bg-white group-hover:border-white"
            >
              <p className="font-display text-xl sm:text-2xl font-extrabold leading-none text-white tabular-nums transition-colors duration-300 group-hover:text-[#06142B]">
                {st.value}
              </p>
              <p className="mt-1.5 text-xs text-blue-100/80 transition-colors duration-300 group-hover:text-[#0E2F6B]">
                {st.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

export default function PortfolioSection({ onNavigate }: PortfolioSectionProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ down: false, startX: 0, scrollLeft: 0 });
  const [dragging, setDragging] = useState(false);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el) return;
    dragRef.current = {
      down: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
    setDragging(true);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = railRef.current;
    if (!el || !dragRef.current.down) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    el.scrollLeft = dragRef.current.scrollLeft - (x - dragRef.current.startX) * 1.4;
  };

  const stopDrag = () => {
    dragRef.current.down = false;
    setDragging(false);
  };

  return (
    <section id="work" className="border-b border-blue-200/12 bg-[#071633] py-14 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-7xl px-5 sm:px-8"
      >
        {/* Top Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-10 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(04) SELECTED WORK</span>
          <span className="text-blue-200/75">2019 — 2026 · 04 FEATURED + 08 ARCHIVE</span>
        </div>

        {/* Heading (kept strictly "Work that moves people.") */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between mb-12">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#F4F7FC] [text-wrap:balance]">
              Work that{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">moves</span>{' '}
              people.
            </h2>
            <p className="font-mono text-xs tracking-widest text-blue-200/70 uppercase">
              04 CASE STUDIES · 08 PRODUCTION ARCHIVES · 2019 — 2026
            </p>
          </div>
          <p className="max-w-md text-sm sm:text-base leading-[1.65] text-[#B8C7E0]">
            Real garments accessories systems built for press tolerances, clean CSV automation, and
            fast turnaround in Bangladesh factories.
          </p>
        </div>

        {/* Four Stacked Full-Width Project Cards */}
        <div className="space-y-6 pb-6">
          {SELECTED_WORK.map((card, idx) => (
            <StackedWorkCard
              key={card.index}
              card={card}
              stackIndex={idx}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        {/* +8 MORE PROJECTS Horizontal Drag-to-Explore Gallery */}
        <div className="mt-12 border-t border-blue-200/15 pt-10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold tracking-widest text-[#22D3EE] uppercase">
                +8 MORE PROJECTS
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-300/20 bg-[#0A1F44] px-3 py-1 text-[11px] font-mono text-blue-100/80">
                <MoveHorizontal className="h-3 w-3 text-[#38BDF8]" aria-hidden="true" />
                <span>Drag or Swipe</span>
              </span>
            </div>

            <a
              href="/services/garments-accessories-design"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/services/garments-accessories-design');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[#38BDF8] transition-colors"
            >
              <span>Explore service specs</span>
              <ArrowRight className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            </a>
          </div>

          <div
            ref={railRef}
            data-cursor="drag"
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={stopDrag}
            onMouseLeave={stopDrag}
            className={`no-scrollbar flex gap-4 overflow-x-auto touch-pan-x pb-2 select-none ${
              dragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {MORE_PROJECTS.map((tile) => (
              <div
                key={tile.title}
                className="group w-60 sm:w-64 shrink-0 rounded-2xl border border-blue-300/18 bg-[#081A3A] overflow-hidden transition-all duration-200 hover:border-[#38BDF8]/50"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <img
                    src={tile.image}
                    alt={tile.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                  />
                </div>
                <div className="p-3.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] tracking-wider text-[#22D3EE] uppercase">
                      {tile.category}
                    </p>
                    <p className="mt-1 font-display text-sm font-bold text-white leading-snug">
                      {tile.title}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#38BDF8]/60 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
