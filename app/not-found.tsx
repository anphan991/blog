'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Lightbulb, Search, Terminal, WifiOff } from 'lucide-react';

export default function NotFound() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  const [lampOn, setLampOn] = useState(true);
  const [pointer, setPointer] = useState({ x: 50, y: 38 });
  const [coords, setCoords] = useState({ hexX: '0x03F0', hexY: '0x0194' });

  useEffect(() => {
    if (reduceMotion) return;
    const onMove = (e: MouseEvent) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
      const py = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
      setPointer({ x: px, y: py });
      setCoords({
        hexX: `0x${Math.round(px * 10.23)
          .toString(16)
          .toUpperCase()
          .padStart(4, '0')}`,
        hexY: `0x${Math.round(py * 10.23)
          .toString(16)
          .toUpperCase()
          .padStart(4, '0')}`,
      });
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reduceMotion]);

  const tiltY = reduceMotion ? 0 : ((pointer.x - 50) / 50) * 7;
  const tiltX = reduceMotion ? 0 : ((50 - pointer.y) / 50) * 5;

  return (
    <main className="min-h-screen bg-transparent text-[var(--ink)] flex flex-col justify-center items-center px-4 sm:px-6 py-12 relative z-10">
      <div className="w-full max-w-4xl space-y-6">
        {/* Compact Studio Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="studio-btn bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest inline-flex items-center gap-2"
          >
            <ArrowLeft size={14} />
            <span>Back Home</span>
          </Link>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => setLampOn((v) => !v)}
              className={`studio-btn px-3 py-2 font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer ${
                lampOn
                  ? 'bg-[var(--accent-lime)] text-[#0e0e11]'
                  : 'bg-[var(--surface)] text-[var(--ink-muted)]'
              }`}
              aria-pressed={lampOn}
            >
              <Lightbulb size={13} />
              <span>Lamp: {lampOn ? 'ON' : 'DIM'}</span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
              className="studio-btn bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white px-3 py-2 font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Search size={13} />
              <span>⌘K</span>
            </button>
          </div>
        </div>

        {/* fxz9l2l-Inspired Cursor-Lit Liminal Desk & Glowing CRT Monitor Stage */}
        <div
          ref={stageRef}
          className="relative overflow-hidden border-2 border-[var(--border-ink)] bg-[#08090e] text-[#f5f5f7] shadow-[8px_8px_0_var(--shadow-color)] p-6 sm:p-10 md:p-12 min-h-[460px] flex flex-col justify-between"
        >
          {/* Overhead Fluorescent Fixture */}
          <div className="relative z-20 flex flex-col items-center mb-6 pointer-events-none select-none">
            <div className="w-40 sm:w-56 h-2.5 bg-[#1b1f2e] border border-[#3a4158] flex items-center justify-center relative">
              <motion.div
                animate={
                  lampOn && !reduceMotion
                    ? { opacity: [0.92, 1, 0.72, 1, 0.96, 1] }
                    : { opacity: lampOn ? 0.95 : 0.18 }
                }
                transition={
                  lampOn && !reduceMotion
                    ? { duration: 4.5, repeat: Infinity, times: [0, 0.42, 0.44, 0.47, 0.85, 1] }
                    : { duration: 0.25 }
                }
                className="w-[88%] h-1 rounded-full bg-[#e6ecff] shadow-[0_0_24px_4px_rgba(167,187,255,0.65)]"
              />
            </div>
            <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#8d95b5]">
              SECTOR_404 // CURSOR_TRACKING {coords.hexX} : {coords.hexY}
            </span>
          </div>

          {/* Cursor-Reactive Volumetric Spotlight Cone */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
            style={{
              opacity: lampOn ? 1 : 0.22,
              background: `radial-gradient(520px circle at ${pointer.x}% ${pointer.y}%, rgba(124, 92, 255, 0.24), rgba(64, 140, 255, 0.08) 42%, rgba(8, 9, 14, 0.92) 78%)`,
            }}
          />

          {/* Subtle Studio Desk Grid */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(168,178,220,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(168,178,220,0.22) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />

          {/* Tactile CRT Hardware Monitor */}
          <div className="relative z-20 flex flex-col items-center my-auto">
            <motion.div
              animate={{ rotateX: tiltX, rotateY: tiltY }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              style={{ transformPerspective: 900 }}
              className="w-full max-w-xl bg-[#141724] border-2 border-[#353b54] p-3.5 sm:p-5 shadow-[0_24px_60px_rgba(0,0,0,0.85)] relative"
            >
              {/* Corner Hardware Screws / Reticles */}
              <span className="absolute top-1.5 left-1.5 text-[9px] font-mono text-[#626b8a]">+</span>
              <span className="absolute top-1.5 right-1.5 text-[9px] font-mono text-[#626b8a]">+</span>
              <span className="absolute bottom-1.5 left-1.5 text-[9px] font-mono text-[#626b8a]">+</span>
              <span className="absolute bottom-1.5 right-1.5 text-[9px] font-mono text-[#626b8a]">+</span>

              {/* Inset CRT Phosphor Screen (scanlines ONLY inside CRT bezel) */}
              <div className="relative overflow-hidden bg-[#060913] border-2 border-[#232942] px-5 py-7 sm:px-8 sm:py-9 text-center">
                <div className="crt-scanlines absolute inset-0 pointer-events-none opacity-45" />
                <div
                  aria-hidden="true"
                  className="absolute -inset-8 pointer-events-none opacity-35"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 45%, rgba(124,92,255,0.45), transparent 65%)',
                  }}
                />

                <div className="relative z-10 space-y-4">
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#4ade80] border border-[#4ade80]/40 bg-[#4ade80]/10 px-3 py-1">
                    <WifiOff size={12} />
                    <span>SIGNAL_LOST // HTTP 404</span>
                  </div>

                  <div className="font-mono text-6xl sm:text-8xl font-black tracking-tighter text-white drop-shadow-[0_0_24px_rgba(124,92,255,0.65)] select-none">
                    404
                  </div>

                  <p className="font-mono text-xs sm:text-sm text-[#c4cbe3] max-w-md mx-auto leading-relaxed">
                    Route không tồn tại hoặc đã được di dời sang node khác trong{' '}
                    <span className="text-[#a98eff] font-bold">ANPHAN.LAB</span>.
                  </p>

                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <Link
                      href="/"
                      className="peel-sticker inline-flex items-center gap-2 bg-[#b8ff3b] text-[#0e0e11] border-2 border-[#0e0e11] px-5 py-2.5 font-mono text-xs font-black uppercase tracking-wider shadow-[3px_3px_0_#7c5cff] hover:translate-x-[-1px] hover:translate-y-[-1px] transition-transform"
                    >
                      <Terminal size={14} />
                      <span>Return to Studio</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('open-quick-jump'))}
                      className="inline-flex items-center gap-2 bg-[#1c2135] text-white border-2 border-[#4d5680] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider hover:border-[#a98eff] hover:bg-[#262d47] transition-colors cursor-pointer"
                    >
                      <Search size={13} />
                      <span>Find a Page (⌘K)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Monitor Bottom Chin */}
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-[#7a83a8] px-1">
                <span className="tracking-widest font-bold">TRBN-CRT // MK.IV</span>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                  <span>PWR: STANDBY</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom Desk Horizon Hint */}
          <div className="relative z-20 mt-6 flex items-center justify-between font-mono text-[10px] text-[#757e9e] uppercase tracking-widest">
            <span>Move cursor to sweep studio beam</span>
            <span>ESC / HOME</span>
          </div>
        </div>
      </div>
    </main>
  );
}
