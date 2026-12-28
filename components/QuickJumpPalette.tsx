'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight, SunMoon, Gamepad2 } from 'lucide-react';
import type { SearchIndexItem } from '@/lib/content-types';
import { toggleThemeWithTransition } from '@/lib/theme';

interface QuickJumpPaletteProps {
  items: SearchIndexItem[];
}

interface PaletteEntry {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  tags: string[];
  href?: string;
  action?: () => void;
}

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

export default function QuickJumpPalette({ items }: QuickJumpPaletteProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    const onOpenCustom = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-quick-jump', onOpenCustom);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-quick-jump', onOpenCustom);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const quickActions = useMemo<PaletteEntry[]>(
    () => [
      {
        id: 'cmd-theme',
        title: 'Toggle Theme (Dark Obsidian <-> Warm Parchment)',
        subtitle: 'Trigger circular View Transition across page & 3D scene',
        group: 'Commands',
        tags: ['theme', 'light', 'dark', 'flashbang', 'mode'],
        action: () => {
          toggleThemeWithTransition();
          setOpen(false);
        },
      },
      {
        id: 'cmd-arcade',
        title: 'Toggle ADHD Arcade PiP (Alt+B)',
        subtitle: 'Open Subway, Flappy, Crush, Gacha & DVD sandbox',
        group: 'Commands',
        tags: ['arcade', 'brainrot', 'game', 'gacha'],
        action: () => {
          window.dispatchEvent(new CustomEvent('toggle-brainrot'));
          setOpen(false);
        },
      },
    ],
    []
  );

  const allEntries = useMemo<PaletteEntry[]>(
    () => [
      ...items.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        group: item.group,
        tags: item.tags,
        href: item.href,
      })),
      ...quickActions,
    ],
    [items, quickActions]
  );

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return allEntries;
    const tokens = q.split(/\s+/).filter(Boolean);
    return allEntries.filter((entry) => {
      let decodedHref = entry.href ?? '';
      try {
        decodedHref = decodeURIComponent(decodedHref);
      } catch {
        // ignore
      }
      const hay = normalizeText(
        `${entry.title} ${entry.subtitle} ${entry.group} ${entry.tags.join(' ')} ${decodedHref}`
      );
      return tokens.every((t) => hay.includes(t));
    });
  }, [allEntries, query]);

  const safeIdx = filtered.length === 0 ? 0 : Math.min(activeIndex, filtered.length - 1);

  const execute = (entry: PaletteEntry) => {
    if (entry.action) {
      entry.action();
      return;
    }
    if (entry.href) {
      setOpen(false);
      setQuery('');
      if (entry.href.startsWith('/#') && window.location.pathname === '/') {
        const targetId = entry.href.slice(2);
        document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
      } else {
        router.push(entry.href);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown' && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (e.key === 'ArrowUp' && filtered.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filtered[safeIdx];
      if (target) execute(target);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick Jump Command Palette"
          onKeyDown={handleKeyDown}
          className="fixed inset-0 z-[10050] flex items-start justify-center pt-[10vh] px-4 font-mono"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/72 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.19, 1, 0.22, 1] }}
            className="relative z-10 w-full max-w-2xl bg-[var(--surface)] text-[var(--ink)] border-2 border-[var(--border-ink)] shadow-[8px_8px_0_var(--shadow-color)] flex flex-col max-h-[75dvh] overflow-hidden"
          >
            {/* Header Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 bg-[var(--surface-2)] border-b-2 border-[var(--border-ink)]">
              <Search size={16} className="text-[var(--accent)] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Quick jump: Wazuh, PKI, RFID, FallGuard, Malware, Auth, Theme..."
                aria-label="Search site routes and sections"
                className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setActiveIndex(0);
                    inputRef.current?.focus();
                  }}
                  className="text-[var(--ink-muted)] hover:text-[var(--ink)] p-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={14} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-2 py-0.5 border border-[var(--border-ink)] bg-[var(--surface)] text-[10px] text-[var(--ink)] font-bold cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Results */}
            <div className="overflow-y-auto p-2 space-y-1 scrollbar-thin">
              {filtered.length === 0 ? (
                <div className="py-12 px-4 text-center space-y-1.5">
                  <p className="text-sm text-[var(--ink)] font-bold uppercase tracking-wider">
                    NO_MATCHES_FOUND
                  </p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    Try &ldquo;Wazuh&rdquo;, &ldquo;RFID&rdquo;, &ldquo;PKI&rdquo;, &ldquo;Malicious&rdquo;, or &ldquo;Theme&rdquo;.
                  </p>
                </div>
              ) : (
                filtered.map((entry, idx) => {
                  const isActive = idx === safeIdx;
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => execute(entry)}
                      className={`w-full text-left px-3.5 py-2.5 border-2 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        isActive
                          ? 'bg-[var(--accent)] border-[var(--border-ink)] text-white shadow-[3px_3px_0_var(--shadow-ink)]'
                          : 'bg-transparent border-transparent text-[var(--ink)] hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {entry.id === 'cmd-theme' && (
                            <SunMoon size={13} className={isActive ? 'text-white shrink-0' : 'text-[var(--accent)] shrink-0'} />
                          )}
                          {entry.id === 'cmd-arcade' && (
                            <Gamepad2 size={13} className={isActive ? 'text-white shrink-0' : 'text-[var(--accent)] shrink-0'} />
                          )}
                          <span className="text-xs sm:text-sm font-bold truncate">
                            {entry.title}
                          </span>
                          <span
                            className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 border shrink-0 ${
                              isActive
                                ? 'border-white/40 bg-black/20 text-white'
                                : 'border-[var(--border-ink)] bg-[var(--surface-2)] text-[var(--accent)]'
                            }`}
                          >
                            {entry.group}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] font-sans line-clamp-1 mt-0.5 ${
                            isActive ? 'text-white/85' : 'text-[var(--ink-muted)]'
                          }`}
                        >
                          {entry.subtitle}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={14}
                        className={`shrink-0 ${isActive ? 'text-white' : 'text-[var(--ink-muted)]'}`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 bg-[var(--surface-2)] border-t-2 border-[var(--border-ink)] flex items-center justify-between text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              <span>↑↓ Navigate · ↵ Open · ESC Close</span>
              <span className="font-bold text-[var(--ink)]">{filtered.length} ENTRIES</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
