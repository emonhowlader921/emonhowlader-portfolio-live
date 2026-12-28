import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { BRAND, JOURNAL_ARTICLES, SERVICES, type ServiceItem } from '../data/studioData';

interface ServiceLandingPageProps {
  service: ServiceItem;
  onNavigate: (pathOrHash: string) => void;
  onOpenContact: () => void;
}

export default function ServiceLandingPage({
  service,
  onNavigate,
  onOpenContact,
}: ServiceLandingPageProps) {
  const otherServices = SERVICES.filter((s) => s.slug !== service.slug);

  return (
    <article className="pt-28 pb-16 sm:pt-32 sm:pb-24 bg-[#06142B] border-b border-blue-200/12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-14">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-200/12 pb-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 font-mono text-xs text-[#7DD3FC] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>BACK TO HOME</span>
          </button>
          <span className="font-mono text-xs tracking-widest text-[#38BDF8] uppercase">
            SERVICE {service.number} · {service.timeline}
          </span>
        </div>

        {/* Hero Split */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-5"
          >
            <div className="flex flex-wrap gap-2">
              {service.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-cyan-400/30 bg-[#0B224B] px-3.5 py-1 font-mono text-[11px] text-[#7DD3FC]"
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold leading-[1.04] tracking-tight text-white">
              {service.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#C5D4EA]">
              {service.summary}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={onOpenContact}
                className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] pl-6 pr-2 py-2 text-sm font-semibold text-white shadow-lg cursor-pointer"
              >
                <span>Request This Service</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#06142B] transition-transform group-hover:rotate-45">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>

              <a
                href={BRAND.whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#081A3A] px-5 py-2.5 text-sm font-semibold text-[#7DD3FC] hover:border-[#38BDF8] hover:text-white transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp Brief</span>
              </a>
            </div>
          </motion.div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#081A3A] shadow-2xl">
              <img
                src={service.previewImage}
                alt={service.previewAlt}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="p-5 border-t border-blue-200/12 flex items-center justify-between font-mono text-xs text-blue-100/80">
                <span>Turnaround: {service.timeline}</span>
                <span className="text-[#38BDF8]">Dhaka &amp; Gazipur</span>
              </div>
            </div>
          </div>
        </div>

        {/* Deliverables + Production Details */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 border-t border-b border-blue-200/15 py-10">
          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Included Production Deliverables
            </h2>
            <ul className="space-y-3">
              {service.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base text-[#E2E8F0]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#22D3EE] mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Factory-Ready Specification Process
            </h2>
            <p className="text-base leading-relaxed text-[#B8C7E0]">
              {service.workflowDetails}
            </p>
            <p className="text-sm text-blue-200/75 font-mono">
              Serving Bangladesh garment factories, accessories factories, and export buying houses.
            </p>
          </div>
        </div>

        {/* Service FAQs */}
        {service.faq.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Questions About {service.title}
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {service.faq.map((f) => (
                <div
                  key={f.q}
                  className="rounded-2xl border border-blue-300/20 bg-[#081A3A] p-6 space-y-2"
                >
                  <h3 className="font-display text-lg font-bold text-white">{f.q}</h3>
                  <p className="text-sm leading-relaxed text-[#B8C7E0]">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Internal Linking: Other Services + Bengali Excel Guides */}
        <div className="border-t border-blue-200/15 pt-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Explore Related Services &amp; Bengali Excel Guides
            </h2>
            <a
              href="/faq"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/faq');
              }}
              className="font-mono text-xs text-[#38BDF8] hover:text-white underline underline-offset-4"
            >
              View All FAQs →
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherServices.map((s) => (
              <a
                key={s.slug}
                href={`/services/${s.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/services/${s.slug}/`);
                }}
                className="group rounded-2xl border border-blue-300/18 bg-[#081A3A] p-5 flex flex-col justify-between gap-3 hover:border-[#38BDF8] transition-colors"
              >
                <span className="font-mono text-xs text-[#22D3EE]">{s.number}</span>
                <p className="font-display text-base font-bold text-white group-hover:text-[#7DD3FC]">
                  {s.title}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-mono text-blue-200/75">
                  <span>Open Service</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {JOURNAL_ARTICLES.slice(0, 3).map((post) => (
              <a
                key={post.slug}
                href={`/journal/${post.slug}/`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/journal/${post.slug}/`);
                }}
                className="rounded-full border border-blue-300/20 bg-[#091D42] px-4 py-2 text-xs font-mono text-blue-100 hover:border-[#38BDF8] hover:text-white transition-colors"
              >
                {post.title}
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
