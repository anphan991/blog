'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Cpu,
  Home,
  Moon,
  Search,
  ShieldAlert,
  Sun,
  TerminalSquare,
  Zap,
} from 'lucide-react';
import type { PostSummary } from '@/lib/content-types';
import { getCurrentTheme, toggleThemeWithTransition, type ThemeMode } from '@/lib/theme';

interface ArchiveIndexClientProps {
  variant: 'info-sec' | 'blog';
  posts: PostSummary[];
}

export default function ArchiveIndexClient({ variant, posts }: ArchiveIndexClientProps) {
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [filterText, setFilterText] = useState<string>('');
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    const sync = () => setTheme(getCurrentTheme());
    const raf = requestAnimationFrame(sync);
    window.addEventListener('theme-change', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('theme-change', sync);
    };
  }, []);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['ALL', ...Array.from(set)];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTag = selectedTag === 'ALL' || post.tags.includes(selectedTag);
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [posts, selectedTag, filterText]);

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeWithTransition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  if (variant === 'info-sec') {
    return (
      <main className="min-h-screen bg-transparent text-[var(--ink)] pt-8 pb-20 font-mono selection:bg-[var(--accent)] selection:text-white relative z-10 overflow-x-clip">
        <div className="max-w-5xl mx-auto px-5 sm:px-6 relative z-10">
          {/* Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-10 pb-4 border-b-2 border-[var(--border-ink)]">
            <Link
              href="/"
              className="studio-btn bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-4 py-2.5"
            >
              <Home size={15} />
              <span>HOME</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
                className="studio-btn bg-[var(--surface)] px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Search size={12} /> <span>⌘K</span>
              </button>
              <button
                type="button"
                onClick={handleThemeToggle}
                className="studio-btn bg-[var(--surface)] w-9 h-9 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white cursor-pointer"
                aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              </button>
            </div>
          </div>

          {/* Studio Vault Header */}
          <div className="studio-card p-6 sm:p-8 mb-10">
            <div className="inline-flex items-center gap-2 bg-[var(--ink)] text-[var(--bg)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
              <ShieldAlert size={13} className="text-[var(--accent-lime)]" />
              <span>SECURE VAULT // INFOSEC ARCHIVE</span>
            </div>

            <h1 className="font-sans text-4xl sm:text-6xl font-black text-[var(--ink)] uppercase tracking-tight leading-[0.98] mb-5">
              SECURE{' '}
              <span className="bg-[var(--accent)] text-white px-3 py-0.5 inline-block shadow-[4px_4px_0_var(--shadow-ink)]">
                VAULT
              </span>
            </h1>

            <div className="flex flex-col sm:flex-row gap-3 sm:items-center bg-[var(--surface-2)] border-2 border-[var(--border-ink)] p-4 w-fit">
              <Cpu className="text-[var(--accent)] shrink-0" size={22} />
              <div className="text-xs text-[var(--ink-muted)] space-y-1">
                <p>
                  SYSTEM: <span className="font-bold text-[var(--ink)]">anphan@991</span>
                </p>
                <p>
                  STATUS:{' '}
                  <span className="bg-[var(--accent-lime)] border border-[var(--border-ink)] text-[#0e0e11] px-2 py-0.5 font-bold">
                    DEFENDING / BOCCHI IN A TRASH CAN
                  </span>
                </p>
              </div>
            </div>
          </div>

          {/* Search & Animated Filter Pills */}
          <div className="mb-8 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="flex flex-wrap gap-2">
              {allTags.map((tag) => {
                const active = selectedTag === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`relative px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border-2 border-[var(--border-ink)] transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="vault-tag-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[var(--accent)] z-0"
                      />
                    )}
                    <span className="relative z-10">
                      {tag === 'ALL' ? `ALL (${posts.length})` : `#${tag}`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-2 border-[var(--border-ink)] bg-[var(--surface)] px-3 py-2 min-w-[230px] shadow-[3px_3px_0_var(--shadow-ink)] focus-within:border-[var(--accent)]">
              <Search size={13} className="text-[var(--accent)] shrink-0" />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter vault notes..."
                aria-label="Filter InfoSec notes"
                className="bg-transparent border-0 outline-none text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] w-full min-w-0"
              />
            </div>
          </div>

          {/* Cards Grid */}
          <div className="focus-dim-list grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPosts.length === 0 ? (
              <div className="studio-card md:col-span-2 p-12 text-center flex flex-col items-center gap-3">
                <Zap className="text-[var(--accent)]" size={40} />
                <p className="text-[var(--ink)] font-bold text-lg uppercase tracking-widest">
                  No Matching Notes
                </p>
                <p className="text-xs text-[var(--ink-muted)]">
                  Try clearing your search or selecting ALL to inspect every security note.
                </p>
              </div>
            ) : (
              filteredPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={post.href}
                  className="focus-dim-item studio-card studio-card-interactive group block p-6 relative overflow-hidden"
                >
                  <div className="flex flex-col h-full justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
                        <span className="text-[10px] font-bold bg-[var(--accent-soft)] border border-[var(--accent)] text-[var(--accent)] px-2 py-0.5 uppercase tracking-wider">
                          {post.level || 'ROOT'}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1">
                          <TerminalSquare size={12} className="text-[var(--accent)]" /> {post.date}
                        </span>
                        <span className="text-xs text-[var(--ink-muted)] flex items-center gap-1">
                          <Clock size={12} /> {post.readingTimeMin}m
                        </span>
                      </div>
                      <h2 className="font-serif text-2xl sm:text-3xl text-[var(--ink)] font-semibold group-hover:text-[var(--accent)] transition-colors">
                        {post.title}
                      </h2>
                    </div>

                    <div className="border-t-2 border-[var(--border-subtle)] pt-4">
                      <p className="text-sm text-[var(--ink-muted)] font-sans line-clamp-2 leading-relaxed">
                        {post.description}
                      </p>
                      <div className="mt-4 text-[11px] font-bold text-[var(--accent)] flex items-center gap-1.5 uppercase tracking-wider">
                        <span>Open Dossier</span>
                        <ArrowUpRight
                          size={14}
                          className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </main>
    );
  }

  // CTF Training Journal (/blog)
  return (
    <main className="min-h-screen bg-transparent text-[var(--ink)] py-8 pb-20 px-5 sm:px-6 font-sans relative z-10">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b-2 border-[var(--border-ink)] font-mono">
          <Link
            href="/"
            className="studio-btn bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white px-4 py-2 text-xs font-bold uppercase tracking-widest flex items-center gap-1.5"
          >
            <ArrowLeft size={14} />
            <span>Quay lại (Home)</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
              className="studio-btn bg-[var(--surface)] px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Search size={12} /> <span>⌘K</span>
            </button>
            <button
              type="button"
              onClick={handleThemeToggle}
              className="studio-btn bg-[var(--surface)] w-9 h-9 flex items-center justify-center text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white cursor-pointer"
              aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            </button>
          </div>
        </div>

        {/* Studio Header */}
        <div className="studio-card p-6 sm:p-8 space-y-3">
          <span className="inline-block font-mono text-[10px] font-bold uppercase tracking-[0.2em] bg-[var(--accent-lime)] text-[#0e0e11] border border-[var(--border-ink)] px-2.5 py-0.5">
            CTF WRITEUPS // FIELD JOURNAL
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[var(--ink)] tracking-tight leading-[1.08]">
            My journey in learning{' '}
            <span className="italic text-[var(--accent)]">CTF and cybersecurity_</span>
          </h1>
          <p className="text-[var(--ink-muted)] font-mono text-xs sm:text-sm">
            Random notes, zero structure / Updated weekly… if I remember 🤡.
          </p>
        </div>

        {/* Sliding Tag Filter + Search */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between font-mono">
          <div className="flex flex-wrap items-center gap-2">
            {allTags.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`relative px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border-2 border-[var(--border-ink)] transition-colors cursor-pointer ${
                    active
                      ? 'text-white'
                      : 'bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ctf-tag-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[var(--accent)] z-0"
                    />
                  )}
                  <span className="relative z-10">
                    {tag === 'ALL' ? `ALL (${posts.length})` : `#${tag}`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 border-2 border-[var(--border-ink)] bg-[var(--surface)] px-3 py-1.5 min-w-[210px] shadow-[3px_3px_0_var(--shadow-ink)] focus-within:border-[var(--accent)]">
            <Search size={13} className="text-[var(--accent)] shrink-0" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search CTF logs..."
              aria-label="Filter CTF posts"
              className="bg-transparent border-0 outline-none text-xs text-[var(--ink)] placeholder:text-[var(--ink-muted)] w-full min-w-0"
            />
          </div>
        </div>

        {/* Focus-Dimming Posts List */}
        <div className="focus-dim-list grid grid-cols-1 gap-5">
          {filteredPosts.map((post) => (
            <Link key={post.slug} href={post.href} className="focus-dim-item block group">
              <div className="studio-card studio-card-interactive p-6 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {post.title}
                  </h2>
                  <span className="text-xs font-mono text-[var(--ink-muted)] whitespace-nowrap shrink-0">
                    [{post.date}] · {post.readingTimeMin}m
                  </span>
                </div>

                <p className="text-[var(--ink-muted)] text-sm leading-relaxed mb-5">
                  {post.description}
                </p>

                <div className="flex items-center justify-between gap-3 flex-wrap font-mono">
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 bg-[var(--surface-2)] text-[var(--accent)] text-[11px] font-bold border border-[var(--border-ink)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)] inline-flex items-center gap-1">
                    Read Log
                    <ArrowUpRight
                      size={13}
                      className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                    />
                  </span>
                </div>
              </div>
            </Link>
          ))}

          {filteredPosts.length === 0 && (
            <div className="studio-card p-8 text-center text-[var(--ink-muted)] font-mono text-xs">
              Chưa có log nào phù hợp với bộ lọc này 🐧
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
