'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Menu,
  MessageSquare,
  Moon,
  Music,
  Search,
  Sparkles,
  Sun,
  Upload,
  VolumeX,
  X,
} from 'lucide-react';
import { getCurrentTheme, toggleThemeWithTransition, type ThemeMode } from '@/lib/theme';
import { triggerAura } from '@/lib/aura';
import { companionAudio, type AudioEngineSnapshot } from '@/lib/companionAudio';
import type { GitHubActivityPayload } from '@/lib/github';
import HeroCollage from '@/components/HeroCollage';
import ProjectShowcaseBento from '@/components/ProjectShowcaseBento';
import LabHeatmap from '@/components/LabHeatmap';
import ChaosManifesto, { type LightboxPayload } from '@/components/ChaosManifesto';
import ChaosLoadingScreen from '@/components/ChaosLoadingScreen';
import CyberSectionReveal from '@/components/CyberSectionReveal';
import CyberCompanion from '@/components/CyberCompanion';

const NAV_LINKS = [
  { id: 'sec-manifesto', label: 'Manifesto & Chaos Pinboard' },
  { id: 'sec-projects', label: 'Projects' },
  { id: 'sec-telemetry', label: 'Activity' },
  { id: 'sec-realities', label: 'Realities' },
  { id: 'sec-connect', label: 'Connect & Companion' },
];

// Đổi ảnh GIF trên headbar Dynamic Island tại đây (đặt file trong public/ hoặc public/images/)
const HEADBAR_GIF_SRC = '/images/9aa35edded370761aff4065510146b56.gif';

function FooterClock() {
  const [clockFormat, setClockFormat] = useState<'dec' | 'bin' | 'hex'>('bin');
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      if (clockFormat === 'bin') {
        setTimeStr(
          `${h.toString(2).padStart(5, '0')}:${m.toString(2).padStart(6, '0')}:${s.toString(2).padStart(6, '0')}`
        );
      } else if (clockFormat === 'hex') {
        setTimeStr(
          `${h.toString(16).padStart(2, '0')}:${m.toString(16).padStart(2, '0')}:${s.toString(16).padStart(2, '0')}`.toUpperCase()
        );
      } else {
        setTimeStr(
          `${h.toString(10).padStart(2, '0')}:${m.toString(10).padStart(2, '0')}:${s.toString(10).padStart(2, '0')}`
        );
      }
    };
    const t = setInterval(updateTime, 1000);
    updateTime();
    return () => clearInterval(t);
  }, [clockFormat]);

  return (
    <button
      type="button"
      className="flex items-center gap-3 cursor-pointer group text-left bg-transparent border-0 p-0"
      onClick={() =>
        setClockFormat((prev) => (prev === 'bin' ? 'hex' : prev === 'hex' ? 'dec' : 'bin'))
      }
    >
      <span className="font-mono text-sm sm:text-base font-black text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors tabular-nums">
        {timeStr || '00:00:00'}
      </span>
      <span className="font-mono text-[9px] text-[var(--ink-muted)] uppercase tracking-widest hidden sm:inline">
        [{clockFormat.toUpperCase()}]
      </span>
    </button>
  );
}

interface HomeClientProps {
  githubData?: GitHubActivityPayload;
}

export default function HomeClient({ githubData }: HomeClientProps) {
  const reduceMotion = useReducedMotion();

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [islandExpanded, setIslandExpanded] = useState(true);
  const [pinnedOpen, setPinnedOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [realitiesOpen, setRealitiesOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<LightboxPayload | null>(null);
  const [isDestructing, setIsDestructing] = useState(false);
  const [audioState, setAudioState] = useState<AudioEngineSnapshot>(() =>
    companionAudio.getSnapshot()
  );

  const navWrapRef = useRef<HTMLElement | null>(null);
  const bgmInputRef = useRef<HTMLInputElement | null>(null);
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const unsub = companionAudio.subscribe(setAudioState);
    companionAudio.initDefaultBgm();

    let pausedByTab = false;
    const onVisChange = () => {
      if (document.hidden && companionAudio.getSnapshot().bgmPlaying) {
        pausedByTab = true;
        companionAudio.pauseBgm(false);
      } else if (!document.hidden && pausedByTab) {
        pausedByTab = false;
        companionAudio.playBgm();
      }
    };
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVisChange);
      companionAudio.dispose();
    };
  }, []);

  useEffect(() => {
    const sync = () => setTheme(getCurrentTheme());
    const raf = requestAnimationFrame(sync);
    window.addEventListener('theme-change', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('theme-change', sync);
    };
  }, []);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (
        (e.key === 'ArrowRight' || e.key === 'ArrowLeft') &&
        lightboxItem.gallery &&
        lightboxItem.gallery.length > 1
      ) {
        const len = lightboxItem.gallery.length;
        const cur = lightboxItem.index ?? 0;
        const nextIdx = e.key === 'ArrowRight' ? (cur + 1) % len : (cur - 1 + len) % len;
        const item = lightboxItem.gallery[nextIdx];
        if (item) {
          setLightboxItem({ ...item, gallery: lightboxItem.gallery, index: nextIdx });
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  // Auto-retract initial hero navbar into sleek Dynamic Island after Chaos Boot (~2.8s total) unless hovered
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!navWrapRef.current?.matches(':hover') && !pinnedOpen && !drawerOpen) {
        setIslandExpanded(false);
      }
    }, 2800);
    return () => clearTimeout(timer);
  }, [pinnedOpen, drawerOpen]);

  // Proximity detection near top edge -> blooms Dynamic Island smoothly open; moving away retracts
  useEffect(() => {
    const scheduleCollapse = () => {
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = setTimeout(() => {
        if (!pinnedOpen && !drawerOpen && !navWrapRef.current?.matches(':hover')) {
          setIslandExpanded(false);
        }
      }, 280);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (e.clientY <= 72) {
        if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
        setIslandExpanded(true);
      } else if (e.clientY > 96) {
        scheduleCollapse();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    };
  }, [pinnedOpen, drawerOpen]);

  // Scroll progress bar tracker for Dynamic Island
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docMax = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.round((y / docMax) * 100)));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen && !lightboxItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setLightboxItem(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen, lightboxItem]);

  useEffect(() => {
    if (!isDestructing) return;
    const timer = setTimeout(() => {
      window.location.href = '/free-cookie?auto=1';
    }, 2400);
    return () => clearTimeout(timer);
  }, [isDestructing]);

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    setPinnedOpen(false);
    setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const handleToggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const next = toggleThemeWithTransition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    const isNowLight = next === 'light';
    triggerAura(
      isNowLight ? -500 : 500,
      isNowLight ? 'Daylight Chaos Canvas ON!' : 'Dark Chaos Constellation ON!',
      isNowLight ? '☀️' : '🌙'
    );
  };

  const showFullIsland = islandExpanded || pinnedOpen || drawerOpen;

  return (
    <>
      <ChaosLoadingScreen />

      {/* ══ CREATIVE AUTO-RETRACTING DYNAMIC ISLAND HEADBAR (🐧 Anchor) ══ */}
      <nav
        ref={navWrapRef}
        aria-label="Primary Dynamic Island navigation"
        onMouseEnter={() => {
          if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
          setIslandExpanded(true);
        }}
        onMouseLeave={() => {
          if (!pinnedOpen && !drawerOpen) {
            collapseTimerRef.current = setTimeout(() => setIslandExpanded(false), 260);
          }
        }}
        onFocusCapture={() => setIslandExpanded(true)}
        className="fixed top-3 left-1/2 -translate-x-1/2 z-[100] max-w-[calc(100vw-1rem)]"
      >
        <motion.div
          layout
          transition={
            reduceMotion
              ? { duration: 0.1 }
              : { type: 'spring', stiffness: 430, damping: 32, mass: 0.85 }
          }
          className={`relative overflow-hidden rounded-full border-2 border-[var(--border-ink)] bg-[var(--surface)]/92 backdrop-blur-md text-[var(--ink)] shadow-[4px_4px_0_var(--shadow-color)] flex items-center ${
            showFullIsland ? 'px-2.5 py-1.5 gap-2.5 sm:gap-3.5' : 'px-3 py-1.5 gap-2.5 cursor-pointer'
          }`}
        >
          {/* Ambient Top Edge Orbital Sweep */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 bottom-0 h-[2px] bg-[var(--accent)]/25 overflow-hidden rounded-full"
          >
            <span
              className="block h-full bg-[var(--accent-lime)] transition-[width] duration-150"
              style={{ width: `${scrollPct}%` }}
            />
          </span>

          <input
            ref={bgmInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const name = companionAudio.setCustomBgmFile(file);
                if (name) {
                  triggerAura(20, `Now Playing: ${name}`, '🎵');
                }
              }
              e.target.value = '';
            }}
          />

          {!showFullIsland ? (
            /* COLLAPSED DYNAMIC ISLAND CAPSULE */
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIslandExpanded(true);
                  setPinnedOpen(true);
                }}
                aria-label="Expand navigation island"
                className="flex items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-widest cursor-pointer bg-transparent border-0 p-0 text-[var(--ink)]"
              >
                <span className="text-sm leading-none select-none" aria-hidden="true">
                  🐧
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-lime)] animate-pulse" />
                <span className="relative h-5 w-11 rounded-full overflow-hidden border border-[var(--border-ink)] bg-[#0b0d15] shrink-0">
                  <Image
                    src={HEADBAR_GIF_SRC}
                    alt="Headbar vibe GIF"
                    width={64}
                    height={36}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                </span>
                {/* Live 3-Bar Signal Waveform */}
                <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                  <span
                    className={`w-[2px] rounded-full ${
                      audioState.bgmPlaying
                        ? 'h-2.5 bg-[var(--accent-pink)] animate-bounce'
                        : 'h-1.5 bg-[var(--accent)] animate-pulse'
                    }`}
                  />
                  <span
                    className={`w-[2px] rounded-full ${
                      audioState.bgmPlaying
                        ? 'h-3 bg-[var(--accent-lime)] animate-pulse'
                        : 'h-3 bg-[var(--accent-pink)] animate-pulse [animation-delay:150ms]'
                    }`}
                  />
                  <span
                    className={`w-[2px] rounded-full ${
                      audioState.bgmPlaying
                        ? 'h-2 bg-[var(--accent)] animate-bounce [animation-delay:150ms]'
                        : 'h-2 bg-[var(--accent-lime)] animate-pulse [animation-delay:300ms]'
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                data-audio-control="true"
                onClick={(e) => {
                  e.stopPropagation();
                  companionAudio.toggleBgm();
                }}
                aria-label={audioState.bgmPlaying ? 'Turn off music' : 'Turn on music'}
                title={
                  audioState.bgmPlaying
                    ? `Playing: ${audioState.bgmLabel} (Click to mute)`
                    : `Play music (${audioState.bgmLabel})`
                }
                className={`w-6 h-6 rounded-full border border-[var(--border-ink)] flex items-center justify-center cursor-pointer transition-colors ${
                  audioState.bgmPlaying
                    ? 'bg-[var(--accent-pink)] text-white'
                    : audioState.awaitingGesture
                      ? 'bg-[var(--accent-lime)] text-[#0e0e11] animate-pulse'
                      : 'bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {audioState.bgmPlaying ? <Music size={11} /> : <VolumeX size={11} />}
              </button>
            </div>
          ) : (
            /* EXPANDED COMMAND ISLAND */
            <>
              <Link
                href="/"
                aria-label="Home"
                title="Home (anphan.lab)"
                className="studio-btn w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] flex items-center justify-center shrink-0 text-base leading-none hover:scale-105"
              >
                <span aria-hidden="true">🐧</span>
              </Link>

              {/* Center Mini Animated GIF Pill */}
              <div className="hidden sm:inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--border-subtle)] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-lime)] animate-pulse ml-0.5" />
                <span className="relative h-7 w-16 rounded-full overflow-hidden border border-[var(--border-ink)] bg-[#0b0d15]">
                  <Image
                    src={HEADBAR_GIF_SRC}
                    alt="Headbar vibe GIF"
                    width={88}
                    height={50}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-audio-control="true"
                  onClick={() => companionAudio.toggleBgm()}
                  className={`studio-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                    audioState.bgmPlaying
                      ? 'bg-[var(--accent-pink)] text-white'
                      : audioState.awaitingGesture
                        ? 'bg-[var(--accent-lime)] text-[#0e0e11] animate-pulse'
                        : 'bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                  aria-label={audioState.bgmPlaying ? 'Turn off music' : 'Turn on music'}
                  title={
                    audioState.bgmPlaying
                      ? `Mute (${audioState.bgmLabel})`
                      : `Play (${audioState.bgmLabel})`
                  }
                >
                  {audioState.bgmPlaying ? (
                    <Music size={15} className="animate-bounce" />
                  ) : (
                    <VolumeX size={15} />
                  )}
                </button>

                <button
                  type="button"
                  data-audio-control="true"
                  onClick={() => bgmInputRef.current?.click()}
                  className={`studio-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                    audioState.isCustomBgm
                      ? 'bg-[var(--accent)] text-white'
                      : 'bg-[var(--surface-2)] text-[var(--ink)] hover:text-[var(--accent-pink)]'
                  }`}
                  aria-label="Add custom song"
                  title={
                    audioState.isCustomBgm
                      ? `Custom: ${audioState.bgmLabel} (Click to change)`
                      : 'Add your own song (.mp3, .wav...)'
                  }
                >
                  <Upload size={14} />
                </button>

                {audioState.isCustomBgm && (
                  <button
                    type="button"
                    data-audio-control="true"
                    onClick={() => companionAudio.resetDefaultBgm()}
                    aria-label="Restore default track"
                    title="Reset to default song"
                    className="w-7 h-7 rounded-full border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--accent-pink)] flex items-center justify-center cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleTheme}
                  className="studio-btn w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                  aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                  title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                >
                  {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                </button>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
                  className="studio-btn w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                  aria-label="Open Quick Jump Search"
                  title="Search (⌘K)"
                >
                  <Search size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => jumpTo('sec-connect')}
                  className="studio-btn w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                  aria-label="Jump to Connect"
                  title="Connect"
                >
                  <MessageSquare size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={drawerOpen}
                  title="Menu"
                  className="studio-btn w-9 h-9 rounded-full bg-[var(--surface-2)] text-[var(--ink)] hover:text-[var(--accent)] flex items-center justify-center cursor-pointer"
                >
                  <Menu size={15} />
                </button>

                {pinnedOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setPinnedOpen(false);
                      setIslandExpanded(false);
                    }}
                    aria-label="Collapse Dynamic Island"
                    title="Collapse Island"
                    className="w-7 h-7 rounded-full border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronUp size={13} />
                  </button>
                )}
              </div>
            </>
          )}
        </motion.div>
      </nav>

      {/* ══ SWISS GRID NAVIGATION DRAWER (Hidden Vault & CTF Logs excluded cleanly) ══ */}
      <AnimatePresence>
        {drawerOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Studio navigation drawer"
            className="fixed inset-0 z-[10020] font-mono"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="absolute top-0 right-0 bottom-0 w-[min(88vw,360px)] bg-[var(--surface)] text-[var(--ink)] border-l-2 border-[var(--border-ink)] shadow-[-8px_0_0_var(--shadow-color)] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b-2 border-[var(--border-ink)]">
                  <span className="text-xs font-black uppercase tracking-widest text-[var(--accent)]">
                    🐧 DIRECTORY
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="studio-btn p-1.5 bg-[var(--surface-2)] text-[var(--ink)] cursor-pointer"
                    aria-label="Close drawer"
                  >
                    <X size={15} />
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {NAV_LINKS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => jumpTo(item.id)}
                      className="studio-btn w-full text-left px-3.5 py-2.5 bg-[var(--surface-2)] text-[var(--ink)] text-xs font-bold uppercase tracking-wider flex items-center justify-between cursor-pointer"
                    >
                      <span>
                        <span className="text-[var(--accent)] mr-2">0{idx + 1}</span>
                        {item.label}
                      </span>
                      <span>↓</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  window.dispatchEvent(new CustomEvent('open-quick-jump'));
                }}
                className="studio-btn mt-6 w-full py-2.5 bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Open Quick Jump (⌘K)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="min-h-[100dvh] relative z-10 overflow-x-clip">
        {/* ══ HERO STAGE (HELLO / WORLD! + Astronaut & Spaceship + Unobstructed ASCII Backdrop) ══ */}
        <HeroCollage />

        {/* ══ MAIN SECTIONS WITH CYBER TELEMETRY SCROLL REVEALS ══ */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 md:px-14 pb-20 space-y-8 sm:space-y-10">
          {/* 01 // MANIFESTO & MULTIVERSE ZERO-G ZONE */}
          <CyberSectionReveal
            id="sec-manifesto"
            kicker="01 // Manifesto"
            variant="boot"
            className="!pt-8 sm:!pt-10 !pb-0"
          >
            <ChaosManifesto onOpenLightbox={setLightboxItem} />
          </CyberSectionReveal>

          {/* 02 // PROJECTS BENTO */}
          <CyberSectionReveal
            id="sec-projects"
            kicker="02 // Projects"
            variant="bento"
            className="!pt-3 sm:!pt-4"
          >
            <ProjectShowcaseBento />
          </CyberSectionReveal>

          {/* 03 // ACTIVITY (GitHub Contributions Live Sync) */}
          <CyberSectionReveal
            id="sec-telemetry"
            kicker="03 // Activity"
            variant="matrix"
          >
            <LabHeatmap initialData={githubData} />
          </CyberSectionReveal>

          {/* 04 // REALITIES (LEGACY PORTALS) */}
          <CyberSectionReveal
            id="sec-realities"
            kicker="04 // Realities"
            variant="portal"
          >
            <div className="studio-card studio-card-interactive p-6 sm:p-7">
              <button
                type="button"
                onClick={() => setRealitiesOpen((v) => !v)}
                className="w-full flex flex-wrap items-center justify-between gap-4 text-left cursor-pointer"
              >
                <div>
                  <h2 className="font-mono text-xl sm:text-2xl font-black uppercase tracking-wider text-[var(--ink)] flex items-center gap-2.5">
                    <Sparkles size={18} className="text-[var(--accent)]" />
                    <span>Select_Environment</span>
                  </h2>
                  <p className="font-mono text-xs text-[var(--ink-muted)] mt-1">
                    Archive snapshots of previous personal site iterations
                  </p>
                </div>
                <span className="studio-btn px-3 py-1.5 bg-[var(--surface-2)] font-mono text-xs font-bold uppercase">
                  {realitiesOpen ? 'Collapse [-]' : 'Deploy [+]'}
                </span>
              </button>

              <AnimatePresence>
                {realitiesOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-6 mt-6 border-t-2 border-[var(--border-subtle)]">
                      {[
                        {
                          id: 'matrix',
                          name: 'THE MATRIX',
                          role: 'CURRENT DOMAIN',
                          img: '/the_matrix.jpg',
                          badge: 'LIVE',
                          link: 'https://kanp9.io.vn/',
                        },
                        {
                          id: 'cybercore',
                          name: 'CYBERCORE OS',
                          role: 'NOSTALGIA SECTOR',
                          img: '/cyber_core.jpg',
                          badge: 'V4',
                          link: 'https://v4.kanp9.io.vn/',
                        },
                      ].map((realm) => (
                        <a
                          key={realm.id}
                          href={realm.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="studio-btn group flex items-center gap-4 p-4 bg-[var(--surface-2)] text-[var(--ink)]"
                        >
                          <div className="relative w-20 h-20 shrink-0 border-2 border-[var(--border-ink)] overflow-hidden bg-[#0e0e11]">
                            <Image
                              src={realm.img}
                              alt={realm.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1 font-mono">
                            <div className="flex items-center gap-2">
                              <span className="px-1.5 py-0.5 bg-[var(--accent-lime)] text-[#0e0e11] border border-[#0e0e11] text-[10px] font-black">
                                {realm.badge}
                              </span>
                              <span className="text-[10px] text-[var(--ink-muted)]">{realm.role}</span>
                            </div>
                            <div className="text-base font-black mt-1 group-hover:text-[var(--accent)] transition-colors">
                              {realm.name}
                            </div>
                          </div>
                          <ArrowUpRight size={16} className="shrink-0 text-[var(--accent)]" />
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </CyberSectionReveal>

          {/* 05 // CONNECT & HARDWARE COMPANION */}
          <CyberSectionReveal
            id="sec-connect"
            kicker="05 // Connect"
            variant="uplink"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <motion.div
                initial={reduceMotion ? false : { opacity: 0.45, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 space-y-6"
              >
                <h2 className="font-sans font-black uppercase tracking-[-0.04em] leading-[0.95] text-[clamp(2.5rem,5.2vw,4.5rem)] text-[var(--ink)]">
                  See ya in the{' '}
                  <span className="inline-block px-2 bg-[var(--accent)] text-white border-2 border-[var(--border-ink)] shadow-[4px_4px_0_var(--shadow-ink)]">
                    next chaos!
                  </span>
                </h2>
                <p className="font-mono text-xs text-[var(--ink-muted)] tracking-widest uppercase">
                  DRAG · YEET · ♪ MOD
                </p>

                <div className="flex flex-wrap gap-3 font-mono text-xs font-bold uppercase">
                  <a
                    href="mailto:an0915129080@gmail.com"
                    className="peel-sticker studio-btn px-4 py-2.5 bg-[var(--surface)] text-[var(--ink)]"
                  >
                    Email
                  </a>
                  <a
                    href="https://github.com/anphan991"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="peel-sticker studio-btn px-4 py-2.5 bg-[var(--surface)] text-[var(--ink)]"
                  >
                    GitHub ↗
                  </a>
                  <a
                    href="https://x.com/TezD991"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="peel-sticker studio-btn px-4 py-2.5 bg-[var(--surface)] text-[var(--ink)]"
                  >
                    X / Twitter ↗
                  </a>
                </div>
              </motion.div>

              <motion.div
                initial={reduceMotion ? false : { opacity: 0.45, y: 18, scale: 0.985 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.08 }}
                transition={{ duration: 0.54, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7 flex justify-center w-full"
              >
                <CyberCompanion />
              </motion.div>
            </div>
          </CyberSectionReveal>
        </div>

        {/* ══ SLIM COMPACT FOOTER ══ */}
        <footer className="py-3.5 sm:py-4 pl-4 sm:pl-8 pr-24 sm:pr-28 border-t-2 border-[var(--border-ink)] bg-[var(--surface)] relative z-10">
          <div className="max-w-[1360px] mx-auto flex flex-wrap justify-between items-center gap-3">
            <FooterClock />

            <button
              type="button"
              onClick={() => {
                window.dispatchEvent(new CustomEvent('companion-signal', { detail: { type: 'wipe-init' } }));
                setIsDestructing(true);
              }}
              className="studio-btn flex items-center gap-2 px-3 py-1.5 bg-[var(--surface-2)] text-[var(--ink)] hover:bg-red-500 hover:text-white font-mono text-[10px] font-bold uppercase tracking-wider cursor-pointer"
            >
              <span className="text-red-500 font-black">!</span>
              <span>execute(wipe_data.sh)</span>
            </button>
          </div>
        </footer>

        {/* ══ POLAROID LIGHTBOX MODAL ══ */}
        <AnimatePresence>
          {lightboxItem && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.caption}
              className="fixed inset-0 z-[10030] flex items-center justify-center p-4 font-mono"
            >
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setLightboxItem(null)}
                className="absolute inset-0 bg-black/75 backdrop-blur-xs"
              />
              <motion.div
                initial={{ scale: 0.92, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                className="relative z-10 max-w-xl w-full bg-[var(--surface)] border-2 border-[var(--border-ink)] shadow-[8px_8px_0_var(--shadow-color)] p-4 sm:p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-[var(--border-ink)]">
                  <span className="text-xs font-black text-[var(--ink)]">{lightboxItem.caption}</span>
                  <div className="flex items-center gap-1.5">
                    {lightboxItem.gallery && lightboxItem.gallery.length > 1 && (
                      <>
                        <button
                          type="button"
                          aria-label="Previous image"
                          onClick={() => {
                            const g = lightboxItem.gallery!;
                            const nextIdx = ((lightboxItem.index ?? 0) - 1 + g.length) % g.length;
                            setLightboxItem({ ...g[nextIdx], gallery: g, index: nextIdx });
                          }}
                          className="studio-btn p-1 bg-[var(--surface-2)] text-[var(--ink)] cursor-pointer"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="Next image"
                          onClick={() => {
                            const g = lightboxItem.gallery!;
                            const nextIdx = ((lightboxItem.index ?? 0) + 1) % g.length;
                            setLightboxItem({ ...g[nextIdx], gallery: g, index: nextIdx });
                          }}
                          className="studio-btn p-1 bg-[var(--surface-2)] text-[var(--ink)] cursor-pointer"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setLightboxItem(null)}
                      className="studio-btn px-2 py-0.5 bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                    >
                      ESC
                    </button>
                  </div>
                </div>
                <div className="relative w-full h-[58vh] bg-[#0e0e11] border border-[var(--border-ink)]">
                  <Image
                    src={lightboxItem.src}
                    alt={lightboxItem.caption}
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 600px, 95vw"
                    className="object-contain"
                  />
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ══ SELF DESTRUCT OVERLAY ══ */}
        <AnimatePresence>
          {isDestructing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[10050] bg-red-600/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
            >
              <motion.h1
                animate={{ x: [-4, 4, -4, 4, 0], scale: [1, 1.03, 1] }}
                transition={{ repeat: Infinity, duration: 0.2 }}
                className="text-4xl sm:text-6xl md:text-8xl font-mono font-black text-white tracking-widest uppercase drop-shadow-[0_0_20px_rgba(255,0,0,1)]"
              >
                SYSTEM_FAILURE
              </motion.h1>
              <motion.p
                animate={{ opacity: [1, 0, 1] }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                className="text-red-300 mt-4 font-mono text-xs sm:text-sm md:text-xl tracking-[0.25em] uppercase bg-black/60 px-4 py-2"
              >
                Initiating Critical Wipe...
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
