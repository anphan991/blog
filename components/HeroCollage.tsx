'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import CyberAstronaut from '@/components/CyberAstronaut';
import CyberSpaceship from '@/components/CyberSpaceship';
import CyberUfo from '@/components/CyberUfo';
import CyberPenguin from '@/components/CyberPenguin';

const FUNNY_MARQUEE_ITEMS = [
  'I USE ARCH BTW 🐧',
  'WORKED ON MY MACHINE ¯\\_(ツ)_/¯',
  'CTRL+C · CTRL+V · Fahhhhhh',
  'SOME PEOPLE WADIDAW BUT I DONT WADADIDIDAW',
  '100 THOUGHTS VS ME',
  'TOO NICHE FOR YALL',
  "SORRY GANG, U CANT RANGE BAIT ME ANYMORE. I VE REACHED PEAK NOCHALANT",
  'DELULU IS THE SOLULU',
];

export default function HeroCollage() {
  const [typedTitle, setTypedTitle] = useState({ line1: 'HELLO', line2: 'WORLD!', cursorLine: 2 });
  const [convoyPaused, setConvoyPaused] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  // Reactive 3D parallax & magnetic pointer motion across the Hero stage
  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const smoothX = useSpring(ptrX, { stiffness: 150, damping: 22 });
  const smoothY = useSpring(ptrY, { stiffness: 150, damping: 22 });

  const stageRx = useTransform(smoothY, [-1, 1], [3, -3]);
  const stageRy = useTransform(smoothX, [-1, 1], [-4, 4]);
  const astroShiftX = useTransform(smoothX, [-1, 1], [-10, 10]);
  const astroShiftY = useTransform(smoothY, [-1, 1], [-8, 8]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType === 'touch' || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    ptrX.set(nx);
    ptrY.set(ny);
  };

  const handleHeroPointerLeave = () => {
    ptrX.set(0);
    ptrY.set(0);
  };

  // Deployed Hero iconic two-line "HELLO / WORLD!" typewriter loop
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const text1 = 'HELLO';
    const text2 = 'WORLD!';
    let current1 = text1;
    let current2 = text2;
    let i = text1.length;
    let j = text2.length;
    let phase = 2;
    let timeout: ReturnType<typeof setTimeout>;
    let isMounted = true;

    const tick = () => {
      if (!isMounted) return;
      if (phase === 0) {
        if (i < text1.length) {
          current1 += text1[i];
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 1 });
          i++;
          timeout = setTimeout(tick, 95);
        } else {
          phase = 1;
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 2 });
          timeout = setTimeout(tick, 95);
        }
      } else if (phase === 1) {
        if (j < text2.length) {
          current2 += text2[j];
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 2 });
          j++;
          timeout = setTimeout(tick, 95);
        } else {
          phase = 2;
          timeout = setTimeout(tick, 2200);
        }
      } else if (phase === 2) {
        phase = 3;
        timeout = setTimeout(tick, 120);
      } else if (phase === 3) {
        if (j > 0) {
          current2 = current2.slice(0, -1);
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 2 });
          j--;
          timeout = setTimeout(tick, 50);
        } else {
          phase = 4;
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 1 });
          timeout = setTimeout(tick, 50);
        }
      } else if (phase === 4) {
        if (i > 0) {
          current1 = current1.slice(0, -1);
          setTypedTitle({ line1: current1, line2: current2, cursorLine: 1 });
          i--;
          timeout = setTimeout(tick, 50);
        } else {
          phase = 5;
          timeout = setTimeout(tick, 550);
        }
      } else {
        phase = 0;
        timeout = setTimeout(tick, 95);
      }
    };

    timeout = setTimeout(tick, 1800);
    return () => {
      isMounted = false;
      clearTimeout(timeout);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative min-h-[100dvh] md:h-[100dvh] md:min-h-[600px] md:max-h-[960px] flex flex-col justify-between pt-16 sm:pt-20 pb-0 overflow-hidden bg-transparent"
    >
      {/* ══ SEAMLESS FULL-BLEED ASCII BACKDROP (Zero center seam in Light/Dark mode) ══ */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
        style={{
          maskImage:
            'radial-gradient(ellipse 68% 86% at 77% 47%, rgba(0,0,0,1) 40%, rgba(0,0,0,0.55) 68%, transparent 94%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 86% at 77% 47%, rgba(0,0,0,1) 40%, rgba(0,0,0,0.55) 68%, transparent 94%)',
        }}
      >
        <Image
          src="/pic1.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-right-top invert mix-blend-multiply opacity-35 dark:invert-0 dark:mix-blend-screen dark:opacity-65 transition-[opacity,filter] duration-300"
        />
      </div>

      <div className="max-w-[1420px] w-full mx-auto px-4 sm:px-8 md:px-12 relative z-10 flex-1 flex flex-col justify-between">
        {/* Commandingly Large, Tight Hero Typographic Stage with Tiny Corner Stickers */}
        <motion.div
          style={
            reduceMotion
              ? undefined
              : {
                  rotateX: stageRx,
                  rotateY: stageRy,
                  transformPerspective: 1100,
                }
          }
          className="my-auto py-1 sm:py-2 md:pl-4 max-w-full"
        >
          <div className="relative inline-block max-w-full">
            {/* Ghost static container keeps typed headline & corner stickers rock-steady */}
            <h1 className="relative font-mono font-medium uppercase tracking-[-0.055em] leading-[0.80] text-[clamp(3.9rem,min(14.6vw,25vh),14.5rem)] text-[#4F46E5] dark:text-[#408CFF] drop-shadow-[0_0_38px_rgba(64,140,255,0.5)] select-none">
              <span aria-hidden="true" className="invisible block whitespace-nowrap">
                <span>HELLO</span>
                <span className="block italic">WORLD!/</span>
              </span>
              <span className="absolute inset-0 block whitespace-nowrap">
                <span className="block">
                  {typedTitle.line1 || '\u00A0'}
                  {typedTitle.cursorLine === 1 && <span className="animate-pulse">/</span>}
                </span>
                <span className="block italic">
                  {typedTitle.line2 || '\u00A0'}
                  {typedTitle.cursorLine === 2 && <span className="animate-pulse">/</span>}
                </span>
              </span>
            </h1>

            {/* Subtitle tight right under giant headline */}
            <div className="mt-3 sm:mt-4 font-mono text-base sm:text-xl md:text-2xl uppercase tracking-[0.24em] text-[var(--accent)] font-bold pl-1">
              YAPPING ALL DAY LONG
            </div>

            {/* Desktop Corner Sticker #1: Tiny Astronaut perched on top-left corner of HELLO */}
            <motion.div
              style={reduceMotion ? undefined : { x: astroShiftX, y: astroShiftY }}
              whileHover={reduceMotion ? undefined : { scale: 1.12, rotate: -6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="hidden md:block absolute -top-7 -left-8 lg:-top-9 lg:-left-10 z-20"
            >
              <CyberAstronaut />
            </motion.div>

            {/* Mobile (<md) compact Astronaut cleanly below subtitle */}
            <div className="flex md:hidden items-center pt-3">
              <CyberAstronaut />
            </div>
          </div>
        </motion.div>

        {/* Left-to-Right Space Chase Flight Lane: 🐧 Spinning Penguin -> Spaceship Shooting -> UFO */}
        <div
          aria-label="Spaceship chase orbital flight lane"
          className="pointer-events-none relative w-full h-16 sm:h-20 md:h-24 z-20 flex items-center"
        >
          {reduceMotion ? (
            <div className="pointer-events-auto inline-flex items-center ml-[8%] sm:ml-[14%]">
              <div className="mr-3 sm:mr-5 md:mr-7">
                <CyberPenguin />
              </div>
              <div className="mr-[46px] sm:mr-[68px] md:mr-[88px]">
                <CyberSpaceship showBlaster />
              </div>
              <CyberUfo />
            </div>
          ) : (
            <div
              className={`space-convoy-track pointer-events-none ${convoyPaused ? 'is-paused' : ''}`}
            >
              <div className="pointer-events-auto mr-3 sm:mr-5 md:mr-7">
                <CyberPenguin onInteractChange={setConvoyPaused} />
              </div>
              <div className="pointer-events-auto mr-[48px] sm:mr-[70px] md:mr-[90px]">
                <CyberSpaceship showBlaster onInteractChange={setConvoyPaused} />
              </div>
              <div className="pointer-events-auto">
                <CyberUfo onInteractChange={setConvoyPaused} />
              </div>
            </div>
          )}
        </div>

        {/* Deployed SCROLL Signal Line */}
        <div className="mb-2 sm:mb-3 flex items-center justify-end gap-3 font-mono">
          <span className="text-[10px] uppercase tracking-[0.28em] text-[var(--accent)] font-bold">
            Scroll
          </span>
          <div className="w-20 h-[2px] bg-[var(--border-ink)]/30 relative overflow-hidden">
            <motion.div
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 bg-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Infinite Funny Kinetic Marquee Strip */}
      <div className="mb-1 sm:mb-2 border-y-2 border-[var(--border-ink)] bg-[var(--accent-lime)] text-[#0e0e11] py-2 sm:py-2.5 marquee-wrap overflow-hidden relative z-10 shrink-0">
        <div className="marquee-track font-mono text-xs sm:text-sm font-black uppercase tracking-[0.12em]">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 px-3 shrink-0">
              {FUNNY_MARQUEE_ITEMS.map((line) => (
                <React.Fragment key={line}>
                  <span>{line}</span>
                  <span>✦</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
