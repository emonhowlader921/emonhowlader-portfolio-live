import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { CLIENT_TILES } from '../data/studioData';

interface ClientsSectionProps {
  onOpenContact: () => void;
}

export default function ClientsSection({ onOpenContact }: ClientsSectionProps) {
  return (
    <section id="clients" className="border-b border-blue-200/12 bg-[#06142B] py-14 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-7xl px-5 sm:px-8"
      >
        {/* Top Labels */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-10 font-mono text-xs tracking-widest uppercase">
          <span className="text-[#38BDF8]">(05) SECTORS &amp; CAPABILITIES</span>
          <span className="text-blue-200/70">WORK WITH ME</span>
        </div>

        {/* Header & Single True Stat */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end mb-12">
          <div className="lg:col-span-8">
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-[3.4rem] font-semibold leading-[1.06] tracking-tight text-white [text-wrap:balance]">
              Built for factories who{' '}
              <span className="italic text-[#38BDF8]">refuse</span> press mistakes.
            </h2>
          </div>

          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-blue-200/15 pt-5 lg:pt-0 lg:pl-8">
            <p className="font-display text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
              18<span className="text-[#22D3EE]">+</span>
            </p>
            <p className="mt-1 text-xs font-mono text-[#B8C7E0]">Years Experience · Dhaka &amp; Gazipur</p>
          </div>
        </div>

        {/* 8-Tile Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-blue-300/18">
          {CLIENT_TILES.map((tile, idx) => {
            if (tile.isCta) {
              return (
                <button
                  key={`cta-${idx}`}
                  type="button"
                  onClick={onOpenContact}
                  className="group relative h-40 sm:h-44 border-r border-b border-blue-300/18 bg-gradient-to-br from-[#0EA5E9] to-[#22D3EE] p-5 sm:p-6 flex flex-col justify-between text-left transition-all duration-200 hover:brightness-105 cursor-pointer"
                >
                  <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#06142B] uppercase">
                    NEW FACTORY BRIEF
                  </span>
                  <div className="flex items-end justify-between gap-2">
                    <span className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-[#06142B]">
                      {tile.name}
                    </span>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-[#06142B] transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            }

            return (
              <div
                key={tile.code}
                className="group relative h-40 sm:h-44 border-r border-b border-blue-300/18 bg-[#081A3A] p-5 sm:p-6 flex flex-col justify-between transition-colors duration-200 hover:bg-[#0E2858]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-[#06142B] font-mono text-xs font-bold text-[#38BDF8] transition-colors group-hover:bg-[#2563EB] group-hover:text-white group-hover:border-[#2563EB]">
                    {tile.code}
                  </span>
                  <span className="font-mono text-[10px] text-blue-200/45 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>

                <div>
                  <p className="font-display text-sm sm:text-base font-bold tracking-wider text-white transition-colors group-hover:text-[#7DD3FC] uppercase">
                    {tile.name}
                  </p>
                  <p className="mt-1 font-mono text-[10px] sm:text-[11px] text-blue-200/70">
                    {tile.sector}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
