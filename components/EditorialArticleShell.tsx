'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  ChevronDown,
  Clock,
  FileCode2,
  List,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import { COLLECTION_META, type ArticleData } from '@/lib/content-types';
import { getCurrentTheme, toggleThemeWithTransition, type ThemeMode } from '@/lib/theme';

interface EditorialArticleShellProps {
  article: ArticleData;
}

export default function EditorialArticleShell({ article }: EditorialArticleShellProps) {
  const meta = COLLECTION_META[article.collection];
  const isSoc = article.collection === 'soc-lab';
  const accentName = isSoc ? 'green' : 'blue';

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeTocId, setActiveTocId] = useState<string>(article.toc[0]?.id ?? '');
  const [mobileTocOpen, setMobileTocOpen] = useState<boolean>(false);

  const proseRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sync = () => setTheme(getCurrentTheme());
    const raf = requestAnimationFrame(sync);
    window.addEventListener('theme-change', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('theme-change', sync);
    };
  }, []);

  // GPU Reading Progress Bar (Zero React Re-renders)
  useEffect(() => {
    const updateProgress = () => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const scrollTop = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollTop / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  // TOC Active Heading Scroll-Spy
  useEffect(() => {
    if (article.toc.length === 0) return;
    const headings = article.toc
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveTocId(visible[0].target.id);
        }
      },
      { rootMargin: '-88px 0px -68% 0px', threshold: 0 }
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [article.toc]);

  // Delegated 1-Click Copy Button Handler for Shiki .code-frame blocks
  useEffect(() => {
    const container = proseRef.current;
    if (!container) return;

    const timers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();

    const onClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest<HTMLButtonElement>('.code-copy-btn');
      if (!btn || !container.contains(btn)) return;

      const frame = btn.closest('.code-frame');
      const codeEl = frame?.querySelector('pre code') ?? frame?.querySelector('pre');
      const rawText = codeEl?.textContent ?? '';
      if (!rawText) return;

      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(rawText);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = rawText;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (copied) {
        const prevTimer = timers.get(btn);
        if (prevTimer) clearTimeout(prevTimer);
        btn.textContent = 'Copied ✓';
        btn.setAttribute('data-copied', 'true');
        const nextTimer = setTimeout(() => {
          btn.textContent = 'Copy';
          btn.removeAttribute('data-copied');
        }, 1800);
        timers.set(btn, nextTimer);
      }
    };

    container.addEventListener('click', onClick);
    return () => container.removeEventListener('click', onClick);
  }, [article.contentHtml]);

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeWithTransition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  const backLabel =
    article.collection === 'soc-lab'
      ? 'SOC Lab Index'
      : article.collection === 'info-sec'
      ? 'Security Vault'
      : 'CTF Journal';

  const moduleBadge =
    article.collection === 'soc-lab'
      ? 'SOC_LAB_MODULE'
      : article.collection === 'info-sec'
      ? 'SECURE_VAULT'
      : 'CTF_JOURNAL';

  const pathDisplay =
    article.collection === 'soc-lab'
      ? `soc-lab/${article.slug}.md`
      : article.collection === 'info-sec'
      ? `vault/infosec/${article.slug}.md`
      : `ctf-logs/${article.slug}.md`;

  const accentBadgeStyle = isSoc
    ? 'border-[var(--soc-ink)] bg-[var(--soc-soft)] text-[var(--soc-ink)]'
    : 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]';

  const accentDotBg = isSoc ? 'bg-[var(--soc-ink)]' : 'bg-[var(--accent)]';
  const accentTextHover = isSoc ? 'hover:text-[var(--soc-ink)]' : 'hover:text-[var(--accent)]';
  const accentBorderHover = isSoc ? 'hover:border-[var(--soc-ink)]' : 'hover:border-[var(--accent)]';

  return (
    <div
      className={`min-h-screen bg-transparent text-[var(--ink)] font-sans pb-24 relative z-10 ${
        isSoc
          ? 'selection:bg-[var(--accent-lime)] selection:text-[#0e0e11]'
          : 'selection:bg-[var(--accent)] selection:text-white'
      }`}
    >
      {/* Top GPU Reading Progress Hairline */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[120] pointer-events-none bg-transparent">
        <div
          ref={progressBarRef}
          className={`h-full w-full origin-left ${accentDotBg}`}
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Sticky Studio Editorial Top Bar */}
      <nav
        aria-label="Article navigation"
        className="border-b-2 border-[var(--border-ink)] bg-[var(--surface)]/92 backdrop-blur-md px-4 sm:px-6 py-3 flex items-center justify-between gap-3 sticky top-0 z-40"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href={meta.indexHref}
            className="studio-btn bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft size={13} />
            <span>{backLabel}</span>
          </Link>

          <span className="hidden md:inline text-[var(--ink-muted)] font-mono text-xs">/</span>
          <span className="hidden md:inline font-mono text-xs text-[var(--ink-muted)] truncate">
            {article.title}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
            className="studio-btn bg-[var(--surface-2)] px-2.5 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white flex items-center gap-1.5 cursor-pointer"
            aria-label="Open Quick Jump search"
          >
            <Search size={12} />
            <span className="hidden sm:inline">⌘K</span>
          </button>

          <button
            type="button"
            onClick={handleThemeToggle}
            className="studio-btn bg-[var(--surface-2)] w-8 h-8 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white cursor-pointer"
            aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            title={theme === 'light' ? 'Dark Console Mode' : 'Light Graph-Paper Mode'}
          >
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
          </button>

          <span
            className={`hidden sm:inline-flex font-mono text-[10px] font-bold uppercase tracking-widest border-2 px-2.5 py-1 items-center gap-2 ${accentBadgeStyle}`}
          >
            <span className={`w-2 h-2 rounded-full animate-pulse ${accentDotBg}`} />
            {moduleBadge}
          </span>
        </div>
      </nav>

      {/* Main Article + Sticky Desktop TOC Grid */}
      <main className="max-w-[1260px] mx-auto mt-6 sm:mt-10 px-4 sm:px-6 relative z-10">
        {/* Breadcrumbs */}
        <div className="inline-flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--ink-muted)] bg-[var(--surface)] border-2 border-[var(--border-ink)] px-3 py-1.5 mb-5 shadow-[3px_3px_0_var(--shadow-color)]">
          <Link href="/" className={`${accentTextHover} font-bold transition-colors`}>
            HOME
          </Link>
          <span>/</span>
          <Link href={meta.indexHref} className={`${accentTextHover} font-bold transition-colors`}>
            {meta.shortLabel}
          </Link>
          <span>/</span>
          <span className="text-[var(--ink)] font-semibold truncate max-w-[220px] sm:max-w-md">
            {article.slug}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_276px] gap-8 items-start">
          {/* Primary Reading Surface — Solid Paper Card over Grid Backdrop */}
          <div className="min-w-0">
            <div className="studio-card overflow-hidden">
              {/* Clean Studio File Dossier Header Bar */}
              <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[var(--surface-2)] border-b-2 border-[var(--border-ink)]">
                <div className="flex items-center gap-2 min-w-0">
                  <FileCode2
                    size={15}
                    className={`shrink-0 ${isSoc ? 'text-[var(--soc-ink)]' : 'text-[var(--accent)]'}`}
                  />
                  <span className="font-mono text-[11px] font-bold text-[var(--ink)] tracking-wide truncate">
                    {pathDisplay}
                  </span>
                </div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)] border border-[var(--border-ink)] bg-[var(--surface)] px-2 py-0.5 hidden sm:inline shrink-0">
                  UTF-8 · MARKDOWN
                </span>
              </div>

              <div className="p-5 sm:p-8 md:p-12">
                {/* Article Header — Clean Single H1 */}
                <header className="mb-8 sm:mb-10 border-b-2 border-[var(--border-subtle)] pb-7 space-y-5">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-widest">
                    <span className={`px-2.5 py-0.5 border-2 font-bold ${accentBadgeStyle}`}>
                      {article.level || meta.shortLabel}
                    </span>
                    <span className="px-2.5 py-0.5 border-2 border-[var(--border-ink)] bg-[var(--accent-lime)] text-[#0e0e11] font-bold">
                      VERIFIED DISPATCH
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl md:text-[3rem] font-semibold leading-[1.14] text-[var(--ink)] tracking-tight">
                    {article.title}
                  </h1>

                  {article.description && (
                    <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed max-w-3xl">
                      {article.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs text-[var(--ink-muted)] uppercase tracking-wider pt-1">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar
                        size={13}
                        className={isSoc ? 'text-[var(--soc-ink)]' : 'text-[var(--accent)]'}
                      />
                      <span>{article.date}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock
                        size={13}
                        className={isSoc ? 'text-[var(--soc-ink)]' : 'text-[var(--accent)]'}
                      />
                      <span>{article.readingTimeMin} MIN READ</span>
                    </span>
                  </div>

                  {article.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {article.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-0.5 border border-[var(--border-ink)] bg-[var(--surface-2)] font-mono text-[11px] font-medium text-[var(--ink-2)]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </header>

                {/* Mobile Collapsible Table of Contents (< lg) */}
                {article.toc.length > 0 && (
                  <div className="lg:hidden mb-8 border-2 border-[var(--border-ink)] bg-[var(--surface-2)] shadow-[3px_3px_0_var(--shadow-ink)]">
                    <button
                      type="button"
                      onClick={() => setMobileTocOpen((v) => !v)}
                      aria-expanded={mobileTocOpen}
                      className="w-full px-4 py-3 flex items-center justify-between font-mono text-xs font-bold uppercase tracking-widest text-[var(--ink)] cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <List
                          size={14}
                          className={isSoc ? 'text-[var(--soc-ink)]' : 'text-[var(--accent)]'}
                        />
                        <span>Table of Contents ({article.toc.length})</span>
                      </span>
                      <ChevronDown
                        size={14}
                        className={`transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {mobileTocOpen && (
                      <nav
                        aria-label="Mobile table of contents"
                        className="px-4 pb-4 pt-2 border-t-2 border-[var(--border-ink)] bg-[var(--surface)] space-y-1.5"
                      >
                        {article.toc.map((item) => (
                          <a
                            key={item.id}
                            href={`#${item.id}`}
                            onClick={() => setMobileTocOpen(false)}
                            className={`block text-xs font-mono py-1 transition-colors ${
                              item.level === 3 ? 'pl-4 text-[var(--ink-muted)]' : 'text-[var(--ink)] font-semibold'
                            } ${accentTextHover}`}
                          >
                            {item.text}
                          </a>
                        ))}
                      </nav>
                    )}
                  </div>
                )}

                {/* Article Body — Shiki Highlighted, Copyable Code, Zero Backticks, Scrollable Tables */}
                <article
                  ref={proseRef}
                  data-accent={accentName}
                  className={`article-prose prose prose-base sm:prose-lg max-w-[72ch] mx-auto ${
                    theme === 'dark' ? 'prose-invert' : ''
                  }
                    prose-headings:font-serif prose-headings:font-semibold prose-headings:tracking-tight
                    ${
                      isSoc
                        ? 'prose-h2:text-[var(--soc-ink)] prose-a:text-[var(--soc-ink)] prose-blockquote:border-l-[var(--soc-ink)]'
                        : 'prose-h2:text-[var(--accent)] prose-a:text-[var(--accent)] prose-blockquote:border-l-[var(--accent)]'
                    }
                    prose-h2:border-b prose-h2:border-[var(--border-subtle)] prose-h2:pb-2 prose-h2:mt-11
                    prose-h3:text-[var(--ink)] prose-h3:mt-8
                    prose-p:text-[var(--ink-2)] prose-li:text-[var(--ink-2)] prose-strong:text-[var(--ink)]
                    prose-blockquote:bg-[var(--surface-2)] prose-blockquote:py-2.5 prose-blockquote:px-4 prose-blockquote:not-italic prose-blockquote:text-[var(--ink-muted)] prose-blockquote:border-l-4
                    prose-hr:border-[var(--border-subtle)]`}
                  dangerouslySetInnerHTML={{ __html: article.contentHtml }}
                />
              </div>
            </div>

            {/* Previous / Next Article Navigation */}
            {(article.prev || article.next) && (
              <nav
                aria-label="Adjacent articles"
                className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono"
              >
                {article.prev ? (
                  <Link
                    href={article.prev.href}
                    className={`studio-card studio-card-interactive group p-5 ${accentBorderHover} flex flex-col gap-2`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)] flex items-center gap-1.5">
                      <ArrowLeft size={12} /> PREVIOUS
                    </span>
                    <span className="text-sm font-bold text-[var(--ink)] group-hover:underline line-clamp-2">
                      {article.prev.title}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {article.prev.date} · {article.prev.readingTimeMin} min
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {article.next ? (
                  <Link
                    href={article.next.href}
                    className={`studio-card studio-card-interactive group p-5 ${accentBorderHover} flex flex-col gap-2 sm:text-right sm:items-end`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--ink-muted)] flex items-center gap-1.5">
                      NEXT <ArrowRight size={12} />
                    </span>
                    <span className="text-sm font-bold text-[var(--ink)] group-hover:underline line-clamp-2">
                      {article.next.title}
                    </span>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {article.next.date} · {article.next.readingTimeMin} min
                    </span>
                  </Link>
                ) : null}
              </nav>
            )}

            {/* Studio Return CTA */}
            <div className="mt-10 text-center">
              <Link
                href={meta.indexHref}
                className="studio-btn peel-sticker bg-[var(--ink)] text-[var(--bg)] hover:bg-[var(--accent)] hover:text-white font-mono text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2 px-6 py-3"
              >
                <ArrowLeft size={14} />
                <span>Back to {backLabel}</span>
              </Link>
            </div>
          </div>

          {/* Sticky Desktop Table of Contents Sidebar */}
          <aside className="hidden lg:block lg:sticky lg:top-20 font-mono space-y-4">
            {article.toc.length > 0 && (
              <div className="studio-card p-5 space-y-3">
                <div className="flex items-center justify-between border-b-2 border-[var(--border-subtle)] pb-2.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--ink)] font-bold">
                    ON THIS PAGE
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 bg-[var(--surface-2)] border border-[var(--border-ink)] text-[var(--ink)]">
                    {article.toc.length}
                  </span>
                </div>
                <nav
                  aria-label="Table of contents"
                  className="max-h-[62vh] overflow-y-auto pr-1 space-y-1 scrollbar-thin"
                >
                  {article.toc.map((item) => {
                    const isActive = activeTocId === item.id;
                    return (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className={`block py-1.5 text-[11px] leading-snug border-l-2 transition-colors ${
                          item.level === 3 ? 'pl-4' : 'pl-3'
                        } ${
                          isActive
                            ? isSoc
                              ? 'border-[var(--soc-ink)] text-[var(--soc-ink)] font-bold'
                              : 'border-[var(--accent)] text-[var(--accent)] font-bold'
                            : 'border-[var(--border-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink)] hover:border-[var(--border-ink)]'
                        }`}
                      >
                        {item.text}
                      </a>
                    );
                  })}
                </nav>
              </div>
            )}

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="studio-btn w-full px-4 py-2.5 bg-[var(--surface)] text-[10px] font-bold uppercase tracking-widest text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowUp size={12} />
              <span>BACK TO TOP</span>
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}
