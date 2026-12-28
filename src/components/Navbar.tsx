import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { motion } from 'motion/react';
import SAGearMark from './SAGearMark';
import { BRAND, CUSTOM_PAGES, SERVICES, SOCIAL_LINKS } from '../data/studioData';

interface NavbarProps {
  currentPath: string;
  onNavigate: (pathOrHash: string) => void;
  onOpenContact: () => void;
  onOpenNotFound: () => void;
}

type NavSection = 'home' | 'services' | 'process' | 'work' | 'excel' | 'pages' | 'journal' | 'contact';

const HOME_ANCHORS = [
  { label: 'Hero Overview', href: '#top' },
  { label: 'About & Story', href: '#about' },
  { label: 'Process Timeline', href: '#process' },
  { label: 'Selected Work', href: '#work' },
  { label: 'Common FAQ', href: '#faq' },
];

const SECTION_MAP: { id: string; nav: NavSection }[] = [
  { id: 'top', nav: 'home' },
  { id: 'about', nav: 'home' },
  { id: 'services', nav: 'services' },
  { id: 'process', nav: 'process' },
  { id: 'work', nav: 'work' },
  { id: 'clients', nav: 'pages' },
  { id: 'team', nav: 'pages' },
  { id: 'faq', nav: 'pages' },
  { id: 'journal', nav: 'journal' },
  { id: 'newsletter', nav: 'journal' },
  { id: 'contact', nav: 'contact' },
];

export default function Navbar({
  currentPath,
  onNavigate,
  onOpenContact,
  onOpenNotFound,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [hoveredNav, setHoveredNav] = useState<NavSection | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'home' | 'services' | 'pages' | null>(null);

  useEffect(() => {
    const computeScrollSpy = () => {
      const y = window.scrollY;
      setScrolled(y > 32);

      // Close open dropdown automatically on scroll so it never covers hero/headline
      setOpenDropdown(null);

      if (currentPath.startsWith('/services')) {
        setActiveNav('services');
        return;
      }
      if (currentPath.startsWith('/journal')) {
        setActiveNav('journal');
        return;
      }
      if (currentPath !== '/' && currentPath !== '') {
        setActiveNav('pages');
        return;
      }

      const probe = y + window.innerHeight * 0.34;
      let current: NavSection = 'home';

      for (const entry of SECTION_MAP) {
        const el = document.getElementById(entry.id);
        if (!el) continue;
        if (el.offsetTop <= probe) {
          current = entry.nav;
        }
      }

      setActiveNav(current);
    };

    computeScrollSpy();
    window.addEventListener('scroll', computeScrollSpy, { passive: true });
    window.addEventListener('resize', computeScrollSpy, { passive: true });
    return () => {
      window.removeEventListener('scroll', computeScrollSpy);
      window.removeEventListener('resize', computeScrollSpy);
    };
  }, [currentPath]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const highlightedNav = hoveredNav ?? activeNav;

  const renderNavPillContent = (section: NavSection, label: string, hasChevron = false) => {
    const isHighlighted = highlightedNav === section;
    return (
      <>
        {isHighlighted && (
          <motion.span
            layoutId="nav-sliding-pill"
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="absolute inset-0 rounded-full border border-[#38BDF8]/75 bg-gradient-to-r from-[#1D4ED8]/90 to-[#0EA5E9]/85 shadow-[0_0_18px_rgba(56,189,248,0.34)]"
          />
        )}
        <span
          className={`relative z-10 inline-flex items-center gap-1 transition-colors duration-150 ${
            isHighlighted ? 'text-white font-semibold' : 'text-blue-100/85 hover:text-white'
          }`}
        >
          <span>{label}</span>
          {hasChevron && <ChevronDown className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />}
        </span>
      </>
    );
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
    if (target === '/excel/') return; e.preventDefault();
    setOpenDropdown(null);
    setMenuOpen(false);
    onNavigate(target);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-[#06142B] border-b border-blue-200/15 shadow-[0_14px_40px_rgba(2,8,24,0.85)] py-3'
            : 'bg-transparent py-4'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          {/* Far Left: SA Monogram WITH "Emon" Beside It */}
          <a
            href="#top"
            onClick={(e) => handleLinkClick(e, '#top')}
            aria-label="Smart Automation by Emon Home"
            className="group flex items-center gap-2.5 shrink-0 rounded-xl transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
          >
            <SAGearMark className="h-10 w-10 shrink-0" />
            <span className="font-display text-lg font-extrabold tracking-tight text-white transition-colors group-hover:text-[#7DD3FC]">
              {BRAND.shortLogoLabel}
            </span>
          </a>

          {/* Center: Floating Pill Navbar with Spring Sliding Highlight Following Hover & Active Scroll-Spy */}
          <nav
            aria-label="Primary Navigation"
            onMouseLeave={() => {
              setHoveredNav(null);
              setOpenDropdown(null);
            }}
            className={`hidden lg:flex items-center gap-0.5 rounded-full border px-2 py-1.5 text-[13px] font-medium transition-all duration-200 ${
              scrolled
                ? 'border-[#38BDF8]/30 bg-[#081A3A]'
                : 'border-white/15 bg-[#071836]/85 backdrop-blur-xl shadow-[0_10px_30px_rgba(2,8,24,0.35)]'
            }`}
          >
            {/* Home Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                setHoveredNav('home');
                setOpenDropdown('home');
              }}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <a
                href="#top"
                onClick={(e) => handleLinkClick(e, '#top')}
                onFocus={() => setOpenDropdown('home')}
                className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
              >
                {renderNavPillContent('home', 'Home', true)}
              </a>
              {openDropdown === 'home' && (
                <div className="absolute left-0 top-full pt-2 w-[23rem] z-50">
                  <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-blue-300/20 bg-[#081A3A]/98 backdrop-blur-xl p-2.5 shadow-2xl">
                    <div className="space-y-1 border-r border-blue-200/12 pr-2">
                      <p className="px-2.5 py-1 font-mono text-[10px] tracking-widest text-[#38BDF8] uppercase">
                        Sections
                      </p>
                      {HOME_ANCHORS.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          onClick={(e) => handleLinkClick(e, item.href)}
                          className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-medium text-blue-100/90 transition-colors hover:bg-[#2563EB] hover:text-white"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]" aria-hidden="true" />
                          <span>{item.label}</span>
                        </a>
                      ))}
                    </div>
                    <div className="space-y-1">
                      <p className="px-2.5 py-1 font-mono text-[10px] tracking-widest text-blue-200/60 uppercase">
                        Service Pages
                      </p>
                      {SERVICES.map((srv) => (
                        <a
                          key={srv.slug}
                          href={`/services/${srv.slug}/`}
                          onClick={(e) => handleLinkClick(e, `/services/${srv.slug}/`)}
                          className="block rounded-xl px-2.5 py-1.5 text-xs font-medium text-blue-100/80 transition-colors hover:bg-[#2563EB] hover:text-white truncate"
                        >
                          {srv.title}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => {
                setHoveredNav('services');
                setOpenDropdown('services');
              }}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <a
                href="#services"
                onClick={(e) => handleLinkClick(e, '#services')}
                onFocus={() => setOpenDropdown('services')}
                className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
              >
                {renderNavPillContent('services', 'Services', true)}
              </a>
              {openDropdown === 'services' && (
                <div className="absolute left-0 top-full pt-2 w-64 z-50">
                  <div className="rounded-2xl border border-blue-300/20 bg-[#081A3A]/98 backdrop-blur-xl p-2 shadow-2xl">
                    {SERVICES.map((srv) => (
                      <a
                        key={srv.slug}
                        href={`/services/${srv.slug}/`}
                        onClick={(e) => handleLinkClick(e, `/services/${srv.slug}/`)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-blue-100/90 transition-colors hover:bg-[#2563EB] hover:text-white"
                      >
                        <span className="font-mono text-[11px] text-[#38BDF8]">{srv.number}</span>
                        <span>{srv.title}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Process Link */}
            <a
              href="#process"
              onMouseEnter={() => {
                setHoveredNav('process');
                setOpenDropdown(null);
              }}
              onClick={(e) => handleLinkClick(e, '#process')}
              className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
            >
              {renderNavPillContent('process', 'Process')}
            </a>

            {/* Portfolio Link */}
            <a
              href="#work"
              onMouseEnter={() => {
                setHoveredNav('work');
                setOpenDropdown(null);
              }}
              onClick={(e) => handleLinkClick(e, '#work')}
              className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
            >
              {renderNavPillContent('work', 'Portfolio')}
            </a>

            {/* Excel Automation Link (static page: plain anchor, real page load) */} <a href="/excel/" onMouseEnter={() => { setHoveredNav('excel'); setOpenDropdown(null); }} className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap">{renderNavPillContent('excel', 'Excel Automation')}</a> {/* Pages Dropdown (FAQ + Clients + Disciplines + Custom CMS Pages + 404) */}
            <div
              className="relative"
              onMouseEnter={() => {
                setHoveredNav('pages');
                setOpenDropdown('pages');
              }}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                onFocus={() => setOpenDropdown('pages')}
                className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap cursor-pointer"
              >
                {renderNavPillContent('pages', 'Pages', true)}
              </button>
              {openDropdown === 'pages' && (
                <div className="absolute right-0 top-full pt-2 w-56 z-50">
                  <div className="rounded-2xl border border-blue-300/20 bg-[#081A3A]/98 backdrop-blur-xl p-2 shadow-2xl">
                    <a
                      href="/faq"
                      onClick={(e) => handleLinkClick(e, '/faq')}
                      className="block rounded-xl px-3.5 py-2 text-xs font-medium text-blue-100/90 transition-colors hover:bg-[#2563EB] hover:text-white"
                    >
                      FAQ &amp; Pre-Press Answers
                    </a>
                    <a
                      href="#clients"
                      onClick={(e) => handleLinkClick(e, '#clients')}
                      className="block rounded-xl px-3.5 py-2 text-xs font-medium text-blue-100/90 transition-colors hover:bg-[#2563EB] hover:text-white"
                    >
                      Clients &amp; Sectors
                    </a>
                    <a
                      href="#team"
                      onClick={(e) => handleLinkClick(e, '#team')}
                      className="block rounded-xl px-3.5 py-2 text-xs font-medium text-blue-100/90 transition-colors hover:bg-[#2563EB] hover:text-white"
                    >
                      About Me &amp; Crafts
                    </a>
                    {CUSTOM_PAGES.filter((p) => p.showInMenu).map((page) => (
                      <a
                        key={page.slug}
                        href={`/${page.slug}`}
                        onClick={(e) => handleLinkClick(e, `/${page.slug}`)}
                        className="block rounded-xl px-3.5 py-2 text-xs font-medium text-[#7DD3FC] transition-colors hover:bg-[#2563EB] hover:text-white truncate"
                      >
                        {page.title}
                      </a>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(null);
                        onOpenNotFound();
                      }}
                      className="w-full text-left rounded-xl px-3.5 py-2 text-xs font-medium text-blue-100/80 transition-colors hover:bg-[#2563EB] hover:text-white cursor-pointer"
                    >
                      404 Page
                    </button>
                  </div>
                </div>
              )}
            </div>

            <a
              href="#journal"
              onMouseEnter={() => {
                setHoveredNav('journal');
                setOpenDropdown(null);
              }}
              onClick={(e) => handleLinkClick(e, '#journal')}
              className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
            >
              {renderNavPillContent('journal', 'Journal')}
            </a>
            <a
              href="#contact"
              onMouseEnter={() => {
                setHoveredNav('contact');
                setOpenDropdown(null);
              }}
              onClick={(e) => handleLinkClick(e, '#contact')}
              className="relative inline-flex items-center rounded-full px-3.5 py-1.5 whitespace-nowrap"
            >
              {renderNavPillContent('contact', 'Contact')}
            </a>
          </nav>

          {/* Far Right: Social Circles + Gradient Pill MENU Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#081A3A] text-blue-100/90 transition-all duration-150 hover:border-[#38BDF8] hover:bg-[#2563EB] hover:text-white hover:scale-105"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://dribbble.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Dribbble"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#081A3A] text-blue-100/90 transition-all duration-150 hover:border-[#38BDF8] hover:bg-[#2563EB] hover:text-white hover:scale-105"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M8.5 3.8c3.4 4.4 5.8 9.2 7 16.4" />
                  <path d="M3.2 10.8c5.6 0 11.2-.8 17.5-3.2" />
                  <path d="M5.5 18.2c3.5-3.9 8.2-6 15.3-5.2" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/in/emon-howlader-047b52155"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#081A3A] text-blue-100/90 transition-all duration-150 hover:border-[#38BDF8] hover:bg-[#2563EB] hover:text-white hover:scale-105"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.25 16.25 8.25C14.37 8.25 13.5 9.29 13.03 10.04V8.5H9.66C9.71 9.48 9.66 19.5 9.66 19.5H13.03V13.36C13.03 13.02 13.06 12.69 13.16 12.45C13.43 11.78 14.04 11.09 15.08 11.09C16.43 11.09 17.07 12.12 17.07 13.62V19.5H20.44V13.02Z" />
                </svg>
              </a>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open full-screen menu"
              className="group relative inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-4 pr-2 py-1.5 text-[13px] font-display font-semibold text-white shadow-[0_8px_28px_rgba(37,99,235,0.48)] transition-all duration-200 hover:brightness-115 hover:scale-[1.04] hover:shadow-[0_12px_34px_rgba(56,189,248,0.6)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-full border border-[#38BDF8]/85 opacity-0 scale-90 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-100"
              />
              <span>Menu</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#06142B]/35 transition-colors group-hover:bg-white group-hover:text-[#06142B]">
                <span className="flex flex-col gap-[3px]" aria-hidden="true">
                  <span className="block h-[1.5px] w-3 rounded-full bg-current" />
                  <span className="block h-[1.5px] w-3 rounded-full bg-current" />
                </span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Overlay Menu with bold white -> italic cyan hover transition */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Site Navigation Menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#06142B] px-6 py-6 sm:px-12 sm:py-8 text-white overflow-y-auto"
        >
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between border-b border-blue-200/15 pb-5">
            <div className="flex items-center gap-2.5">
              <SAGearMark className="h-9 w-9" />
              <span className="font-display text-base font-bold tracking-tight">
                {BRAND.shortLogoLabel} · {BRAND.brandName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-full border border-blue-300/25 bg-[#0D2042] px-4 py-2 text-xs font-mono font-semibold text-white transition-colors hover:border-[#38BDF8] hover:bg-[#2563EB] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>CLOSE</span>
            </button>
          </div>

          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end my-auto py-6">
            <nav className="lg:col-span-7 flex flex-col gap-2">
              {[
                { label: 'Home', href: '#top' },
                { label: 'About & Story', href: '#about' },
                { label: 'Services', href: '#services' },
                { label: 'Process', href: '#process' },
                { label: 'Portfolio', href: '#work' }, { label: 'Excel Automation', href: '/excel/' },
                { label: 'FAQ', href: '/faq' },
                { label: 'About Me & Crafts', href: '#team' },
                { label: 'Journal', href: '#journal' },
                ...CUSTOM_PAGES.filter((p) => p.showInMenu).map((p) => ({
                  label: p.title,
                  href: `/${p.slug}`,
                })),
              ].map((item, idx) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className="group flex items-baseline gap-4 py-0.5 text-3xl sm:text-5xl font-display font-bold tracking-tight text-white transition-all duration-200 hover:pl-3"
                >
                  <span className="font-mono text-xs text-[#22D3EE] tabular-nums">
                    {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                  </span>
                  <span className="transition-all duration-200 group-hover:font-serif group-hover:italic group-hover:font-normal group-hover:text-[#38BDF8]">
                    {item.label}
                  </span>
                  <ArrowUpRight
                    className="h-6 w-6 opacity-0 -translate-x-2 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </nav>

            <div className="lg:col-span-5 space-y-6 border-t border-blue-200/15 pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <div>
                <p className="font-mono text-xs tracking-widest text-[#38BDF8]">
                  {BRAND.tagline}
                </p>
                <p className="mt-2 text-lg font-display font-bold text-white">
                  {BRAND.brandName}
                </p>
                <p className="mt-1 text-sm text-blue-200/75">
                  {BRAND.role} · {BRAND.specialty}
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-mono text-xs text-blue-200/70">Direct Email</p>
                <a
                  href={`mailto:${BRAND.email}`}
                  className="block text-base sm:text-lg font-medium text-white hover:text-[#38BDF8] transition-colors"
                >
                  {BRAND.email}
                </a>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenContact();
                    }}
                    className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-5 pr-2 py-2 text-sm font-semibold text-white transition-all hover:brightness-110 hover:scale-[1.02] cursor-pointer"
                  >
                    <span>Start a project</span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#06142B]">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                  <a
                    href={BRAND.whatsappShareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#0B224B] px-4 py-2 text-xs font-mono font-semibold text-[#7DD3FC] hover:border-[#38BDF8] hover:text-white transition-colors"
                  >
                    <span>WhatsApp Chat</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-blue-200/75">
                {SOCIAL_LINKS.map((s) => (
                  <a
                    key={s.name}
                    href={s.href}
                    target={s.href.startsWith('http') ? '_blank' : undefined}
                    rel={s.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="hover:text-[#38BDF8] transition-colors"
                  >
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-7xl items-center justify-between border-t border-blue-200/15 pt-5 text-xs text-blue-200/60">
            <span>{BRAND.bookingBadge}</span>
            <span>{BRAND.city}</span>
          </div>
        </div>
      )}
    </>
  );
}
