/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import CustomCursor from './components/CustomCursor';
import DynamicHeadSeo from './components/DynamicHeadSeo';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import DiagonalMarquee from './components/DiagonalMarquee';
import ServicesSection from './components/ServicesSection';
import ProcessSection from './components/ProcessSection';
import PortfolioSection from './components/PortfolioSection';
import ClientsSection from './components/ClientsSection';
import TeamSection from './components/TeamSection';
import FaqSection from './components/FaqSection';
import JournalSection from './components/JournalSection';
import Footer from './components/Footer';
import ServiceLandingPage from './components/ServiceLandingPage';
import ArticleOrPageView from './components/ArticleOrPageView';
import ContactModal from './components/ContactModal';
import NotFoundModal from './components/NotFoundModal';
import {
  CUSTOM_PAGES,
  JOURNAL_ARTICLES,
  SEO_CONFIG,
  SERVICES,
  UPLOADED_ASSETS,
} from './data/studioData';

function normalizePath(p: string) {
  const cleaned = p.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [notFoundOpen, setNotFoundOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );

  // Sync popstate on browser back/forward
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleNavigate = useCallback((target: string) => {
    if (target.startsWith('#')) {
      const id = target.slice(1);
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', `/${target}`);
        setCurrentPath('/');
        window.setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const next = normalizePath(target);
    if (next !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', next);
      setCurrentPath(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Dynamically generate subtle circular portrait favicon from Emon's portrait
  useEffect(() => {
    let active = true;
    const img = new Image();
    img.src = UPLOADED_ASSETS.portrait;
    img.onload = () => {
      if (!active) return;
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(size / 2, size / 2 + 2, 22, 26, 0, 0, Math.PI * 2);
        ctx.clip();

        ctx.globalAlpha = 0.85;
        const sx = img.width * 0.22;
        const sy = img.height * 0.08;
        const sw = img.width * 0.62;
        const sh = img.height * 0.62;
        ctx.drawImage(img, sx, sy, sw, sh, 4, 2, size - 8, size - 4);
        ctx.restore();

        ctx.globalCompositeOperation = 'destination-in';
        const grad = ctx.createRadialGradient(
          size / 2,
          size / 2 + 1,
          12,
          size / 2,
          size / 2 + 1,
          29
        );
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(0.75, 'rgba(0,0,0,0.88)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/png');
        const link =
          document.querySelector<HTMLLinkElement>('link[rel="icon"]') ||
          document.createElement('link');
        link.rel = 'icon';
        link.type = 'image/png';
        link.href = dataUrl;
        if (!link.parentNode) document.head.appendChild(link);
      } catch {
        // Static /favicon.png remains active as fallback
      }
    };
    return () => {
      active = false;
    };
  }, []);

  // Route matching: Service Landing Pages, FAQ Page, Journal Article Pages, Custom CMS Pages, or Home
  const matchedService = currentPath.startsWith('/services/')
    ? SERVICES.find((s) => s.slug === currentPath.replace('/services/', ''))
    : undefined;
  const matchedJournal = currentPath.startsWith('/journal/')
    ? JOURNAL_ARTICLES.find((a) => a.slug === currentPath.replace('/journal/', ''))
    : undefined;
  const isFaqPage = currentPath === '/faq';
  const matchedCustomPage =
    currentPath !== '/' && !matchedService && !matchedJournal && !isFaqPage
      ? CUSTOM_PAGES.find((p) => p.slug === currentPath.slice(1))
      : undefined;

  let seoTitle = SEO_CONFIG.defaultTitle;
  let seoDescription = SEO_CONFIG.metaDescription;
  let seoImage = SEO_CONFIG.ogImage;
  let extraFaq: { q: string; a: string }[] = [];

  if (matchedService) {
    seoTitle = matchedService.seoTitle;
    seoDescription = matchedService.seoDescription;
    seoImage = matchedService.previewImage;
    extraFaq = matchedService.faq;
  } else if (matchedJournal) {
    seoTitle = matchedJournal.seoTitle || matchedJournal.title;
    seoDescription = matchedJournal.seoDescription || matchedJournal.caption;
    seoImage = matchedJournal.image;
    extraFaq = matchedJournal.faq;
  } else if (isFaqPage) {
    seoTitle = `FAQ — Garments Accessories Design & InDesign Automation | ${SEO_CONFIG.ownerName}`;
    seoDescription =
      'Frequently asked questions on hang tag, woven label, care label, barcode/QR variable data, Excel to InDesign data merge, and pre-press printing in Bangladesh.';
  } else if (matchedCustomPage) {
    seoTitle = matchedCustomPage.seoTitle || matchedCustomPage.title;
    seoDescription = matchedCustomPage.seoDescription || SEO_CONFIG.metaDescription;
    seoImage = matchedCustomPage.heroImage;
    extraFaq = matchedCustomPage.faq;
  }

  return (
    <div className="min-h-screen bg-[#06142B] text-[#F4F7FC] overflow-x-clip">
      <DynamicHeadSeo
        title={seoTitle}
        description={seoDescription}
        image={seoImage}
        path={currentPath}
        extraFaq={extraFaq}
      />
      <CustomCursor />
      <Navbar
        currentPath={currentPath}
        onNavigate={handleNavigate}
        onOpenContact={() => setContactOpen(true)}
        onOpenNotFound={() => setNotFoundOpen(true)}
      />

      <main>
        {matchedService ? (
          <ServiceLandingPage
            service={matchedService}
            onNavigate={handleNavigate}
            onOpenContact={() => setContactOpen(true)}
          />
        ) : matchedJournal ? (
          <ArticleOrPageView
            mode="journal"
            data={matchedJournal}
            onNavigate={handleNavigate}
            onOpenContact={() => setContactOpen(true)}
          />
        ) : matchedCustomPage ? (
          <ArticleOrPageView
            mode="page"
            data={matchedCustomPage}
            onNavigate={handleNavigate}
            onOpenContact={() => setContactOpen(true)}
          />
        ) : isFaqPage ? (
          <div className="pt-20">
            <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-8">
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">
                Garments Accessories &amp; Automation FAQ
              </h1>
            </div>
            <FaqSection showViewAllLink={false} onNavigate={handleNavigate} />
          </div>
        ) : (
          <>
            <HeroSection onOpenContact={() => setContactOpen(true)} />
            <AboutSection />
            <DiagonalMarquee />
            <ServicesSection
              onOpenContact={() => setContactOpen(true)}
              onNavigate={handleNavigate}
            />
            <ProcessSection onOpenContact={() => setContactOpen(true)} />
            <PortfolioSection onNavigate={handleNavigate} />
            <ClientsSection onOpenContact={() => setContactOpen(true)} />
            <TeamSection onNavigate={handleNavigate} />
            <FaqSection onNavigate={handleNavigate} />
            <JournalSection onNavigate={handleNavigate} />
          </>
        )}
      </main>

      <Footer onNavigate={handleNavigate} onOpenContact={() => setContactOpen(true)} />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
      <NotFoundModal open={notFoundOpen} onClose={() => setNotFoundOpen(false)} />
    </div>
  );
}
