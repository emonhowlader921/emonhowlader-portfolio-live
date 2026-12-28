import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUp, ArrowUpRight, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND, CUSTOM_PAGES, SERVICES, SOCIAL_LINKS } from '../data/studioData';

interface FooterProps {
  onNavigate: (pathOrHash: string) => void;
  onOpenContact: () => void;
}

// Fixed original launch moment (Asia/Dhaka). Never derive this from build or deploy time.
const LAUNCHED_AT = new Date('2026-12-12T21:03:00+06:00');
const LAUNCH_LABEL = `Launched ${new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', day: 'numeric', month: 'short', year: 'numeric' }).format(LAUNCHED_AT)}, ${new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit', hour12: true }).format(LAUNCHED_AT)} Dhaka`;

const SITEMAP = [
  { label: 'Home', href: '#top' },
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'FAQ', href: '/faq/' },
  { label: 'Journal', href: '#journal' },
];

export default function Footer({ onNavigate, onOpenContact }: FooterProps) {
  const [dhakaTime, setDhakaTime] = useState({ hm: '00:00', sec: '00', open: false });
  const [wordmarkOffset, setWordmarkOffset] = useState(0);
  const [wordmarkHover, setWordmarkHover] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Dhaka',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).formatToParts(now);

      const h = parts.find((p) => p.type === 'hour')?.value ?? '00';
      const m = parts.find((p) => p.type === 'minute')?.value ?? '00';
      const s = parts.find((p) => p.type === 'second')?.value ?? '00';
      const hourNum = Number(h);
      const isOpen = hourNum >= 10 && hourNum < 19;

      setDhakaTime({ hm: `${h}:${m}`, sec: s, open: isOpen });
    };

    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleWordmarkMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    setWordmarkOffset(nx * 24);
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#06142B] text-white overflow-hidden"
    >
      {/* Subtle Centered Radial Sapphire Ambient Glow Behind Wordmark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_72%,rgba(37,99,235,0.26)_0%,rgba(6,182,212,0.1)_44%,transparent_72%)]"
      />

      {/* Top CTA Block */}
      <div className="relative z-10 border-b border-white/12">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-6 sm:py-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#0A1F44] px-3.5 py-1 text-xs font-mono text-blue-100">
              <span
                className="relative flex h-2.5 w-2.5 items-center justify-center"
                aria-hidden="true"
              >
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>Available for new projects</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.1rem] font-extrabold leading-[1.04] tracking-tight text-white">
              Got an idea?{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">
                Let&apos;s talk.
              </span>
            </h2>

            <a
              href={`mailto:${BRAND.email}`}
              data-cursor="footer"
              className="block text-base sm:text-xl font-display font-bold text-white hover:text-[#38BDF8] transition-colors w-fit"
            >
              {BRAND.email}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={BRAND.whatsappShareUrl}
              target="_blank"
              rel="noreferrer"
              data-cursor="footer"
              className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#091D42] px-5 py-2.5 text-sm font-semibold text-[#7DD3FC] transition-colors hover:border-[#38BDF8] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Brief</span>
            </a>

            <button
              type="button"
              data-cursor="footer"
              onClick={onOpenContact}
              className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-6 pr-2 py-2 text-sm font-semibold text-white cursor-pointer w-fit shrink-0 shadow-[0_12px_32px_rgba(37,99,235,0.4)] transition-all duration-200 hover:brightness-115 hover:scale-[1.03] hover:shadow-[0_16px_40px_rgba(56,189,248,0.55)]"
            >
              <span>Start a project</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#06142B] transition-transform duration-200 group-hover:rotate-45">
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Four Columns: SITEMAP (+ Service Links), SOCIALS, STUDIO, LOCAL TIME */}
      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 py-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* SITEMAP */}
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] tracking-[0.2em] text-blue-200/60 uppercase">
              SITEMAP
            </p>
            <ul className="space-y-1.5">
              {SITEMAP.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    data-cursor="footer"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.href);
                    }}
                    className="group relative inline-flex items-center text-[15px] text-white transition-all duration-200 hover:pl-6 hover:text-[#38BDF8]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 h-[1.5px] w-0 bg-[#38BDF8] transition-all duration-200 group-hover:w-3.5"
                    />
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
              {CUSTOM_PAGES.filter((p) => p.showInMenu).map((page) => (
                <li key={page.slug}>
                  <a
                    href={`/${page.slug}/`}
                    data-cursor="footer"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/${page.slug}/`);
                    }}
                    className="group relative inline-flex items-center text-sm text-[#7DD3FC] transition-all duration-200 hover:pl-6 hover:text-white"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 h-[1.5px] w-0 bg-[#38BDF8] transition-all duration-200 group-hover:w-3.5"
                    />
                    <span className="truncate">{page.title}</span>
                  </a>
                </li>
              ))}
              <li><a href="/sitemap/" className="text-sm text-[#7DD3FC] hover:text-white transition-colors">Sitemap — All Pages</a></li>
              <li><a href="/rss.xml" className="text-sm text-[#7DD3FC] hover:text-white transition-colors">RSS Feed</a></li>
            </ul>
          </div>

          {/* SOCIALS + SERVICE LANDING LINKS */}
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] tracking-[0.2em] text-blue-200/60 uppercase">
              SOCIALS &amp; SERVICES
            </p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {SOCIAL_LINKS.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                    data-cursor="footer"
                    className="group relative inline-flex items-center gap-1 text-[14.5px] text-white transition-all duration-200 hover:pl-5 hover:text-[#38BDF8]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 h-[1.5px] w-0 bg-[#38BDF8] transition-all duration-200 group-hover:w-3"
                    />
                    <span>{s.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-mono text-blue-200/65">
              {SERVICES.map((srv) => (
                <a
                  key={srv.slug}
                  href={`/services/${srv.slug}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/services/${srv.slug}/`);
                  }}
                  className="hover:text-[#38BDF8] transition-colors"
                >
                  {srv.title}
                </a>
              ))}
            </div>
          </div>

          {/* STUDIO */}
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] tracking-[0.2em] text-blue-200/60 uppercase">
              STUDIO
            </p>
            <div className="space-y-1 text-sm text-blue-100/85">
              <p className="font-semibold text-white">{BRAND.brandName}</p>
              <p>{BRAND.city}</p>
              <p className="text-xs text-blue-200/75">{BRAND.serviceAreas}</p>
              <div>
                <a
                  href={`mailto:${BRAND.email}`}
                  data-cursor="footer"
                  className="group relative inline-flex items-center gap-1.5 pt-1 text-sm font-bold text-white underline decoration-white/60 underline-offset-4 transition-all duration-200 hover:pl-5 hover:text-[#38BDF8] hover:decoration-[#38BDF8]"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 h-[1.5px] w-0 bg-[#38BDF8] transition-all duration-200 group-hover:w-3"
                  />
                  <span>Get directions &amp; email</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* LOCAL TIME (Live Dhaka Clock ticking every second) */}
          <div className="space-y-2">
            <p className="font-mono text-[11px] tracking-[0.2em] text-blue-200/60 uppercase">
              LOCAL TIME
            </p>
            <div className="font-display text-3xl sm:text-[2.25rem] font-extrabold tracking-tight text-white tabular-nums">
              {dhakaTime.hm}
              <span className="text-[#38BDF8]">:{dhakaTime.sec}</span>
            </div>
            <p className="inline-flex items-center gap-2 font-mono text-xs text-blue-200/75">
              <span
                className={`h-2 w-2 rounded-full ${
                  dhakaTime.open ? 'bg-emerald-400' : 'bg-cyan-400'
                }`}
                aria-hidden="true"
              />
              <span>
                {dhakaTime.open
                  ? `Studio open · available now · ${LAUNCH_LABEL}`
                  : `Studio closed · replies by 10:00 · ${LAUNCH_LABEL}`}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Giant Centered Interactive Wordmark with Scroll Reveal */}
      <div
        onMouseMove={handleWordmarkMove}
        onMouseEnter={() => setWordmarkHover(true)}
        onMouseLeave={() => {
          setWordmarkHover(false);
          setWordmarkOffset(0);
        }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-8 py-3 sm:py-4 text-center select-none overflow-hidden"
      >
        <div
          style={{
            transform: `translate3d(${wordmarkOffset}px, 0, 0) scale(${
              wordmarkHover ? 1.02 : 1
            })`,
          }}
          className="transition-transform duration-200 ease-out"
        >
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-[clamp(1.6rem,7.2vw,5.25rem)] whitespace-nowrap font-extrabold leading-[1.04] tracking-[-0.03em] bg-gradient-to-b from-white via-[#7DD3FC] to-[#2563EB] bg-clip-text text-transparent uppercase"
          >
            EMON HOWLADER
          </motion.p>
        </div>
      </div>

      {/* Final Bar */}
      <div className="relative z-10 border-t border-white/12">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-3 px-5 sm:px-8 py-4 text-xs text-blue-200/70">
          <p>&copy; 2026 {BRAND.brandName}. Crafted in Dhaka for Bangladesh &amp; global buyers.</p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 font-mono">
            <a
              href="/faq/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="hover:text-white transition-colors"
            >
              FAQ
            </a>
            <a href="#top" onClick={(e) => { e.preventDefault(); onNavigate('#top'); }} className="hover:text-white transition-colors">
              Privacy
            </a>
            <a href="#top" onClick={(e) => { e.preventDefault(); onNavigate('#top'); }} className="hover:text-white transition-colors">
              Terms
            </a>
            <a href="/admin/" className="text-blue-200/60 hover:text-[#38BDF8] transition-colors">
              Admin
            </a>
            <span className="text-blue-200/35">|</span>
            <span className="text-[#38BDF8]">Authorized by Emon</span>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#top');
              }}
              aria-label="Back to top"
              className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#38BDF8]/75 text-white transition-all duration-200 hover:bg-[#2563EB] hover:border-[#2563EB] hover:-translate-y-1 hover:shadow-[0_0_18px_rgba(56,189,248,0.5)]"
            >
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
