'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const BOOT_FRAMES = [
  { pct: 18, kaomoji: '@( * 0 * )@', status: 'INIT...' },
  { pct: 46, kaomoji: '¯\\_(ツ)_/¯', status: 'WARPING...' },
  { pct: 74, kaomoji: '(ノ°∀°)ノ', status: 'ALMOST...' },
  { pct: 94, kaomoji: '✦ 🐧 ✦', status: 'CALIBRATING...' },
  { pct: 101, kaomoji: 'HELLO /', status: 'READY ✦' },
];

interface ChaosLoadingScreenProps {
  onComplete?: () => void;
}

export default function ChaosLoadingScreen({ onComplete }: ChaosLoadingScreenProps) {
  const [visible, setVisible] = useState(true);
  const [stepIdx, setStepIdx] = useState(0);

  const dismiss = () => {
    setVisible(false);
    onComplete?.();
  };

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduced) {
      const quick = setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 260);
      return () => clearTimeout(quick);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timers = [
      setTimeout(() => setStepIdx(1), 240),
      setTimeout(() => setStepIdx(2), 520),
      setTimeout(() => setStepIdx(3), 840),
      setTimeout(() => setStepIdx(4), 1160),
      setTimeout(() => {
        setVisible(false);
        onComplete?.();
      }, 1580),
    ];

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        setVisible(false);
        onComplete?.();
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', onKey);
    };
  }, [onComplete]);

  useEffect(() => {
    if (!visible) {
      document.body.style.overflow = '';
    }
  }, [visible]);

  const current = BOOT_FRAMES[stepIdx] ?? BOOT_FRAMES[0];
  const barWidth = Math.min(100, current.pct);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Chaos system boot loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] } }}
          onClick={dismiss}
          className="fixed inset-0 z-[10100] flex flex-col justify-between overflow-hidden select-none bg-[#090a10] text-[#f5f5f7] cursor-pointer"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 48%, rgba(124,92,255,0.16) 0%, transparent 60%), linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
            backgroundSize: '100% 100%, 34px 34px, 34px 34px',
          }}
        >
          {/* Minimal Symbol Marquee Header */}
          <motion.div
            exit={{ y: '-100%', transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] } }}
            className="border-b-2 border-[#303549] bg-[#b8ff3b] text-[#0e0e11] py-1.5 font-mono text-[10px] font-black uppercase tracking-[0.22em] overflow-hidden shrink-0"
          >
            <div className="marquee-track">
              {[0, 1].map((dup) => (
                <div key={dup} className="flex items-center gap-6 px-3 shrink-0">
                  <span>🐧</span>
                  <span>✦</span>
                  <span>@( * 0 * )@</span>
                  <span>✦</span>
                  <span>🚀</span>
                  <span>✦</span>
                  <span>¯\_(ツ)_/¯</span>
                  <span>✦</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Compact Visual-First Center Card (Minimal Text, Creative Orbital Chase) */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.03, opacity: 0, transition: { duration: 0.25 } }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative mx-auto w-[min(calc(100vw-2rem),460px)] bg-[#12141c] border-2 border-[#303549] shadow-[8px_8px_0_#6d4aff] p-5 sm:p-7 space-y-5 cursor-default"
          >
            {/* Corner Neo-Brutalist Dots & Minimal Skip */}
            <div className="flex items-center justify-between gap-2 font-mono">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80] animate-pulse" />
                <span className="w-2 h-2 rounded-full bg-[#ff3b8b]" />
                <span className="w-2 h-2 rounded-full bg-[#ffb800]" />
              </div>
              <button
                type="button"
                onClick={dismiss}
                className="px-2.5 py-0.5 bg-[#181b26] border border-[#303549] hover:border-[#b8ff3b] hover:text-[#b8ff3b] text-[10px] font-bold uppercase tracking-wider text-[#949bb2] cursor-pointer transition-colors"
              >
                Skip
              </button>
            </div>

            {/* Expressive Kaomoji / Glitch Emblem + Numeric Percentage */}
            <div className="flex items-center justify-between gap-4 py-1">
              <motion.div
                key={current.kaomoji}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="font-mono text-2xl sm:text-4xl font-black tracking-tight text-white flex items-center gap-3"
              >
                <span className="text-[#408cff]">{current.kaomoji}</span>
              </motion.div>

              <div className="font-mono text-3xl sm:text-5xl font-black tabular-nums text-[#b8ff3b] leading-none">
                {current.pct}%
              </div>
            </div>

            {/* Visual Star-Track Progress Bar with Cruising Rocket & Penguin */}
            <div className="space-y-2.5">
              <div className="relative h-7 w-full bg-[#090b11] border-2 border-[#303549] overflow-hidden p-1 flex items-center">
                <motion.div
                  animate={{ width: `${barWidth}%` }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full bg-gradient-to-r from-[#6d4aff] via-[#ff3b8b] to-[#b8ff3b] relative flex items-center justify-end pr-1.5"
                >
                  <span className="text-xs leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    🚀
                  </span>
                </motion.div>
                <span className="absolute right-2 text-xs leading-none pointer-events-none">
                  🐧
                </span>
              </div>

              {/* Tiny Equalizer + Single Micro Status */}
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em]">
                <div className="flex items-end gap-1 h-3" aria-hidden="true">
                  <span className="w-1 h-2 bg-[#7c5cff] animate-pulse" />
                  <span className="w-1 h-3 bg-[#ff3b8b] animate-pulse [animation-delay:120ms]" />
                  <span className="w-1 h-1.5 bg-[#b8ff3b] animate-pulse [animation-delay:240ms]" />
                  <span className="w-1 h-2.5 bg-[#408cff] animate-pulse [animation-delay:360ms]" />
                </div>
                <span className="text-[#4ade80] font-bold">{current.status}</span>
              </div>
            </div>
          </motion.div>

          {/* Minimal Dark Bottom Border Strip */}
          <motion.div
            exit={{ y: '100%', transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] } }}
            className="border-t-2 border-[#303549] bg-[#12141c] py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.3em] text-center text-[#949bb2] shrink-0"
          >
            ✦ ✦ ✦
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
