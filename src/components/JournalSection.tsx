import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { JOURNAL_ARTICLES } from '../data/studioData';

interface JournalSectionProps {
  onNavigate: (pathOrHash: string) => void;
}

const FILTERS = [
  { label: 'All', value: 'All' },
  { label: 'Design', value: 'Design' },
  { label: 'Tech', value: 'Tech' },
  { label: 'Strategy', value: 'Strategy' },
  { label: 'Culture', value: 'Culture' },
];

export default function JournalSection({ onNavigate }: JournalSectionProps) {
  const [filter, setFilter] = useState<string>('All');
  const [hoveredIdx, setHoveredIdx] = useState<number>(0);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const visibleArticles =
    filter === 'All'
      ? JOURNAL_ARTICLES
      : JOURNAL_ARTICLES.filter((a) => a.category === filter);

  const featuredArticle = visibleArticles[hoveredIdx] || visibleArticles[0] || JOURNAL_ARTICLES[0];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <>
      <section id="journal" className="border-b border-blue-200/12 bg-[#071633] py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto max-w-7xl px-5 sm:px-8"
        >
          {/* Top Labels */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/12 pb-4 mb-10 font-mono text-xs tracking-widest uppercase">
            <span className="text-[#38BDF8]">(08) JOURNAL &amp; BENGALI EXCEL</span>
            <span className="text-blue-200/70">THOUGHTS, PROCESS &amp; PLAYBOOKS</span>
          </div>

          {/* Heading + Animated Filter Pills */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#F4F7FC]">
              Notes from the{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">studio.</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map((f) => {
                const count =
                  f.value === 'All'
                    ? JOURNAL_ARTICLES.length
                    : JOURNAL_ARTICLES.filter((a) => a.category === f.value).length;
                const isActive = f.value === filter;

                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => {
                      setFilter(f.value);
                      setHoveredIdx(0);
                    }}
                    className="relative rounded-full px-3.5 py-1.5 text-xs font-mono cursor-pointer whitespace-nowrap"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="journal-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white"
                      />
                    )}
                    <span
                      className={`relative z-10 transition-colors ${
                        isActive ? 'text-[#06142B] font-semibold' : 'text-blue-100/80 hover:text-white'
                      }`}
                    >
                      {f.label} {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two Columns: Featured Card + Animated Article List */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5">
              {featuredArticle && (
                <a
                  href={`/journal/${featuredArticle.slug}/`}
                  data-cursor="read"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(`/journal/${featuredArticle.slug}/`);
                  }}
                  className="group block overflow-hidden rounded-3xl border border-blue-300/20 bg-[#081A3A] transition-colors hover:border-[#38BDF8]/55"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#06142B]">
                    <img
                      src={featuredArticle.image}
                      alt={featuredArticle.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3.5 left-3.5 rounded-full bg-[#06142B]/85 backdrop-blur-md border border-white/15 px-3 py-1 font-mono text-[11px] font-semibold text-[#38BDF8]">
                      {featuredArticle.number} · {featuredArticle.category}
                    </span>
                  </div>
                  <div className="p-5 space-y-2 border-t border-blue-200/12">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#38BDF8]">
                      <span>{featuredArticle.date}</span>
                      <span>{featuredArticle.readTime}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white leading-snug group-hover:text-[#7DD3FC] transition-colors">
                      {featuredArticle.title}
                    </h3>
                    <p className="text-sm text-[#B8C7E0] leading-relaxed">
                      {featuredArticle.caption}
                    </p>
                  </div>
                </a>
              )}
            </div>

            {/* Right Animated Numbered Article List */}
            <div className="lg:col-span-7 divide-y divide-blue-200/15 border-t border-b border-blue-200/15">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleArticles.map((article, idx) => {
                  const active = hoveredIdx === idx;
                  return (
                    <motion.a
                      key={article.slug}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.22 }}
                      href={`/journal/${article.slug}/`}
                      data-cursor="read"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/journal/${article.slug}/`);
                      }}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      className="group flex items-center justify-between gap-4 py-4 sm:py-5 px-2 transition-colors"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-6">
                        <span
                          className={`font-mono text-sm tabular-nums transition-colors ${
                            active ? 'text-[#22D3EE]' : 'text-slate-400'
                          }`}
                        >
                          {article.number}
                        </span>

                        <div className="space-y-1">
                          <span className="block font-mono text-[11px] tracking-wider text-[#22D3EE] uppercase">
                            {article.category}
                          </span>
                          <h3
                            className={`font-display text-lg sm:text-xl font-bold leading-snug transition-colors ${
                              active ? 'text-[#22D3EE]' : 'text-white'
                            }`}
                          >
                            {article.title}
                          </h3>
                          <p className="font-mono text-xs text-slate-400">
                            {article.date} · {article.readTime}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          active
                            ? 'border-[#2563EB] bg-[#2563EB] text-white'
                            : 'border-blue-200/25 text-blue-100/80'
                        }`}
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </motion.a>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Newsletter Band */}
      <section
        id="newsletter"
        aria-label="Newsletter signup"
        className="border-b border-blue-200/12 bg-gradient-to-r from-[#071836] via-[#0B234D] to-[#071836] py-12 sm:py-14"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 font-mono text-xs tracking-widest text-[#22D3EE] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>NEWSLETTER</span>
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              One email a month.{' '}
              <span className="font-serif italic font-normal text-[#38BDF8]">Zero fluff.</span>
            </h3>
          </div>

          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (subscribed) setSubscribed(false);
              }}
              placeholder="Your email"
              aria-label="Your email for newsletter"
              className="w-full sm:w-72 rounded-full border border-blue-300/25 bg-[#06142B] px-5 py-3 text-sm text-white placeholder:text-blue-200/50 focus:border-[#38BDF8] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:brightness-110 hover:scale-[1.02] cursor-pointer whitespace-nowrap"
            >
              {subscribed ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Subscribed</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
