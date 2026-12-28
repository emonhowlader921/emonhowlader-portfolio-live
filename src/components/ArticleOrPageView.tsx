import { ArrowLeft, ArrowUpRight, MessageCircle } from 'lucide-react';
import { BRAND, SERVICES, type CustomPage, type JournalArticle } from '../data/studioData';

interface ArticleOrPageViewProps {
  mode: 'journal' | 'page';
  data: JournalArticle | CustomPage;
  onNavigate: (pathOrHash: string) => void;
  onOpenContact: () => void;
}

export default function ArticleOrPageView({
  mode,
  data,
  onNavigate,
  onOpenContact,
}: ArticleOrPageViewProps) {
  const imageSrc = mode === 'journal' ? (data as JournalArticle).image : (data as CustomPage).heroImage;
  const imageAlt = mode === 'journal' ? (data as JournalArticle).alt : (data as CustomPage).heroAlt;
  const paragraphs = data.body
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="pt-28 pb-16 sm:pt-32 sm:pb-24 bg-[#06142B] border-b border-blue-200/12">
      <div className="mx-auto max-w-5xl px-5 sm:px-8 space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-200/12 pb-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 font-mono text-xs text-[#7DD3FC] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>BACK TO HOME</span>
          </button>
          <span className="font-mono text-xs text-[#38BDF8] uppercase">
            {mode === 'journal'
              ? `${(data as JournalArticle).category} · ${(data as JournalArticle).date} · ${(data as JournalArticle).readTime}`
              : BRAND.brandName}
          </span>
        </div>

        <header className="space-y-5">
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-tight text-white">
            {data.title}
          </h1>
          {data.seoDescription && (
            <p className="text-base sm:text-lg text-[#C5D4EA] leading-relaxed">
              {data.seoDescription}
            </p>
          )}
        </header>

        <div className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#081A3A] shadow-2xl">
          <img
            src={imageSrc}
            alt={imageAlt}
            className="aspect-[16/9] w-full object-cover"
          />
        </div>

        <div className="space-y-5 text-base sm:text-lg leading-relaxed text-[#E2E8F0]">
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {data.faq && data.faq.length > 0 && (
          <section className="border-t border-blue-200/15 pt-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-white">FAQ</h2>
            <div className="space-y-4">
              {data.faq.map((f) => (
                <div
                  key={f.q}
                  className="rounded-2xl border border-blue-300/20 bg-[#081A3A] p-5 space-y-2"
                >
                  <h3 className="font-display text-base font-bold text-white">{f.q}</h3>
                  <p className="text-sm text-[#B8C7E0]">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="rounded-3xl border border-cyan-400/25 bg-gradient-to-r from-[#081A3A] to-[#0D2754] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-1">
            <p className="font-mono text-xs text-[#38BDF8] uppercase">READY TO AUTOMATE?</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-white">
              Work directly with {BRAND.name}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              <span>{data.ctaLabel || 'Start a project'}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a
              href={BRAND.whatsappShareUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#06142B] px-5 py-2.5 text-sm font-semibold text-[#7DD3FC] hover:text-white"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>WhatsApp Brief</span>
            </a>
          </div>
        </div>

        {/* Internal Links */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          {SERVICES.map((s) => (
            <a
              key={s.slug}
              href={`/services/${s.slug}/`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/services/${s.slug}/`);
              }}
              className="rounded-full border border-blue-300/20 bg-[#081A3A] px-3.5 py-1.5 font-mono text-xs text-blue-100 hover:border-[#38BDF8] hover:text-white transition-colors"
            >
              {s.title}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
