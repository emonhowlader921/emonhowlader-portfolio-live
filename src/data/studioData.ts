import seoConfig from '../../content/seo.json';
import servicesContent from '../../content/services.json';
import faqContent from '../../content/faq.json';
import journalContent from '../../content/journal.json';
import pagesContent from '../../content/pages.json';
import { SITE_IMAGES, getImageSlot } from '../config/siteImages';

export const UPLOADED_ASSETS = {
  portrait: SITE_IMAGES.heroPortrait.file,
  portraitAlt: SITE_IMAGES.heroPortrait.alt,
  aboutPolyhedron: SITE_IMAGES.aboutPolyhedron.file,
  aboutPolyhedronAlt: SITE_IMAGES.aboutPolyhedron.alt,
  hangTagThumb: SITE_IMAGES.aboutInlineHangTag.file,
  excelThumb: SITE_IMAGES.aboutInlineExcel.file,
};

export const SEO_CONFIG = seoConfig;

export const BRAND = {
  monogram: 'SA',
  shortLogoLabel: 'Emon',
  name: seoConfig.ownerName,
  brandName: seoConfig.siteName,
  role: seoConfig.role,
  specialty: 'Garments Accessories Design & Automation',
  tagline: 'LEARN SMART. WORK FAST. AUTOMATION MODE.',
  experienceYears: 19,
  email: seoConfig.email,
  bookingBadge: 'Available for new projects — Dhaka / Worldwide',
  city: seoConfig.city,
  serviceAreas: seoConfig.serviceAreas,
  whatsappShareUrl: seoConfig.whatsappShareUrl,
};

export const HERO_MARQUEE_TEXT =
  'SENIOR GRAPHIC DESIGNER ✦ 19+ YEARS EXPERIENCE ✦ GARMENTS ACCESSORIES ✦ EXCEL TO INDESIGN ✦ BARCODE & DATA MATRIX ✦ BENGALI EXCEL TRAINING ✦ ';

export const HERO_TRUST_BRANDS = [
  { code: 'HT', name: 'Hang Tags' },
  { code: 'CL', name: 'Care Labels' },
  { code: 'GS1', name: 'GS1 Barcode' },
  { code: 'QR', name: 'Data Matrix' },
  { code: 'ID', name: 'InDesign Merge' },
  { code: 'XL', name: 'Excel CSV' },
  { code: 'TH', name: 'Thermal 300 DPI' },
  { code: 'PDF', name: 'PDF/X Pre-Press' },
];

export const DIAGONAL_MARQUEE_ITEMS = [
  'Garments Accessories Design',
  'Hang Tag & Woven Label',
  'Care & Size Label',
  'Excel to InDesign Data Merge',
  'Pre-press & Barcode Automation',
];

export const ABOUT_TICKER_ITEMS = [
  'Excel to InDesign Data Merge',
  'Garments Accessories Systems',
  'Bengali Excel Lessons',
];

export const ABOUT_PRINCIPLES = [
  {
    number: '01',
    title: 'Production Precision',
    body: 'Every hang tag, woven label, care label, size label, main label, and carton sticker leaves my desk calibrated for Bangladesh factory presses.',
  },
  {
    number: '02',
    title: 'Zero-Error Data Automation',
    body: 'I convert raw factory PO spreadsheets into verified CSV streams for Excel to InDesign data merge and bulk label layout without manual retyping.',
  },
  {
    number: '03',
    title: 'Bengali Excel Education',
    body: 'I teach practical Bengali Excel formulas and variable data workflow logic so designers in Dhaka and Gazipur work faster every day.',
  },
];

export const ABOUT_STATS = [
  { value: 19, suffix: '+', label: 'Years Experience' },
  { value: 5, suffix: '', label: 'Core Disciplines' },
];

export interface ServiceFaqItem {
  q: string;
  a: string;
}

export interface ServiceItem {
  number: string;
  slug: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  heroHeadline: string;
  tags: string[];
  timeline: string;
  summary: string;
  deliverables: string[];
  workflowDetails: string;
  previewImage: string;
  previewAlt: string;
  faq: ServiceFaqItem[];
}

export const SERVICES: ServiceItem[] = servicesContent.items.map((item) => {
  const img = getImageSlot(item.imageSlot);
  return {
    number: item.number,
    slug: item.slug,
    title: item.title,
    seoTitle: item.seoTitle,
    seoDescription: item.seoDescription,
    heroHeadline: item.heroHeadline,
    tags: item.tags,
    timeline: item.timeline,
    summary: item.summary,
    deliverables: item.deliverables,
    workflowDetails: item.workflowDetails,
    previewImage: img.file,
    previewAlt: img.alt,
    faq: item.faq ?? [],
  };
});

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
  duration: string;
  tags: string;
}

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Receive & Check',
    description:
      'I audit your buyer trim manual, label dimensions, substrate stock, and raw Excel PO files from garment and accessories factories.',
    duration: '1–2 Days',
    tags: 'Brief Audit · Spec Check',
  },
  {
    number: '02',
    title: 'Data Prepare',
    description:
      'I structure the variable data schema, Excel lookup rules, barcode/QR symbologies, and master die-line grid before layout opens.',
    duration: '1–2 Days',
    tags: 'Schema · Die-Line Grid',
  },
  {
    number: '03',
    title: 'Template & Merge',
    description:
      'I craft crisp typographic artwork, Pantone separations, wash icon sets, hang tags, woven neck labels, and reusable master templates.',
    duration: '2–3 Days',
    tags: 'Concepts · Proofs',
  },
  {
    number: '04',
    title: 'Automate',
    description:
      'I connect cleaned Excel/CSV feeds to InDesign data merge and variable barcode generators for bulk label layout in minutes.',
    duration: '3–6 Hours',
    tags: 'Data Merge · QA',
  },
  {
    number: '05',
    title: 'Proof & Print-Ready',
    description:
      'I run full Acrobat pre-press preflighting, thermal DPI checks, and deliver press-ready PDF/X files with ongoing optimization.',
    duration: 'Ongoing',
    tags: 'Pre-press · Release',
  },
];

export interface SelectedWorkCard {
  index: string;
  title: string;
  clientLabel: string;
  year: string;
  tags: string[];
  image: string;
  alt: string;
  stats: { value: string; label: string }[];
  serviceSlug: string;
}

export const SELECTED_WORK: SelectedWorkCard[] = [
  {
    index: '01/04',
    title: 'Hang-Tag System',
    clientLabel: 'Garments Accessories Design · Dhaka & Gazipur',
    year: '2026',
    tags: ['Hang Tags', 'Photo Inlay', 'InDesign Data Merge'],
    image: SITE_IMAGES.workHangTag.file,
    alt: SITE_IMAGES.workHangTag.alt,
    stats: [
      { value: 'Data Merge', label: 'InDesign Variable Flow' },
      { value: 'CMYK + Foil', label: 'Spot Plate Separation' },
    ],
    serviceSlug: 'garments-accessories-design',
  },
  {
    index: '02/04',
    title: 'Care & Woven Label Suite',
    clientLabel: 'Main, Neck, Size & Care Compliance',
    year: '2025',
    tags: ['Woven Label', 'Care Label', 'Size Label'],
    image: SITE_IMAGES.workCareLabel.file,
    alt: SITE_IMAGES.workCareLabel.alt,
    stats: [
      { value: 'ISO 3758', label: 'Wash Symbol Matrix' },
      { value: 'Excel CSV', label: 'Automated Fiber Mapping' },
    ],
    serviceSlug: 'garments-accessories-design',
  },
  {
    index: '03/04',
    title: 'Barcode & QR Label Batch',
    clientLabel: 'Variable Data · 300 DPI Thermal',
    year: '2025',
    tags: ['Barcode Label', 'QR Label', 'Variable Data'],
    image: SITE_IMAGES.workBarcode.file,
    alt: SITE_IMAGES.workBarcode.alt,
    stats: [
      { value: '300 DPI', label: 'Thermal Ribbon Match' },
      { value: 'GS1 / QR', label: 'Check-Digit Formula' },
    ],
    serviceSlug: 'indesign-automation',
  },
  {
    index: '04/04',
    title: 'Carton, Price & Polybag Set',
    clientLabel: 'Export Packaging & Pre-Press',
    year: '2026',
    tags: ['Carton Sticker', 'Polybag', 'Bulk Label Layout'],
    image: SITE_IMAGES.workPriceCarton.file,
    alt: SITE_IMAGES.workPriceCarton.alt,
    stats: [
      { value: 'PDF/X-4', label: 'Acrobat Pre-press Pass' },
      { value: 'Gang-Run', label: 'Step & Repeat Layout' },
    ],
    serviceSlug: 'pre-press-print-production',
  },
];

export interface MoreProjectTile {
  title: string;
  category: string;
  image: string;
  alt: string;
}

export const MORE_PROJECTS: MoreProjectTile[] = [
  {
    title: 'Excel to InDesign Data Merge Flow',
    category: 'InDesign Automation',
    image: SITE_IMAGES.serviceInDesignAutomation.file,
    alt: SITE_IMAGES.serviceInDesignAutomation.alt,
  },
  {
    title: 'Bengali Excel Training Visuals',
    category: 'Excel Education',
    image: SITE_IMAGES.journalBengaliExcel.file,
    alt: SITE_IMAGES.journalBengaliExcel.alt,
  },
  {
    title: 'Barcode & QR Label Roll QA',
    category: 'Barcode Label',
    image: SITE_IMAGES.galleryBarcodeRoll.file,
    alt: SITE_IMAGES.galleryBarcodeRoll.alt,
  },
  {
    title: 'Export Carton & Polybag Matrix',
    category: 'Carton Sticker',
    image: SITE_IMAGES.galleryCartonStickers.file,
    alt: SITE_IMAGES.galleryCartonStickers.alt,
  },
  {
    title: 'Bulk Price Tag & Size Label Grid',
    category: 'Size Label',
    image: SITE_IMAGES.galleryPriceTagGrid.file,
    alt: SITE_IMAGES.galleryPriceTagGrid.alt,
  },
  {
    title: 'Woven Neck & Care Label Library',
    category: 'Care Label',
    image: SITE_IMAGES.galleryCareLabelIso.file,
    alt: SITE_IMAGES.galleryCareLabelIso.alt,
  },
  {
    title: 'Foil Hang Tag & Photo Inlay Proofs',
    category: 'Hang Tag',
    image: SITE_IMAGES.serviceGarmentsAccessories.file,
    alt: SITE_IMAGES.serviceGarmentsAccessories.alt,
  },
  {
    title: 'Pre-press PDF/X Preflight Suite',
    category: 'Pre-press',
    image: SITE_IMAGES.servicePrepressProduction.file,
    alt: SITE_IMAGES.servicePrepressProduction.alt,
  },
];

export interface ClientTile {
  code: string;
  name: string;
  sector: string;
  isCta?: boolean;
}

export const CLIENT_TILES: ClientTile[] = [
  { code: 'HT', name: 'HANG TAG & INLAY', sector: 'Photo Inlays & Foil Trims' },
  { code: 'WL', name: 'WOVEN & NECK LABEL', sector: 'Main & Size Label Systems' },
  { code: 'CL', name: 'CARE LABEL MATRIX', sector: 'ISO Wash Compliance' },
  { code: 'QR', name: 'BARCODE & QR LABEL', sector: 'Variable Data Rolls' },
  { code: 'XL', name: 'EXCEL TO INDESIGN', sector: 'Bulk Data Merge Workflows' },
  { code: 'CT', name: 'CARTON & POLYBAG', sector: 'Dhaka & Gazipur Export' },
  { code: 'QA', name: 'PRE-PRESS PDF/X', sector: 'Factory Plate & Thermal QA' },
  { code: 'GO', name: 'Your factory next?', sector: 'Start a project', isCta: true },
];

export interface DisciplineFlipCard {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  image: string;
  imageAlt: string;
  isPortrait?: boolean;
  bio: string;
  insightTitle: string;
  insight: string;
  socials: { label: string; href: string }[];
}

export const PROFILE_FLIP_CARDS: DisciplineFlipCard[] = [
  {
    id: 'emon-howlader',
    title: 'Emon Howlader',
    subtitle: 'Senior Graphic Designer · 19+ Years',
    badge: 'Dhaka & Gazipur, BD',
    image: SITE_IMAGES.heroPortrait.file,
    imageAlt: SITE_IMAGES.heroPortrait.alt,
    isPortrait: true,
    bio: 'With 19+ years serving garment factories and accessories factories in Bangladesh, I personally handle every brief—from Illustrator main/neck/hang tag artwork and Excel formulas to automated InDesign bulk label layout.',
    insightTitle: 'WORKFLOW MOTTO',
    insight:
      'I spot a 0.5mm bleed error or broken EAN check digit immediately—and teach complex Excel logic in clear Bengali.',
    socials: [
      { label: 'Services', href: '/services/garments-accessories-design' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
  {
    id: 'graphic-design',
    title: 'Illustrator & Photoshop',
    subtitle: 'Core Craft 01 · Main & Neck Labels',
    badge: 'Brand & Trim Art',
    image: SITE_IMAGES.serviceGraphicDesign.file,
    imageAlt: SITE_IMAGES.serviceGraphicDesign.alt,
    bio: 'Typography hierarchies, spot Pantone plates, metallic foil embossing, and photo inlay retouching for apparel retail packaging.',
    insightTitle: 'PRODUCTION DETAIL',
    insight: 'Clean vector anchor precision, hairline registration marks, and real overprint previews.',
    socials: [
      { label: 'Service Page', href: '/services/graphic-design' },
      { label: 'Work', href: '#work' },
    ],
  },
  {
    id: 'garments-accessories',
    title: 'Garments Accessories',
    subtitle: 'Core Craft 02 · Hang Tag & Care Label',
    badge: 'Factory Standards',
    image: SITE_IMAGES.serviceGarmentsAccessories.file,
    imageAlt: SITE_IMAGES.serviceGarmentsAccessories.alt,
    bio: 'Production files for hang tags, woven labels, care labels, size labels, main labels, polybag prints, and export carton stickers.',
    insightTitle: 'PRODUCTION DETAIL',
    insight: 'Follows strict buyer trim manuals, eyelet safety zones, and ISO/ASTM wash symbol rules.',
    socials: [
      { label: 'Service Page', href: '/services/garments-accessories-design' },
      { label: 'Start Project', href: '#contact' },
    ],
  },
  {
    id: 'excel-automation',
    title: 'Excel & PO Cleansing',
    subtitle: 'Core Craft 03 · Formula Engineering',
    badge: 'Zero Manual Retyping',
    image: SITE_IMAGES.serviceExcelAutomation.file,
    imageAlt: SITE_IMAGES.serviceExcelAutomation.alt,
    bio: 'Custom Excel workbooks with XLOOKUP, INDEX-MATCH, TEXTJOIN, and character checks turning buyer PO sheets into clean CSV streams.',
    insightTitle: 'BENGALI TRAINING',
    insight: 'Every formula is explained clearly in Bengali for garments accessories designers and merchandisers.',
    socials: [
      { label: 'Service Page', href: '/services/excel-automation' },
      { label: 'Lessons', href: '#journal' },
    ],
  },
  {
    id: 'indesign-automation',
    title: 'InDesign Data Merge',
    subtitle: 'Core Craft 04 · Bulk Label Layout',
    badge: 'Variable Data Engine',
    image: SITE_IMAGES.serviceInDesignAutomation.file,
    imageAlt: SITE_IMAGES.serviceInDesignAutomation.alt,
    bio: 'Excel to InDesign data merge generating bulk label layouts, variable barcode labels, QR labels, and buyer catalogues directly from validated CSVs.',
    insightTitle: 'TIME SAVED',
    insight: 'Dynamic variable frames switch barcodes, fiber percentages, size labels, and languages in minutes.',
    socials: [
      { label: 'Service Page', href: '/services/indesign-automation' },
      { label: 'Workflow', href: '#process' },
    ],
  },
  {
    id: 'prepress-thermal',
    title: 'Pre-press & Barcodes',
    subtitle: 'Core Craft 05 · Print & Thermal QA',
    badge: '300 DPI & PDF/X-4',
    image: SITE_IMAGES.servicePrepressProduction.file,
    imageAlt: SITE_IMAGES.servicePrepressProduction.alt,
    bio: 'Acrobat PDF/X-4 pre-press, CMYK trapping, gang-run sheet imposition, and 203/300 DPI thermal verification for barcode & QR labels.',
    insightTitle: 'QUALITY CHECK',
    insight: 'Quiet-zone margins, bar-width reduction, and rich black knockouts verified prior to press release.',
    socials: [
      { label: 'Service Page', href: '/services/pre-press-print-production' },
      { label: 'Contact', href: '#contact' },
    ],
  },
];

export interface JournalArticle {
  number: string;
  slug: string;
  category: 'Design' | 'Tech' | 'Strategy' | 'Culture';
  title: string;
  seoTitle: string;
  seoDescription: string;
  date: string;
  readTime: string;
  caption: string;
  image: string;
  alt: string;
  status: 'published' | 'draft';
  ctaLabel: string;
  body: string;
  faq: ServiceFaqItem[];
}

export const JOURNAL_ARTICLES: JournalArticle[] = journalContent.posts
  .filter((post) => post.status !== 'draft')
  .map((post) => {
    const postExt = post as typeof post & { image?: string; alt?: string };
    const img = getImageSlot(post.imageSlot || 'journalBengaliExcel');
    return {
      number: post.number,
      slug: post.slug,
      category: (post.category as JournalArticle['category']) || 'Tech',
      title: post.title,
      seoTitle: post.seoTitle,
      seoDescription: post.seoDescription,
      date: post.date,
      readTime: post.readTime,
      caption: post.caption,
      image: postExt.image || img.file,
      alt: postExt.alt || img.alt,
      status: (post.status as 'published' | 'draft') ?? 'published',
      ctaLabel: post.ctaLabel ?? 'Discuss This Topic',
      body: post.body,
      faq: post.faq ?? [],
    };
  });

export interface CustomPage {
  title: string;
  slug: string;
  seoTitle: string;
  seoDescription: string;
  heroImage: string;
  heroAlt: string;
  status: 'published' | 'draft';
  showInMenu: boolean;
  ctaLabel: string;
  body: string;
  faq: ServiceFaqItem[];
}

export const CUSTOM_PAGES: CustomPage[] = pagesContent.pages
  .filter((p) => p.status !== 'draft')
  .map((p) => {
    const pageExt = p as typeof p & { heroImage?: string; heroAlt?: string };
    const img = getImageSlot(p.heroImageSlot || 'workPriceCarton');
    return {
      title: p.title,
      slug: p.slug,
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
      heroImage: pageExt.heroImage || img.file,
      heroAlt: pageExt.heroAlt || img.alt,
      status: (p.status as 'published' | 'draft') ?? 'published',
      showInMenu: Boolean(p.showInMenu),
      ctaLabel: p.ctaLabel || 'Start a project',
      body: p.body,
      faq: p.faq ?? [],
    };
  });

export interface FaqEntry {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqEntry[] = faqContent.items;

export const SOCIAL_LINKS = [
  { name: 'Instagram', href: 'https://instagram.com' },
  { name: 'Dribbble', href: 'https://dribbble.com' },
  { name: 'Behance', href: 'https://www.behance.net/emonautomar' },
  { name: 'YouTube', href: 'https://www.youtube.com/@SmartAutomationbyEmon' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/emon-howlader-047b52155' },
  { name: 'Email', href: `mailto:${seoConfig.email}` },
];
