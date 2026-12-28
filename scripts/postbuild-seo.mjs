import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const contentDir = path.join(rootDir, 'content');

function readJson(filename) {
  return JSON.parse(fs.readFileSync(path.join(contentDir, filename), 'utf8'));
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeXml(str = '') {
  return escapeHtml(str).replace(/'/g, '&apos;');
}

const seo = readJson('seo.json');
const images = readJson('images.json').slots;
const services = readJson('services.json').items;
const faq = readJson('faq.json').items;
const journal = readJson('journal.json').posts.filter((p) => p.status !== 'draft');
const pages = readJson('pages.json').pages.filter((p) => p.status !== 'draft');
let siteLinks = { verificationMetas: [], profileLinks: [] };
try { siteLinks = readJson('site-links.json'); } catch { /* optional bypass file */ }
const verificationMetasHtml = (siteLinks.verificationMetas || [])
  .filter((m) => m && m.name && m.content)
  .map((m) => `<meta name="${escapeHtml(m.name)}" content="${escapeHtml(m.content)}" />`)
  .join('\n    ');

const baseUrl = (seo.canonicalBaseUrl || 'https://emonhowlader.pages.dev').replace(/\/+$/, '');
const distIndexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(distIndexPath)) {
  console.error('postbuild-seo: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(distIndexPath, 'utf8');

function buildJsonLd(canonicalUrl, extraFaq = [], includeGlobalFaq = false) {
  const faqEntities = [
    ...extraFaq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
    ...(includeGlobalFaq
      ? faq.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        }))
      : []),
  ];

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: seo.ownerName,
        jobTitle: `${seo.role} — Garments Accessories Design & Automation`,
        email: `mailto:${seo.email}`,
        url: `${baseUrl}/`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Dhaka',
          addressRegion: 'Dhaka & Gazipur',
          addressCountry: 'BD',
        },
        description: 'Senior Graphic Designer with 19+ years in garments accessories design and automation: hang tags, woven, neck and care labels, barcode/QR/Data Matrix, Excel to InDesign data merge, and pre-press print production for apparel factories in Bangladesh and worldwide. Founder of Smart Automation by Emon; teaches Excel and automation in Bengali.',
        knowsAbout: [
          'Garments Accessories Design and Automation',
          'InDesign Automation Service',
          'Excel to InDesign Automation for Hang Tags and Labels',
          'Hang Tag and Care Label Artwork Design',
          'Woven Label, Neck Label and Size Label Design',
          'Apparel Trim Prepress Artwork',
          'Barcode, QR and Data Matrix Variable Data',
          'Custom Excel Macro Templates for Small Business',
          'Pre-press Print Production',
        ],
      },
      {
        '@type': 'ProfilePage',
        name: `${seo.ownerName} — ${seo.siteName}`,
        url: `${baseUrl}/`,
        mainEntity: { '@type': 'Person', name: seo.ownerName, url: `${baseUrl}/` },
      },
      {
        '@type': 'ProfessionalService',
        name: seo.siteName,
        url: baseUrl,
        email: seo.email,
        areaServed: ['Dhaka', 'Gazipur', 'Bangladesh', 'Global Apparel Buyers'],
        description: seo.metaDescription,
        founder: { '@type': 'Person', name: seo.ownerName },
      },
      ...(faqEntities.length
        ? [{ '@type': 'FAQPage', mainEntity: faqEntities }]
        : []),
    ],
  });
}

function renderHtmlPage({ routePath, title, description, ogImage, extraFaq = [], bodyHtml = '', includeGlobalFaq = false, staticOnly = false }) {
  const cleanPath = routePath === '/' ? '/' : `${routePath.replace(/\/+$/, '')}/`;
  const canonicalUrl = `${baseUrl}${cleanPath}`;
  const fullImage = ogImage.startsWith('http') ? ogImage : `${baseUrl}${ogImage}`;

  const seoHeadBlock = `
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <style data-prerender-flash-fix>html,body{background:#04101f}main[data-prerender]{position:fixed;inset:0;background:#04101f;color:transparent;opacity:0;pointer-events:none;overflow:hidden;z-index:1}</style>
    <meta name="keywords" content="${escapeHtml(seo.keywords)}" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(fullImage)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(fullImage)}" />
    ${verificationMetasHtml}
    <link rel="alternate" type="application/rss+xml" title="${escapeHtml(seo.ownerName)} — Journal RSS" href="/rss.xml" />
    <script type="application/ld+json" data-dynamic-seo="true">${buildJsonLd(canonicalUrl, extraFaq, includeGlobalFaq)}</script>
  `;

  // Strip initial placeholder SEO tags before replacing with route-specific head tags
  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<meta[^>]+name=["'](description|keywords|twitter:card|twitter:title|twitter:description|twitter:image)["'][^>]*>/gi, '')
    .replace(/<meta[^>]+property=["'](og:title|og:description|og:image|og:url|og:type)["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']alternate["'][^>]*>/gi, '')
    .replace('<head>', `<head>\n${seoHeadBlock}`);

  // Provide clean semantic HTML inside #root for crawlers before React mounts
  if (bodyHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  }
  // Voice Assistant widget on every prerendered page
  if (!html.includes('/voice-assistant.js')) {
    html = html.replace('</body>', '<script defer src="/voice-assistant.js"></script>\n  </body>');
  }
  if (staticOnly) {
    // Truly static page (HTML sitemap): the SPA has no /sitemap route, so
    // booting React would replace the link list with the homepage. Strip the
    // app bundle and the hidden-prerender style; show the links directly.
    html = html
      .replace(/<script type="module"[^>]*><\/script>/i, '')
      .replace(/<link rel="stylesheet"[^>]*>/gi, '')
      .replace(/<style data-prerender-flash-fix>[\s\S]*?<\/style>/i,
        '<style>body{margin:0;background:#04101f;color:#e8f4ff;font-family:system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:48px 24px}h1{font-size:28px}a{color:#22d3ee}li{margin:10px 0}</style>');
  }
  return html;
}

function writeRouteFile(routePath, html) {
  if (routePath === '/') {
    fs.writeFileSync(distIndexPath, html, 'utf8');
    return;
  }
  const relDir = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const outDir = path.join(distDir, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Professional internal linking: every sitemap route is crawlably linked from
// every prerendered page with descriptive anchor text (no orphan pages).
const anchorText = {
  'graphic-design': 'Graphic Designer for Garments Accessories',
  'garments-accessories-design': 'Hang Tag and Care Label Artwork Design',
  'excel-automation': 'Custom Excel Macro Templates for Small Business',
  'indesign-automation': 'InDesign Automation Service',
  'pre-press-print-production': 'Apparel Trim Prepress Artwork',
  'bangladesh-apparel-trim-prepress-guide': 'Garments Accessories Label Design Service in Bangladesh',
  'excel-to-indesign-automation-hang-tag-label': 'Excel to InDesign Automation for Hang Tags and Labels',
};
const navLinksHtml = `
  <nav aria-label="Services, guides and journal">
    <h2>Explore Emon Howlader — Garments Accessories Design and Automation</h2>
    <ul>
      <li><a href="/">Emon Howlader — Garments Accessories Design and Automation</a></li>
      ${services.map((s) => `<li><a href="/services/${escapeHtml(s.slug)}/">${escapeHtml(anchorText[s.slug] || s.title)}</a></li>`).join('\n')}
      ${pages.map((p) => `<li><a href="/${escapeHtml(p.slug)}/">${escapeHtml(anchorText[p.slug] || p.title)}</a></li>`).join('\n')}
      <li><a href="/excel/">Excel Automation Templates with Macros — Download Demos</a></li>
      <li><a href="/faq/">How to Generate Hang Tags from Excel — FAQ</a></li>
      <li><a href="/sitemap/">Sitemap — All Pages of Emon Howlader Portfolio</a></li>
      ${journal.map((p) => `<li><a href="/journal/${escapeHtml(p.slug)}/">${escapeHtml(p.title)}</a></li>`).join('\n')}
    </ul>
  </nav>
`;

const routes = [];

// 1. Homepage (dist/index.html)
const homeFallback = `
  <main data-prerender="seo-fallback">
    <h1>${escapeHtml(seo.ownerName)} — ${escapeHtml(seo.role)} with 19+ Years in Bangladesh</h1>
    <p>Emon Howlader is a Senior Graphic Designer with 19+ years of experience in garments accessories design and automation in Bangladesh. He designs hang tags, woven, neck and care labels, barcode and QR labels, and carton and polybag artwork, and builds Excel to InDesign automation that generates bulk print-ready labels from spreadsheet data. He works directly with apparel and accessories factories in Dhaka, Gazipur and worldwide, and teaches Excel and automation in Bengali as Smart Automation by Emon.</p>
    <p>${escapeHtml(seo.metaDescription)}</p>
    <section>
      <h2>Services for Garment &amp; Accessories Factories in Dhaka and Gazipur</h2>
      ${services
        .map(
          (s) =>
            `<article><h3><a href="/services/${escapeHtml(s.slug)}/">${escapeHtml(s.title)}</a></h3><p>${escapeHtml(s.summary)}</p></article>`
        )
        .join('\n')}
    </section>
    <section>
      <h2>Frequently Asked Questions</h2>
      ${faq.map((f) => `<article><h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p></article>`).join('\n')}
    </section>
    ${navLinksHtml}
  </main>
`;
writeRouteFile(
  '/',
  renderHtmlPage({
    routePath: '/',
    title: seo.defaultTitle,
    description: seo.metaDescription,
    ogImage: seo.ogImage,
    includeGlobalFaq: true,
    bodyHtml: homeFallback,
  })
);
routes.push({ path: '/', priority: '1.0', changefreq: 'weekly' });

// 2. Standalone /faq page
const faqFallback = `
  <main data-prerender="seo-fallback">
    <h1>Garments Accessories Design &amp; InDesign Automation FAQ</h1>
    <p>Answers on hang tags, woven labels, care labels, barcode &amp; QR labels, Excel to InDesign data merge, and pre-press printing in Bangladesh.</p>
    ${faq.map((f) => `<article><h2>${escapeHtml(f.question)}</h2><p>${escapeHtml(f.answer)}</p></article>`).join('\n')}
    ${navLinksHtml}
  </main>
`;
writeRouteFile(
  '/faq',
  renderHtmlPage({
    routePath: '/faq',
    title: `FAQ — Garments Accessories Design & InDesign Automation | ${seo.ownerName}`,
    description:
      'Frequently asked questions on hang tag, woven label, care label, barcode/QR variable data, Excel to InDesign data merge, and pre-press printing in Bangladesh.',
    ogImage: seo.ogImage,
    includeGlobalFaq: true,
    bodyHtml: faqFallback,
  })
);
routes.push({ path: '/faq', priority: '0.8', changefreq: 'monthly' });

// 3. Dedicated Service Landing Pages (/services/:slug)
for (const s of services) {
  const imgEntry = images[s.imageSlot] || { file: seo.ogImage, alt: s.title };
  const routePath = `/services/${s.slug}`;
  const serviceFallback = `
    <main data-prerender="seo-fallback">
      <h1>${escapeHtml(s.heroHeadline || s.title)}</h1>
      <p>${escapeHtml(s.summary)}</p>
      <p>${escapeHtml(s.workflowDetails)}</p>
      <ul>${(s.deliverables || []).map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
      ${(s.faq || []).map((f) => `<article><h2>${escapeHtml(f.q)}</h2><p>${escapeHtml(f.a)}</p></article>`).join('')}
      ${navLinksHtml}
    </main>
  `;
  writeRouteFile(
    routePath,
    renderHtmlPage({
      routePath,
      title: s.seoTitle || `${s.title} | ${seo.ownerName}`,
      description: s.seoDescription || s.summary,
      ogImage: imgEntry.file,
      extraFaq: s.faq || [],
      bodyHtml: serviceFallback,
    })
  );
  routes.push({ path: routePath, priority: '0.9', changefreq: 'monthly' });
}

// 4. Published Journal Articles (/journal/:slug)
for (const post of journal) {
  const imgEntry = post.image
    ? { file: post.image }
    : images[post.imageSlot] || { file: seo.ogImage };
  const routePath = `/journal/${post.slug}`;
  const postFallback = `
    <main data-prerender="seo-fallback">
      <h1>${escapeHtml(post.title)}</h1>
      <p>${escapeHtml(post.seoDescription || post.caption)}</p>
      <div>${String(post.body || '')
        .split(/\n\s*\n/)
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('')}</div>
      ${navLinksHtml}
    </main>
  `;
  writeRouteFile(
    routePath,
    renderHtmlPage({
      routePath,
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.caption,
      ogImage: imgEntry.file,
      extraFaq: post.faq || [],
      bodyHtml: postFallback,
    })
  );
  routes.push({ path: routePath, priority: '0.75', changefreq: 'monthly' });
}

// 5. Published Custom CMS Pages (/:slug)
for (const p of pages) {
  const imgEntry = p.heroImage
    ? { file: p.heroImage }
    : images[p.heroImageSlot] || { file: seo.ogImage };
  const routePath = `/${p.slug}`;
  const pageFallback = `
    <main data-prerender="seo-fallback">
      <h1>${escapeHtml(p.title)}</h1>
      <p>${escapeHtml(p.seoDescription || '')}</p>
      <div>${String(p.body || '')
        .split(/\n\s*\n/)
        .map((para) => `<p>${escapeHtml(para)}</p>`)
        .join('')}</div>
      ${navLinksHtml}
    </main>
  `;
  writeRouteFile(
    routePath,
    renderHtmlPage({
      routePath,
      title: p.seoTitle || p.title,
      description: p.seoDescription || seo.metaDescription,
      ogImage: imgEntry.file,
      extraFaq: p.faq || [],
      bodyHtml: pageFallback,
    })
  );
  routes.push({ path: routePath, priority: '0.8', changefreq: 'monthly' });
}

// Standalone static page: /excel (public/excel/index.html)
routes.push({ path: '/excel/', priority: '0.9', changefreq: 'weekly' });

// Generate dynamic dist/robots.txt & dist/sitemap.xml
const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/

# AI search crawlers (search visibility only)
User-agent: OAI-SearchBot
Allow: /
Disallow: /admin/
Disallow: /api/

User-agent: PerplexityBot
Allow: /
Disallow: /admin/
Disallow: /api/

User-agent: Claude-SearchBot
Allow: /
Disallow: /admin/
Disallow: /api/

User-agent: Bingbot
Allow: /
Disallow: /admin/
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
Sitemap: ${baseUrl}/rss.xml
`;
fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf8');

const today = new Date().toISOString().split('T')[0];
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path === '/' ? '/' : `${r.path.replace(/\/+$/, '')}/`}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf8');

// Voice Assistant on the standalone Excel page too
try {
  const excelPath = path.join(distDir, 'excel', 'index.html');
  let excelHtml = fs.readFileSync(excelPath, 'utf8');
  if (!excelHtml.includes('/voice-assistant.js')) {
    excelHtml = excelHtml.replace('</body>', '<script defer src="/voice-assistant.js"></script>\n</body>');
    fs.writeFileSync(excelPath, excelHtml, 'utf8');
  }
} catch { /* excel page absent in this build; widget still on main pages */ }

console.log(
  `postbuild-seo: Pre-rendered ${routes.length} routes, dist/sitemap.xml, and dist/robots.txt for ${baseUrl}`
);
// Alternative sitemap files for Google fetch (same URLs as sitemap.xml)
const sitemapUrls = routes.map((r) => `${baseUrl}${r.path === '/' ? '/' : `${r.path.replace(/\/+$/, '')}/`}`);
const pagesXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.map((url) => `  <url>
    <loc>${escapeXml(url)}</loc>
    <lastmod>${today}</lastmod>
  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(distDir, 'pages.xml'), pagesXml, 'utf8');
fs.writeFileSync(path.join(distDir, 'sitemap.txt'), `${sitemapUrls.join('\n')}\n`, 'utf8');

// HTML sitemap page (/sitemap/) — plain static links to every route
const sitemapPageBody = `
  <main data-prerender="seo-fallback">
    <h1>Sitemap — Emon Howlader, Garments Accessories Design and Automation</h1>
    <p>All pages of the portfolio of Emon Howlader, Senior Graphic Designer in Bangladesh: services, guides, journal articles and Excel automation templates.</p>
    ${navLinksHtml}
  </main>
`;
writeRouteFile('/sitemap', renderHtmlPage({
  routePath: '/sitemap',
  title: `Sitemap | ${seo.ownerName} — Garments Accessories Design and Automation`,
  description: 'Sitemap of Emon Howlader portfolio: InDesign automation, Excel automation, hang tag and care label design services, guides and journal articles.',
  ogImage: seo.ogImage,
  bodyHtml: sitemapPageBody,
  staticOnly: true,
}));

// RSS feed (/rss.xml) — journal posts first, then main pages
const rssItems = [
  ...journal.map((post) => ({
    title: post.title,
    link: `${baseUrl}/journal/${post.slug}/`,
    description: post.seoDescription || post.caption || '',
    pubDate: new Date().toUTCString(),
  })),
  ...services.map((sv) => ({
    title: sv.seoTitle || sv.title,
    link: `${baseUrl}/services/${sv.slug}/`,
    description: sv.seoDescription || sv.summary || '',
    pubDate: new Date().toUTCString(),
  })),
  ...pages.map((pg) => ({
    title: pg.seoTitle || pg.title,
    link: `${baseUrl}/${pg.slug}/`,
    description: pg.seoDescription || '',
    pubDate: new Date().toUTCString(),
  })),
  { title: 'Excel Automation Templates with Macros', link: `${baseUrl}/excel/`, description: 'Downloadable Excel macro template demos by Emon Howlader.', pubDate: new Date().toUTCString() },
];
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(seo.ownerName)} — ${escapeXml(seo.siteName)}</title>
    <link>${baseUrl}/</link>
    <atom:link href="${baseUrl}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(seo.metaDescription)}</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems.map((i) => `    <item>
      <title>${escapeXml(i.title)}</title>
      <link>${escapeXml(i.link)}</link>
      <guid isPermaLink="true">${escapeXml(i.link)}</guid>
      <description>${escapeXml(i.description)}</description>
      <pubDate>${i.pubDate}</pubDate>
    </item>`).join('\n')}
  </channel>
</rss>
`;
fs.writeFileSync(path.join(distDir, 'rss.xml'), rssXml, 'utf8');
console.log('postbuild-seo: /sitemap/ page and /rss.xml written');
