import { DIAGONAL_MARQUEE_ITEMS } from '../data/studioData';

export default function DiagonalMarquee() {
  const repeatedLine = `${DIAGONAL_MARQUEE_ITEMS.join(' ✦ ')} ✦ `;

  return (
    <section
      aria-label="Core Capabilities Marquee"
      className="relative overflow-hidden border-b border-blue-200/12 bg-[#06142B] py-6 sm:py-8 select-none"
    >
      <div className="relative flex flex-col items-center justify-center">
        {/* Strip 1: Solid Bright Blue-to-Cyan Gradient Strip tilted -3deg */}
        <div className="-mx-12 w-[116%] -rotate-3 bg-gradient-to-r from-[#1D4ED8] via-[#0EA5E9] to-[#22D3EE] py-3.5 sm:py-4 shadow-[0_12px_40px_rgba(6,182,212,0.28)] z-10">
          <div className="animate-marquee flex items-center gap-6 font-display text-lg sm:text-2xl font-extrabold tracking-wide uppercase text-[#040D1C]">
            <span>{repeatedLine}</span>
            <span>{repeatedLine}</span>
          </div>
        </div>

        {/* Strip 2: Dark Navy Strip tilted +3deg crossing in X */}
        <div className="-mx-12 -mt-6 w-[116%] rotate-3 border-y border-cyan-400/25 bg-[#040B18] py-3.5 sm:py-4 shadow-2xl">
          <div className="animate-marquee-reverse flex items-center gap-6 font-display text-lg sm:text-2xl font-extrabold tracking-wide uppercase text-[#E2E8F0]">
            <span>{repeatedLine}</span>
            <span>{repeatedLine}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
