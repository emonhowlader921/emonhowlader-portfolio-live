import { useEffect } from 'react';
import { BRAND, FAQ_ITEMS, SEO_CONFIG } from '../data/studioData';

interface DynamicHeadSeoProps {
  title?: string;
  description?: string;
  image?: string;
  path?: string;
  extraFaq?: { q: string; a: string }[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function DynamicHeadSeo({
  title = SEO_CONFIG.defaultTitle,
  description = SEO_CONFIG.metaDescription,
  image = SEO_CONFIG.ogImage,
  path = '/',
  extraFaq = [],
}: DynamicHeadSeoProps) {
  useEffect(() => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : SEO_CONFIG.canonicalBaseUrl;
    const slashPath = cleanPath === '/' ? '/' : `${cleanPath.replace(/\/+$/, '')}/`;
    const canonicalUrl = `${origin}${slashPath}`;
    const resolvedImage = image.startsWith('http') ? image : `${origin}${image}`;

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'keywords', SEO_CONFIG.keywords);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', resolvedImage);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', resolvedImage);

    let canonicalEl = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    const faqEntities = [
      ...extraFaq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
      ...(slashPath === '/' || slashPath === '/faq/'
        ? FAQ_ITEMS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          }))
        : []),
    ];

    const graph = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Person',
          name: BRAND.name,
          jobTitle: `${BRAND.role} — ${BRAND.specialty}`,
          email: `mailto:${BRAND.email}`,
          url: `${origin}/`,
          address: {
            '@type': 'PostalAddress',
            addressLocality: 'Dhaka',
            addressRegion: 'Dhaka & Gazipur',
            addressCountry: 'BD',
          },
          knowsAbout: [
            'Garments Accessories Design',
            'Hang Tag Design',
            'Woven & Care Label Design',
            'Excel to InDesign Data Merge',
            'Barcode & QR Variable Data',
            'Pre-press Print Production',
          ],
        },
        {
          '@type': 'ProfessionalService',
          name: BRAND.brandName,
          url: origin,
          email: BRAND.email,
          areaServed: ['Dhaka', 'Gazipur', 'Bangladesh', 'Global Apparel Buyers'],
          description: SEO_CONFIG.metaDescription,
          founder: { '@type': 'Person', name: BRAND.name },
        },
        ...(faqEntities.length
          ? [{ '@type': 'FAQPage', mainEntity: faqEntities }]
          : []),
      ],
    };

    let ldEl = document.head.querySelector<HTMLScriptElement>('script[data-dynamic-seo="true"]');
    if (!ldEl) {
      ldEl = document.createElement('script');
      ldEl.type = 'application/ld+json';
      ldEl.setAttribute('data-dynamic-seo', 'true');
      document.head.appendChild(ldEl);
    }
    ldEl.textContent = JSON.stringify(graph);
  }, [title, description, image, path, extraFaq]);

  return null;
}
