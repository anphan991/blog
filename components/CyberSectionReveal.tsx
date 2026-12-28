'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

type CyberVariant = 'boot' | 'bento' | 'matrix' | 'portal' | 'uplink';

interface CyberSectionRevealProps {
  id: string;
  kicker: string;
  variant?: CyberVariant;
  className?: string;
  children: React.ReactNode;
}

const SMOOTH_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function CyberSectionReveal({
  id,
  kicker,
  variant = 'boot',
  className = '',
  children,
}: CyberSectionRevealProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  // Gentle, nausea-free vertical parallax & hairline scale tied smoothly to scroll progress (up OR down)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothY = useTransform(scrollYProgress, [0, 0.5, 1], [10, 0, -10]);
  const laserAccent =
    variant === 'portal'
      ? 'via-[var(--accent-pink)]'
      : variant === 'matrix'
      ? 'via-[#4ade80]'
      : 'via-[var(--accent-lime)]';

  return (
    <section ref={sectionRef} id={id} className={`studio-section ${className}`.trim()}>
      {/* Silky Telemetry Kicker with Single Delicate Traveling Ping (Scroll Up & Down) */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0.25, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: false, amount: 0.1 }}
        transition={{ duration: 0.48, ease: SMOOTH_EASE }}
        className="section-kicker relative overflow-hidden"
      >
        <span className="inline-flex items-center gap-2 shrink-0">
          <motion.span
            aria-hidden="true"
            initial={reduceMotion ? false : { scale: 0.4, opacity: 0.3 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: false, amount: 0.1 }}
            transition={{ duration: 0.4, ease: SMOOTH_EASE }}
            className="w-2 h-2 rounded-full bg-[var(--accent-lime)] border border-[#0e0e11]"
          />
          <span>{kicker}</span>
        </span>

        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            initial={{ left: '-8%', opacity: 0.7 }}
            whileInView={{ left: '104%', opacity: 0 }}
            viewport={{ once: false, amount: 0.1 }}
            transition={{ duration: 0.85, ease: SMOOTH_EASE }}
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-16 h-[2px] bg-gradient-to-r from-transparent via-[var(--accent-lime)] to-[var(--accent)]"
          />
        )}
      </motion.div>

      {/* Smooth Zero-Tilt Vertical Glide + Observatory Lock-On Corners (Up & Down) */}
      <motion.div style={reduceMotion ? undefined : { y: smoothY }}>
        <motion.div
          initial={reduceMotion ? false : { opacity: 0.45, y: 18, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.06 }}
          transition={{ duration: 0.56, ease: SMOOTH_EASE }}
          className="relative"
        >
          {/* Delicate Observatory Specular Top Hairline Expansion */}
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0.75 }}
              whileInView={{ scaleX: 1, opacity: 0 }}
              viewport={{ once: false, amount: 0.08 }}
              transition={{ duration: 0.9, ease: SMOOTH_EASE }}
              className={`pointer-events-none absolute top-0 inset-x-4 h-[2px] z-30 origin-center bg-gradient-to-r from-transparent ${laserAccent} to-transparent`}
            />
          )}
          {children}
        </motion.div>
      </motion.div>
    </section>
  );
}
