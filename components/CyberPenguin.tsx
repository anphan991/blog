'use client';

import React, { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface CyberPenguinProps {
  onInteractChange?: (active: boolean) => void;
}

export default function CyberPenguin({ onInteractChange }: CyberPenguinProps) {
  const uid = useId().replace(/:/g, '');
  const coatGradId = `${uid}-coat`;
  const bellyGradId = `${uid}-belly`;
  const beakGradId = `${uid}-beak`;
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothRx = useSpring(useTransform(mouseY, [-1, 1], [10, -10]), {
    stiffness: 180,
    damping: 20,
  });
  const smoothRy = useSpring(useTransform(mouseX, [-1, 1], [-12, 12]), {
    stiffness: 180,
    damping: 20,
  });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!wrapRef.current || e.pointerType === 'touch') return;
    const rect = wrapRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
    const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleNoot = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-3), { id, label: '✦ NOOT!' }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
        onInteractChange?.(false);
      }}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.45}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 380)}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.94, cursor: 'grabbing' }}
        onClick={handleNoot}
        style={{
          rotateX: smoothRx,
          rotateY: smoothRy,
          transformPerspective: 900,
        }}
        animate={reduceMotion ? undefined : { y: [-3, 5, -3] }}
        transition={{
          y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.25 },
        }}
        className="relative cursor-grab select-none touch-none w-[44px] sm:w-[52px] md:w-[60px]"
        aria-label="Interactive spinning Arch penguin model"
      >
        {bursts.map((burst, idx) => (
          <motion.span
            key={burst.id}
            initial={{ opacity: 1, y: 0, x: (idx - 1) * 14, scale: 0.75 }}
            animate={{ opacity: 0, y: -36, scale: 1.15 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-xs font-black text-[var(--accent-lime)] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {burst.label}
          </motion.span>
        ))}

        {/* Moderate continuous 360deg orbital spin around center of mass */}
        <motion.div
          animate={reduceMotion ? undefined : { rotate: [0, 360] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
          className="will-change-transform"
        >
          <svg
            viewBox="0 0 220 240"
            className="w-full h-auto drop-shadow-[0_8px_0_rgba(79,70,229,0.24)]"
            role="img"
            aria-label="Stylized spinning Arch Linux penguin"
          >
            <defs>
              <linearGradient id={coatGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#33416E" />
                <stop offset="55%" stopColor="#1A213A" />
                <stop offset="100%" stopColor="#0D1120" />
              </linearGradient>
              <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#DCE7FF" />
              </linearGradient>
              <linearGradient id={beakGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFD166" />
                <stop offset="100%" stopColor="#F97316" />
              </linearGradient>
            </defs>

            {/* Left & Right Flippers */}
            <path
              d="M 52 108 C 20 122, 16 154, 40 162 C 54 166, 62 146, 64 130 Z"
              fill={`url(#${coatGradId})`}
              stroke="#0E0E11"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            <path
              d="M 168 108 C 200 122, 204 154, 180 162 C 166 166, 158 146, 156 130 Z"
              fill={`url(#${coatGradId})`}
              stroke="#0E0E11"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />

            {/* Chubby Penguin Feet */}
            <ellipse cx="78" cy="204" rx="24" ry="12" transform="rotate(-12 78 204)" fill={`url(#${beakGradId})`} stroke="#0E0E11" strokeWidth="4" />
            <ellipse cx="142" cy="204" rx="24" ry="12" transform="rotate(12 142 204)" fill={`url(#${beakGradId})`} stroke="#0E0E11" strokeWidth="4" />

            {/* Outer Penguin Body */}
            <path
              d="M 110 24 C 154 24, 178 60, 178 118 C 178 176, 150 202, 110 202 C 70 202, 42 176, 42 118 C 42 60, 66 24, 110 24 Z"
              fill={`url(#${coatGradId})`}
              stroke="#0E0E11"
              strokeWidth="4.8"
              strokeLinejoin="round"
            />

            {/* White Face Mask & Belly */}
            <path
              d="M 110 56 C 122 46, 146 50, 150 74 C 156 96, 158 134, 152 162 C 144 184, 128 192, 110 192 C 92 192, 76 184, 68 162 C 62 134, 64 96, 70 74 C 74 50, 98 46, 110 56 Z"
              fill={`url(#${bellyGradId})`}
              stroke="#0E0E11"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Subtle Cyber Scarf Accent */}
            <path
              d="M 66 108 C 92 120, 128 120, 154 108"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 66 108 C 92 120, 128 120, 154 108"
              fill="none"
              stroke="#0E0E11"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Cute Eyes + Sparkles */}
            <ellipse cx="90" cy="76" rx="10" ry="12" fill="#0E0E11" />
            <ellipse cx="130" cy="76" rx="10" ry="12" fill="#0E0E11" />
            <circle cx="93" cy="72" r="3.8" fill="#FFFFFF" />
            <circle cx="133" cy="72" r="3.8" fill="#FFFFFF" />
            <circle cx="87" cy="80" r="1.8" fill="#38BDF8" />
            <circle cx="127" cy="80" r="1.8" fill="#38BDF8" />

            {/* Rosy Pink Cheeks */}
            <ellipse cx="72" cy="88" rx="7" ry="4" fill="#FF3B8B" fillOpacity="0.65" />
            <ellipse cx="148" cy="88" rx="7" ry="4" fill="#FF3B8B" fillOpacity="0.65" />

            {/* Sculpted Glossy Orange Beak */}
            <path
              d="M 92 88 C 102 82, 118 82, 128 88 C 122 104, 115 109, 110 109 C 105 109, 98 104, 92 88 Z"
              fill={`url(#${beakGradId})`}
              stroke="#0E0E11"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Tiny Arch Glyph Badge on Belly */}
            <polygon points="110,136 121,160 114,157 110,149 106,157 99,160" fill="#4F46E5" stroke="#0E0E11" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}
