'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { CyberComet, CyberSatellite, CyberSaturn } from '@/components/CosmicFleetModels';
import {
  CyberCowUfo,
  CyberEyeballDrone,
  CyberMultiversePortal,
  CyberPizzaSlice,
  CyberRubberDuck,
} from '@/components/MultiverseModels';

export interface LightboxPayload {
  src: string;
  caption: string;
  gallery?: { src: string; caption: string }[];
  index?: number;
}

interface ChaosManifestoProps {
  onOpenLightbox: (item: LightboxPayload) => void;
}

const SCRAMBLE_HEADLINES = [
  { top: 'WADA', bottom: 'HELL' },
  { top: 'ANPHAN', bottom: '// 991' },
  { top: 'SUCH A YAPPER', bottom: 'I AM' },
];

const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#@$%';

const RUNAWAY_TAUNTS = [
  'Hire Me?',
  'Nope 🐧',
  'Too Slow!',
  '+420ms Jitter',
  'Nice Try!',
  'Catch Me!',
];

type FrameShape = 'tape' | 'blob' | 'glitch' | 'stamp';

interface ChaosFrame {
  id: string;
  src: string;
  shape: FrameShape;
  staggerClass: string;
  sizeClass: string;
  tilt: number;
  accent: string;
}

const INITIAL_FRAMES: ChaosFrame[] = [
  {
    id: 'p1',
    src: '/P1.jpg',
    shape: 'tape',
    staggerClass: 'md:-translate-y-3',
    sizeClass: 'max-w-[144px] sm:max-w-[162px] md:max-w-[178px]',
    tilt: -5.2,
    accent: '#ff3b8b',
  },
  {
    id: 'p2',
    src: '/P2.jpg',
    shape: 'blob',
    staggerClass: 'md:translate-y-5',
    sizeClass: 'max-w-[144px] sm:max-w-[162px] md:max-w-[178px]',
    tilt: 4.5,
    accent: '#b8ff3b',
  },
  {
    id: 'p3',
    src: '/P3.jpg',
    shape: 'glitch',
    staggerClass: 'md:-translate-y-4',
    sizeClass: 'max-w-[144px] sm:max-w-[162px] md:max-w-[178px]',
    tilt: -3.2,
    accent: '#408cff',
  },
  {
    id: 'p4',
    src: '/P4.jpg',
    shape: 'stamp',
    staggerClass: 'md:translate-y-4',
    sizeClass: 'max-w-[144px] sm:max-w-[162px] md:max-w-[178px]',
    tilt: 5.4,
    accent: '#f2bf1d',
  },
  {
    id: 'm1',
    src: '/meme1.jpg',
    shape: 'tape',
    staggerClass: 'md:translate-y-1',
    sizeClass: 'max-w-[138px] sm:max-w-[154px] md:max-w-[168px]',
    tilt: -4.4,
    accent: '#38bdf8',
  },
  {
    id: 'm4',
    src: '/meme4.jpg',
    shape: 'stamp',
    staggerClass: 'md:-translate-y-1',
    sizeClass: 'max-w-[160px] sm:max-w-[180px] md:max-w-[198px]',
    tilt: 4.2,
    accent: '#ff3b8b',
  },
];

const CHAOS_DOODLES = [
  { id: 'd1', text: '(ノ°∀°)ノ', left: '14%', top: '4%', rotate: -11, tone: 'bg-[var(--accent-pink)] text-white' },
  { id: 'd2', text: '991', left: '43%', top: '52%', rotate: 7, tone: 'bg-[var(--accent-lime)] text-[#0e0e11]' },
  { id: 'd3', text: '¯\\_(ツ)_/¯', left: '68%', top: '4%', rotate: 9, tone: 'bg-[var(--accent)] text-white' },
  { id: 'd4', text: '?!?', left: '89%', top: '34%', rotate: -14, tone: 'bg-[var(--accent-amber)] text-[#0e0e11]' },
];

const MULTIVERSE_ORBITS_CSS = `
  .mv-lane {
    position: absolute;
    left: 0;
    width: fit-content;
    pointer-events: none;
    will-change: transform;
  }
  .mv-lane.is-paused {
    animation-play-state: paused !important;
  }
  @keyframes mvRtlSlow {
    0% { transform: translate3d(calc(100vw + 110px), -14px, 0); }
    50% { transform: translate3d(48vw, 22px, 0); }
    100% { transform: translate3d(calc(-100% - 110px), -10px, 0); }
  }
  .mv-rtl-cow { animation: mvRtlSlow 34s linear infinite; }

  @keyframes mvZigZagRtl {
    0% { transform: translate3d(calc(100vw + 90px), -55px, 0); }
    20% { transform: translate3d(76vw, 68px, 0); }
    40% { transform: translate3d(52vw, -60px, 0); }
    60% { transform: translate3d(28vw, 72px, 0); }
    80% { transform: translate3d(6vw, -55px, 0); }
    100% { transform: translate3d(calc(-100% - 90px), 52px, 0); }
  }
  .mv-zigzag-rtl { animation: mvZigZagRtl 21s linear infinite; }

  @keyframes mvSteepBlTr {
    0% { transform: translate3d(calc(-100% - 90px), 130px, 0) rotate(-18deg); }
    100% { transform: translate3d(calc(100vw + 90px), -150px, 0) rotate(-18deg); }
  }
  .mv-steep-bltr { animation: mvSteepBlTr 18s linear infinite; }

  @keyframes mvSteepTlBr {
    0% { transform: translate3d(calc(-100% - 90px), -130px, 0) rotate(16deg); }
    100% { transform: translate3d(calc(100vw + 90px), 145px, 0) rotate(16deg); }
  }
  .mv-steep-tlbr { animation: mvSteepTlBr 25s linear infinite; }

  @keyframes mvFastDiag {
    0% { transform: translate3d(calc(-100% - 100px), 95px, 0) rotate(-15deg); }
    100% { transform: translate3d(calc(100vw + 100px), -110px, 0) rotate(-15deg); }
  }
  .mv-fast-diag { animation: mvFastDiag 14.5s linear infinite; }

  @keyframes mvDiagRtl {
    0% { transform: translate3d(calc(100vw + 90px), -45px, 0); }
    100% { transform: translate3d(calc(-100% - 90px), 78px, 0); }
  }
  .mv-diag-rtl { animation: mvDiagRtl 31s linear infinite; }

  @keyframes mvSineRtl {
    0% { transform: translate3d(calc(100vw + 90px), 0px, 0); }
    25% { transform: translate3d(70vw, -42px, 0); }
    50% { transform: translate3d(42vw, 36px, 0); }
    75% { transform: translate3d(14vw, -36px, 0); }
    100% { transform: translate3d(calc(-100% - 90px), 14px, 0); }
  }
  .mv-sine-rtl { animation: mvSineRtl 38s linear infinite; }

  @keyframes mvFigure8 {
    0% { transform: translate3d(10vw, 0px, 0); }
    25% { transform: translate3d(44vw, -66px, 0); }
    50% { transform: translate3d(76vw, 0px, 0); }
    75% { transform: translate3d(44vw, 66px, 0); }
    100% { transform: translate3d(10vw, 0px, 0); }
  }
  .mv-figure8 { animation: mvFigure8 28s ease-in-out infinite; }

  @media (prefers-reduced-motion: reduce) {
    .mv-lane { animation: none !important; }
  }
`;

export default function ChaosManifesto({ onOpenLightbox }: ChaosManifestoProps) {
  const reduceMotion = useReducedMotion();

  const [headlineIdx, setHeadlineIdx] = useState(0);
  const [displayBottom, setDisplayBottom] = useState(SCRAMBLE_HEADLINES[0].bottom);
  const [bsodCount, setBsodCount] = useState(0);
  const [bsodActive, setBsodActive] = useState(false);
  const [runawayPos, setRunawayPos] = useState({ x: 0, y: 0, rot: 0 });
  const [evadeCount, setEvadeCount] = useState(0);

  const [topZId, setTopZId] = useState<string>('p2');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [doodleSpins, setDoodleSpins] = useState<Record<string, number>>({});
  const [cowPaused, setCowPaused] = useState(false);
  const [pizzaPaused, setPizzaPaused] = useState(false);
  const [eyePaused, setEyePaused] = useState(false);
  const [duckPaused, setDuckPaused] = useState(false);
  const [portalPaused, setPortalPaused] = useState(false);
  const [satPaused, setSatPaused] = useState(false);
  const [cometPaused, setCometPaused] = useState(false);
  const [saturnPaused, setSaturnPaused] = useState(false);
  const didDragRef = useRef(false);

  // Scramble decode headline when clicked
  useEffect(() => {
    const target = SCRAMBLE_HEADLINES[headlineIdx].bottom;
    if (reduceMotion) return;

    let frame = 0;
    const id = setInterval(() => {
      frame += 0.45;
      const next = target
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ' ';
          if (idx < frame) return target[idx];
          return SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        })
        .join('');
      setDisplayBottom(next);
      if (frame >= target.length) {
        setDisplayBottom(target);
        clearInterval(id);
      }
    }, 32);

    return () => clearInterval(id);
  }, [headlineIdx, reduceMotion]);

  const handleCycleHeadline = () => {
    const nextIdx = (headlineIdx + 1) % SCRAMBLE_HEADLINES.length;
    setHeadlineIdx(nextIdx);
    setDisplayBottom(SCRAMBLE_HEADLINES[nextIdx].bottom);
  };

  const handleHireHover = () => {
    const span = typeof window !== 'undefined' && window.innerWidth < 640 ? 95 : 230;
    setEvadeCount((c) => c + 1);
    setRunawayPos({
      x: (Math.random() - 0.5) * span,
      y: (Math.random() - 0.5) * Math.min(140, span),
      rot: Math.round((Math.random() - 0.5) * 24),
    });
    window.dispatchEvent(new CustomEvent('companion-signal', { detail: { type: 'hire-evade' } }));
  };

  const openFrameLightbox = (idx: number) => {
    const gallery = INITIAL_FRAMES.map((c, i) => ({
      src: c.src,
      caption: `0${i + 1} / 0${INITIAL_FRAMES.length}`,
    }));
    const target = gallery[idx] ?? gallery[0];
    if (!target) return;
    onOpenLightbox({
      src: target.src,
      caption: target.caption,
      gallery,
      index: idx,
    });
  };

  const activeHeadline = SCRAMBLE_HEADLINES[headlineIdx];
  const hireLabel = RUNAWAY_TAUNTS[evadeCount % RUNAWAY_TAUNTS.length];

  const renderZeroGCard = (card: ChaosFrame, idx: number) => {
    const isFocused = hoveredId === card.id;
    const isDimmed = hoveredId !== null && !isFocused;

    const shapeFrameClass =
      card.shape === 'blob'
        ? 'rounded-3xl hover:rounded-[2.2rem] bg-[var(--accent-lime)] p-1.5 border-2 border-[#0e0e11]'
        : card.shape === 'glitch'
          ? 'bg-[#080a12] p-1.5 border-2 border-[#38BDF8]'
          : card.shape === 'stamp'
            ? 'bg-white dark:bg-[#14192d] p-1.5 border-2 border-[var(--border-ink)] outline-dashed outline-2 outline-[var(--accent-amber)] outline-offset-4'
            : 'bg-white dark:bg-[#14192d] p-1.5 border-2 border-[var(--border-ink)]';

    const activeShadow = isFocused ? `7px 7px 0 ${card.accent}` : `4px 4px 0 ${card.accent}`;

    return (
      <motion.div
        key={card.id}
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 20 }}
        onPointerDown={() => setTopZId(card.id)}
        onDragStart={() => {
          didDragRef.current = true;
        }}
        onDragEnd={() => {
          setTimeout(() => {
            didDragRef.current = false;
          }, 120);
        }}
        initial={reduceMotion ? false : { opacity: 0.4, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        whileHover={
          reduceMotion
            ? undefined
            : {
                scale: 1.07,
                y: -8,
                zIndex: 25,
              }
        }
        whileDrag={{ scale: 1.09, zIndex: 28, cursor: 'grabbing' }}
        viewport={{ once: false, amount: 0.08 }}
        animate={
          reduceMotion
            ? { opacity: isDimmed ? 0.65 : 1 }
            : {
                y: [0, idx % 2 === 0 ? -14 : 12, idx % 2 === 0 ? 6 : -8, 0],
                rotate: [card.tilt - 1.8, card.tilt + 1.8, card.tilt - 1.8],
                opacity: isDimmed ? 0.62 : 1,
              }
        }
        transition={{
          y: { duration: 8.6 + idx * 1.05, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 9.8 + idx * 1.1, repeat: Infinity, ease: 'easeInOut' },
          opacity: { duration: 0.25 },
        }}
        onMouseEnter={() => setHoveredId(card.id)}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => {
          if (didDragRef.current) return;
          openFrameLightbox(idx);
        }}
        role="button"
        tabIndex={0}
        aria-label={`Inspect chaos frame 0${idx + 1}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openFrameLightbox(idx);
          }
        }}
        style={{
          zIndex: topZId === card.id ? 24 : 16 + idx,
          boxShadow: activeShadow,
        }}
        className={`group relative w-full ${card.sizeClass} cursor-grab select-none touch-none transition-[box-shadow,border-radius] duration-200 ${card.staggerClass} ${shapeFrameClass}`}
      >
        {card.shape === 'tape' && (
          <>
            <span
              aria-hidden="true"
              className="absolute -top-2 -left-2.5 w-10 h-3.5 bg-[var(--accent-pink)] border border-[#0e0e11] -rotate-12 z-20 opacity-95 pointer-events-none"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-2 -right-2.5 w-8 h-3 bg-[var(--accent-pink)] border border-[#0e0e11] rotate-12 z-20 opacity-95 pointer-events-none"
            />
          </>
        )}

        {card.shape === 'blob' && (
          <span
            aria-hidden="true"
            className="absolute -top-2 right-2 px-1.5 py-0.5 bg-[#0e0e11] text-[var(--accent-lime)] font-mono text-[9px] font-black border border-[var(--accent-lime)] rotate-12 z-20 pointer-events-none"
          >
            ✦
          </span>
        )}

        {card.shape === 'stamp' && (
          <span
            aria-hidden="true"
            className="absolute -top-2.5 right-2.5 px-1.5 py-0.5 bg-[var(--accent-amber)] text-[#0e0e11] border border-[#0e0e11] font-mono text-[9px] font-black rotate-6 z-20 pointer-events-none"
          >
            ★
          </span>
        )}

        {/* Natural-Aspect Uncropped Photo Surface */}
        <div
          className={`relative w-full bg-[#090b14] overflow-hidden border border-[#0e0e11]/80 ${
            card.shape === 'blob' ? 'rounded-2xl' : ''
          }`}
        >
          <Image
            src={card.src}
            alt={`Zero gravity snapshot 0${idx + 1}`}
            width={480}
            height={600}
            unoptimized
            style={{ width: '100%', height: 'auto' }}
            className="block group-hover:scale-105 transition-transform duration-300 pointer-events-none"
          />
          {card.shape === 'glitch' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 crt-scanlines opacity-30"
            />
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="space-y-9 w-full">
      {/* Expansive Viewport-Balanced Manifesto Frame */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0.45, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.06 }}
        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
        className="studio-card overflow-visible relative transition-all duration-300 lg:min-h-[580px] flex flex-col justify-between"
      >
        {/* Top Kinetic Hazard Tape Bar */}
        <div className="border-b-2 border-[var(--border-ink)] bg-[var(--ink)] text-[var(--bg)] py-1.5 overflow-hidden font-mono text-[10px] font-black uppercase tracking-[0.2em]">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 px-3 shrink-0">
                <span className="text-[var(--accent-lime)] dark:text-[#4f46e5]">
                  {'//'} MANIFESTO.SH
                </span>
                <span>0 DAYS SINCE LAST SEGFAULT</span>
                <span>✦</span>
                <span>BUILT WITH COFFEE &amp; CTRL+V</span>
                <span>✦</span>
                <span>IF IT COMPILES DO NOT TOUCH IT</span>
                <span>✦</span>
                <span>DELULU == SOLULU</span>
                <span>✦</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 sm:p-8 lg:p-10 flex-1 flex flex-col justify-between gap-7 relative">
          {/* Row 1: Compact Status Chips (CHAOS MODE removed as requested) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] font-bold uppercase tracking-widest">
              <span className="px-3 py-1 bg-[var(--surface-2)] border border-[var(--border-ink)] text-[var(--ink)] -rotate-1">
                Copy-Paste Architect
              </span>

              <button
                type="button"
                onClick={() => {
                  const next = bsodCount + 1;
                  setBsodCount(next);
                  if (next >= 5) {
                    setBsodActive(true);
                    setBsodCount(0);
                  }
                }}
                className={`px-3 py-1 border border-[var(--border-ink)] cursor-pointer transition-colors rotate-1 ${
                  bsodActive
                    ? 'bg-red-500 text-white'
                    : 'bg-[var(--accent-lime)] text-[#0e0e11] hover:opacity-90'
                }`}
                title="Click 5 times for kernel panic"
              >
                {bsodActive ? 'ERROR: 418' : 'nonchaloir'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest">
              <span className="px-3 py-1 bg-[var(--surface-2)] border border-[var(--border-ink)] text-[var(--soc-ink)] inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--soc-ink)] animate-pulse" />
                SYS: ONLINE
              </span>
              <span className="px-3 py-1 bg-[var(--surface-2)] border border-[var(--border-ink)] text-[var(--ink-muted)]">
                CAFFEINE: 99%
              </span>
              <span className="px-3 py-1 bg-[var(--surface-2)] border border-[var(--border-ink)] text-[var(--ink-muted)]">
                SLEEP: DEPRIVED
              </span>
            </div>
          </div>

          {bsodActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3 bg-[#1d4ed8] text-white border-2 border-[#0e0e11] shadow-[4px_4px_0_#0e0e11] font-mono text-xs flex flex-wrap items-center justify-between gap-2"
            >
              <span>:( SYSTEM_CRASH — Exception 0E at 0xDEADBEEF. Overthought too many syscalls.</span>
              <button
                type="button"
                onClick={() => setBsodActive(false)}
                className="px-2.5 py-0.5 bg-white text-[#0e0e11] font-bold uppercase cursor-pointer border border-[#0e0e11] inline-flex items-center gap-1"
              >
                <RotateCcw size={11} />
                <span>Reboot</span>
              </button>
            </motion.div>
          )}

          {/* Row 2: Generous BREAK & BUILD Card + InfoSec Student (separated line-by-line) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-4 relative">
              <motion.div
                aria-hidden="true"
                animate={reduceMotion ? undefined : { rotate: [0, 14, -8, 0], scale: [1, 1.06, 1] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="hidden sm:flex items-center justify-center w-9 h-9 bg-[var(--accent-amber)] text-[#0e0e11] border-2 border-[#0e0e11] shadow-[2px_2px_0_#0e0e11] font-mono font-black text-base absolute -top-3.5 -left-2.5 z-20 select-none"
              >
                ✦
              </motion.div>

              <button
                type="button"
                onClick={handleCycleHeadline}
                title="Click to scramble & cycle"
                className="group relative w-full text-left block bg-[#0e0e11] dark:bg-[#f5f6fa] text-white dark:text-[#0e0e11] border-2 border-[var(--border-ink)] shadow-[6px_6px_0_var(--shadow-color)] px-6 py-5 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:-rotate-1"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] opacity-65 tracking-widest uppercase mb-2 pl-0 sm:pl-4">
                  <span>[00 // MANIFESTO]</span>
                  <span>SCRAMBLE ↻</span>
                </div>
                <div className="font-sans font-black uppercase tracking-[-0.04em] leading-[0.88] text-4xl sm:text-[2.75rem] select-none">
                  <span className="block">{activeHeadline.top}</span>
                  <span className="block text-[var(--accent-lime)] dark:text-[#4f46e5]">
                    {displayBottom}
                  </span>
                </div>
              </button>
            </div>

            <div className="lg:col-span-8 space-y-2.5">
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[var(--ink)] leading-[1.04] tracking-tight">
                InfoSec Student
              </h2>

              <p className="font-serif italic text-2xl sm:text-[1.7rem] text-[var(--accent)] leading-snug">
                Please excuse me for being weird.
              </p>

              <div className="font-mono text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed space-y-1 pt-1">
                <p>Я не знаю почему это работает, но не трогай.</p>
                <p>Сделано для ПК — мобилка это побочный квест.</p>
              </div>
            </div>
          </div>

          {/* Row 3: Proportional Viewport-Filling 3-Zone Collage */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-6 border-t border-[var(--border-subtle)]">
            {/* Left: Tilted Nonchalant Frame */}
            <div className="lg:col-span-3 flex justify-center lg:justify-start order-2 lg:order-1">
              <motion.button
                type="button"
                whileHover={{ rotate: 0, scale: 1.04, y: -3 }}
                whileTap={{ scale: 0.97 }}
                initial={{ rotate: -2 }}
                transition={{ type: 'spring' }}
                onClick={() =>
                  onOpenLightbox({
                    src: '/meme5.jpg',
                    caption: 'Peak nonchalant // SLEEP: DEPRIVED',
                  })
                }
                className="relative group block w-full max-w-[195px] bg-white border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--shadow-color)] p-2 pb-2.5 cursor-pointer text-left"
                aria-label="Inspect Peak nonchalant meme"
              >
                <span className="absolute -top-2.5 left-2.5 px-2 py-0.5 bg-[var(--accent-lime)] text-[#0e0e11] border border-[#0e0e11] font-mono text-[9px] font-black uppercase -rotate-2 z-10">
                  CERTIFIED_CHILL
                </span>
                <div className="relative aspect-square w-full border border-[#0e0e11] overflow-hidden">
                  <Image
                    src="/meme5.jpg"
                    alt="Peak nonchalant"
                    fill
                    sizes="195px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <span className="mt-1.5 block font-mono text-[10px] font-bold text-[#0e0e11] truncate">
                  PRAYING IT COMPILES.JPG
                </span>
              </motion.button>
            </div>

            {/* Center: Expansive Pull-Quote + Runaway CTA */}
            <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
              <div className="relative p-5 sm:p-6 bg-[var(--surface-2)] border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--shadow-ink)] -rotate-[0.5deg] hover:rotate-0 transition-transform">
                <Sparkles
                  size={16}
                  className="text-[var(--accent-amber)] absolute -top-2.5 -right-2.5 fill-current"
                />
                <blockquote className="font-serif italic text-2xl sm:text-[1.75rem] text-[var(--ink)] leading-snug">
                  &ldquo;- May all your{' '}
                  <span className="bg-[var(--accent)] text-white px-1.5 not-italic font-mono text-[0.72em] font-black uppercase">
                    delulu
                  </span>{' '}
                  come{' '}
                  <span className="underline decoration-[var(--accent-pink)] decoration-2 underline-offset-4">
                    trululu
                  </span>{' '}
                  cuz being delulu is the solulu -&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <motion.button
                  type="button"
                  onMouseEnter={handleHireHover}
                  onMouseLeave={() => setRunawayPos({ x: 0, y: 0, rot: 0 })}
                  onClick={() => {
                    alert('Caught me! 🐧 GG nice reflexes');
                  }}
                  animate={{ x: runawayPos.x, y: runawayPos.y, rotate: runawayPos.rot }}
                  transition={{ type: 'spring', stiffness: 420, damping: 14 }}
                  className="studio-btn px-6 py-2.5 bg-[var(--accent-pink)] text-white font-mono text-xs font-black uppercase tracking-widest cursor-pointer relative z-30"
                >
                  {hireLabel}
                </motion.button>

                <span className="font-mono text-[11px] text-[var(--ink-muted)] uppercase tracking-wider">
                  {evadeCount > 0 ? `Dodged ${evadeCount}x` : 'Hover to test reflexes'}
                </span>
              </div>
            </div>

            {/* Right: Expanded Thinking Monkey + Lao Tzu Caption */}
            <div className="lg:col-span-4 order-3 flex flex-col items-center lg:items-end space-y-2.5">
              <motion.button
                type="button"
                whileHover={{ rotate: 0, scale: 1.04, y: -3 }}
                whileTap={{ scale: 0.97 }}
                initial={{ rotate: 1.5 }}
                transition={{ type: 'spring' }}
                onClick={() =>
                  onOpenLightbox({
                    src: '/pic2.jpg',
                    caption: "THE ENEMY CANNOT KNOW YOUR NEXT MOVE — Lao Tzu didn't say that",
                  })
                }
                className="relative group block w-full max-w-[270px] bg-[#0e0e11] border-2 border-[var(--border-ink)] shadow-[5px_5px_0_var(--shadow-color)] p-2 cursor-pointer"
                aria-label="Inspect thinking monkey visual"
              >
                <span className="absolute -top-2.5 right-2.5 px-2 py-0.5 bg-[var(--accent-pink)] text-white border border-[#0e0e11] font-mono text-[9px] font-black uppercase rotate-2 z-10">
                  NI HAO BAOBEI
                </span>
                <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#2d3247]">
                  <Image
                    src="/pic2.jpg"
                    alt="Thinking monkey meme"
                    fill
                    sizes="270px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </motion.button>

              <div className="w-full max-w-[280px] text-center lg:text-right font-mono space-y-0.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ink-2)]">
                  The enemy cannot know your next move if u don&apos;t know it either
                </p>
                <p className="text-[10px] text-[var(--ink-muted)]">- Lao Tzu didn&apos;t say that</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* FRAMELESS MULTIVERSE ZERO-G ZONE (Tight 2-row uncropped frames + anchored Zero-G cartridge below at z-15, models flying ABOVE at z-35) */}
      <div className="relative pt-6 pb-2 sm:pt-8 sm:pb-3 md:pt-8 md:pb-2">
        {/* Background-Free Slow Weightless Kaomoji Badges */}
        {CHAOS_DOODLES.map((doodle, idx) => (
          <motion.button
            key={doodle.id}
            type="button"
            onClick={() =>
              setDoodleSpins((prev) => ({
                ...prev,
                [doodle.id]: (prev[doodle.id] ?? 0) + 180,
              }))
            }
            animate={
              reduceMotion
                ? undefined
                : {
                    rotate: doodle.rotate + (doodleSpins[doodle.id] ?? 0),
                    y: [0, idx % 2 === 0 ? -11 : 10, idx % 2 === 0 ? 5 : -6, 0],
                  }
            }
            transition={{
              y: { duration: 7.4 + idx * 1.1, repeat: Infinity, ease: 'easeInOut' },
              rotate: { type: 'spring', stiffness: 220, damping: 18 },
            }}
            whileHover={{ scale: 1.18 }}
            whileTap={{ scale: 0.9 }}
            style={{ left: doodle.left, top: doodle.top }}
            className={`hidden md:inline-flex absolute z-20 px-2.5 py-0.5 border border-[#0e0e11] shadow-[3px_3px_0_#0e0e11] font-mono text-[10px] font-black cursor-pointer select-none ${doodle.tone}`}
          >
            {doodle.text}
          </motion.button>
        ))}

        {/* Row 1: 4 Compact Uncropped Zero-G Frames (z-15) */}
        <div className="relative z-[15] max-w-[920px] mx-auto grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-7 lg:gap-10 items-center justify-items-center py-3 md:py-4">
          {INITIAL_FRAMES.slice(0, 4).map((card, idx) => renderZeroGCard(card, idx))}
        </div>

        {/* Row 2: Frame 05 (left) + Large Background-Free Arcade Pixel GIF (center) + Frame 06 (right) */}
        <div className="relative max-w-[1160px] mx-auto grid grid-cols-2 md:grid-cols-[auto_minmax(320px,1fr)_auto] gap-x-5 gap-y-2 md:gap-8 items-center justify-items-center pt-3 pb-0 sm:pt-4">
          <div className="relative z-[15] order-1 md:order-1 md:justify-self-start">
            {INITIAL_FRAMES[4] && renderZeroGCard(INITIAL_FRAMES[4], 4)}
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.08 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none relative z-[12] col-span-2 order-3 md:col-span-1 md:order-2 flex justify-center -mt-8 sm:-mt-10 md:-mt-10"
          >
            <Image
              src="/5811e0f667c984251f4bd9f44cc1ce5c.gif"
              alt="Retro pixel fighters animation"
              width={380}
              height={300}
              unoptimized
              className="w-[310px] sm:w-[390px] md:w-[460px] lg:w-[520px] h-auto [image-rendering:pixelated] bg-transparent select-none"
            />
          </motion.div>

          <div className="relative z-[15] order-2 md:order-3 md:justify-self-end">
            {INITIAL_FRAMES[5] && renderZeroGCard(INITIAL_FRAMES[5], 5)}
          </div>
        </div>

        {/* CRAZY MULTIVERSE MODELS FLYING *ABOVE* THE PHOTOS (z-35 > z-15) ON VARIED SPEEDS & TRAJECTORIES */}
        <style>{MULTIVERSE_ORBITS_CSS}</style>
        {!reduceMotion && (
          <div
            aria-label="Cosmic fleet multi-orbit flyby"
            className="pointer-events-none absolute inset-x-0 -inset-y-6 z-[35]"
          >
            {/* 1. Slow Right-to-Left UFO Abducting Spinning Cow (34s) */}
            <div
              className={`mv-lane mv-rtl-cow top-[0%] ${cowPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-11s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberCowUfo onInteractChange={setCowPaused} />
              </div>
            </div>

            {/* 2. Slow Top-Right -> Bottom-Left Space Rubber Duck (30s) */}
            <div
              className={`mv-lane mv-diag-rtl top-[16%] ${duckPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-6s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberRubberDuck onInteractChange={setDuckPaused} />
              </div>
            </div>

            {/* 3. Slow Swirling Figure-8 Interdimensional Portal Vortex (26s) */}
            <div
              className={`mv-lane mv-figure8 top-[36%] ${portalPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-5s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberMultiversePortal onInteractChange={setPortalPaused} />
              </div>
            </div>

            {/* 4. Medium-Fast Sharp ZigZag Right -> Left Cool Pizza Slice (14s) */}
            <div
              className={`mv-lane mv-zigzag-rtl top-[42%] ${pizzaPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-4s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberPizzaSlice onInteractChange={setPizzaPaused} />
              </div>
            </div>

            {/* 5. Medium Steep Top-Left -> Bottom-Right Solar Satellite (21s) */}
            <div
              className={`mv-lane mv-steep-tlbr top-[38%] ${satPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-8s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberSatellite onInteractChange={setSatPaused} sizeClassName="w-[50px] sm:w-[62px] md:w-[72px]" />
              </div>
            </div>

            {/* 6. Fast Steep Diagonal Bottom-Left -> Top-Right Winged Eyeball (11.5s) */}
            <div
              className={`mv-lane mv-steep-bltr top-[48%] ${eyePaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-2.5s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberEyeballDrone onInteractChange={setEyePaused} />
              </div>
            </div>

            {/* 7. Lightning-Fast Diagonal Neon Comet Whip (8.5s) */}
            <div
              className={`mv-lane mv-fast-diag top-[54%] ${cometPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-1.8s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberComet onInteractChange={setCometPaused} sizeClassName="w-[54px] sm:w-[68px] md:w-[80px]" />
              </div>
            </div>

            {/* 8. Ultra-Slow Saturn Sine Wave Right-to-Left (38s) */}
            <div
              className={`mv-lane mv-sine-rtl top-[66%] ${saturnPaused ? 'is-paused' : ''}`}
              style={{ animationDelay: '-17s' }}
            >
              <div className="pointer-events-auto inline-block w-fit">
                <CyberSaturn onInteractChange={setSaturnPaused} sizeClassName="w-[50px] sm:w-[60px] md:w-[70px]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
