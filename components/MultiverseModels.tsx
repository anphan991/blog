'use client';

import React, { useId, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface MultiverseModelProps {
  onInteractChange?: (active: boolean) => void;
  sizeClassName?: string;
}

/**
 * Hilarious Multiverse UFO beaming up a spinning googly-eyed cow.
 */
export function CyberCowUfo({
  onInteractChange,
  sizeClassName = 'w-[76px] sm:w-[92px] md:w-[106px]',
}: MultiverseModelProps) {
  const uid = useId().replace(/:/g, '');
  const hullId = `${uid}-cow-hull`;
  const beamId = `${uid}-cow-beam`;
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const triggerBurst = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ MOOO!' }]);
    setTimeout(() => setBursts((prev) => prev.filter((item) => item.id !== id)), 850);
  };

  return (
    <div
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => onInteractChange?.(false)}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.94, cursor: 'grabbing' }}
        onClick={triggerBurst}
        animate={reduceMotion ? undefined : { y: [-4, 6, -4], rotate: [-4, 5, -4] }}
        transition={{
          y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Multiverse UFO abducting a cow"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 12, scale: 0.75 }}
            animate={{ opacity: 0, y: -32, scale: 1.15 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[var(--accent-lime)] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg
          viewBox="0 0 280 260"
          className="w-full h-auto drop-shadow-[0_10px_0_rgba(184,255,59,0.22)] overflow-visible"
          role="img"
          aria-label="UFO abducting a cow in tractor beam"
        >
          <defs>
            <linearGradient id={hullId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="55%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
            <linearGradient id={beamId} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.88" />
              <stop offset="55%" stopColor="#B8FF3B" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#B8FF3B" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Wide Tractor Abduction Beam */}
          <polygon points="104,88 176,88 232,248 48,248" fill={`url(#${beamId})`} />

          {/* Floating Googly-Eyed Cow inside the Tractor Beam */}
          <motion.g
            animate={
              reduceMotion
                ? undefined
                : { y: [-8, 10, -8], rotate: [-14, 14, -14] }
            }
            transition={{
              y: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
              rotate: { duration: 3.1, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{ transformOrigin: '140px 180px' }}
          >
            {/* Dangling Cow Legs */}
            <rect x="112" y="192" width="10" height="24" rx="4" transform="rotate(14 117 192)" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="3" />
            <rect x="156" y="192" width="10" height="24" rx="4" transform="rotate(-14 161 192)" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="3" />
            <rect x="128" y="195" width="9" height="20" rx="4" fill="#E2E8F0" stroke="#0E0E11" strokeWidth="3" />

            {/* Spotted Cow Body */}
            <ellipse cx="140" cy="176" rx="34" ry="24" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="4" />
            <path d="M 118 164 C 128 156, 138 168, 128 178 C 118 184, 112 174, 118 164 Z" fill="#0E0E11" />
            <path d="M 152 174 C 164 168, 168 186, 154 190 C 144 190, 144 180, 152 174 Z" fill="#0E0E11" />

            {/* Cow Head + Horns + Bulging Googly Eyes */}
            <ellipse cx="168" cy="166" rx="18" ry="15" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="3.5" />
            <path d="M 160 152 Q 156 142 164 146" fill="#FDE047" stroke="#0E0E11" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M 176 152 Q 182 142 184 148" fill="#FDE047" stroke="#0E0E11" strokeWidth="2.5" strokeLinecap="round" />
            {/* Pink Snout */}
            <ellipse cx="174" cy="175" rx="11" ry="7" fill="#FDA4AF" stroke="#0E0E11" strokeWidth="2.5" />
            <circle cx="170" cy="175" r="1.5" fill="#0E0E11" />
            <circle cx="178" cy="175" r="1.5" fill="#0E0E11" />
            {/* Enormous Derpy Googly Eyes */}
            <circle cx="164" cy="161" r="6.5" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="2.5" />
            <circle cx="177" cy="161" r="6.5" fill="#FFFFFF" stroke="#0E0E11" strokeWidth="2.5" />
            <circle cx="166" cy="160" r="2.6" fill="#0E0E11" />
            <circle cx="175" cy="162" r="2.6" fill="#0E0E11" />
          </motion.g>

          {/* Upper Saucer Dome & Chrome Ring */}
          <path d="M 88 64 C 96 22, 184 22, 192 64 Z" fill="#67E8F9" stroke="#0E0E11" strokeWidth="4" />
          <path d="M 106 48 C 118 34, 146 32, 162 36" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <ellipse cx="140" cy="74" rx="108" ry="26" fill={`url(#${hullId})`} stroke="#0E0E11" strokeWidth="4.5" />
          <circle cx="56" cy="75" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="96" cy="84" r="5.5" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="140" cy="87" r="6" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="184" cy="84" r="5.5" fill="#38BDF8" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="224" cy="75" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Spinning Multiverse Cyber Pizza Slice wearing cool visor shades.
 */
export function CyberPizzaSlice({
  onInteractChange,
  sizeClassName = 'w-[50px] sm:w-[60px] md:w-[68px]',
}: MultiverseModelProps) {
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const triggerBurst = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ PIZZA!' }]);
    setTimeout(() => setBursts((prev) => prev.filter((item) => item.id !== id)), 800);
  };

  return (
    <div
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => onInteractChange?.(false)}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.92, cursor: 'grabbing' }}
        onClick={triggerBurst}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Spinning Cyber Pizza Slice"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 10, scale: 0.75 }}
            animate={{ opacity: 0, y: -30, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#F2BF1D] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <motion.div
          animate={reduceMotion ? undefined : { rotate: [0, 360] }}
          transition={{ duration: 5.2, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 200 220" className="w-full h-auto drop-shadow-[0_8px_0_rgba(242,191,29,0.24)]">
            <path d="M 32 54 Q 100 26 168 54 L 100 198 Z" fill="#FDE047" stroke="#0E0E11" strokeWidth="5" strokeLinejoin="round" />
            <path d="M 28 52 Q 100 22 172 52 Q 168 68 156 64 Q 100 42 44 64 Q 32 68 28 52 Z" fill="#F59E0B" stroke="#0E0E11" strokeWidth="4.5" strokeLinejoin="round" />
            <circle cx="80" cy="116" r="14" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="3" />
            <circle cx="122" cy="110" r="12" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="3" />
            <circle cx="102" cy="150" r="11" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="3" />
            {/* Cool Deal-With-It Shades */}
            <rect x="64" y="72" width="32" height="15" rx="3" fill="#0E0E11" />
            <rect x="104" y="72" width="32" height="15" rx="3" fill="#0E0E11" />
            <line x1="96" y1="77" x2="104" y2="77" stroke="#0E0E11" strokeWidth="4" />
            <line x1="69" y1="77" x2="82" y2="77" stroke="#38BDF8" strokeWidth="3" />
            <line x1="109" y1="77" x2="122" y2="77" stroke="#38BDF8" strokeWidth="3" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Winged Cyber Eyeball Drone zipping steeply across the multiverse.
 */
export function CyberEyeballDrone({
  onInteractChange,
  sizeClassName = 'w-[54px] sm:w-[66px] md:w-[76px]',
}: MultiverseModelProps) {
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const triggerBurst = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ 👀!' }]);
    setTimeout(() => setBursts((prev) => prev.filter((item) => item.id !== id)), 800);
  };

  return (
    <div
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => onInteractChange?.(false)}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.92, cursor: 'grabbing' }}
        onClick={triggerBurst}
        animate={reduceMotion ? undefined : { rotate: [-6, 6, -6], y: [-3, 5, -3] }}
        transition={{
          rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Winged Eyeball Drone"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 10, scale: 0.75 }}
            animate={{ opacity: 0, y: -30, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#FF3B8B] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg viewBox="0 0 260 180" className="w-full h-auto drop-shadow-[0_8px_0_rgba(255,59,139,0.22)]">
          {/* Flapping Neon Wings */}
          <path d="M 78 86 L 14 40 L 28 84 L 18 112 L 82 104 Z" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="4" strokeLinejoin="round" />
          <path d="M 182 86 L 246 40 L 232 84 L 242 112 L 178 104 Z" fill="#38BDF8" stroke="#0E0E11" strokeWidth="4" strokeLinejoin="round" />
          {/* Eyeball Sphere */}
          <circle cx="130" cy="94" r="50" fill="#F8FAFC" stroke="#0E0E11" strokeWidth="4.5" />
          <path d="M 88 76 Q 100 84 96 92" stroke="#FF3B8B" strokeWidth="2.5" fill="none" />
          <path d="M 170 106 Q 158 102 158 114" stroke="#FF3B8B" strokeWidth="2.5" fill="none" />
          <circle cx="136" cy="94" r="24" fill="#7C5CFF" stroke="#0E0E11" strokeWidth="3" />
          <circle cx="138" cy="94" r="11" fill="#0E0E11" />
          <circle cx="128" cy="84" r="6" fill="#FFFFFF" />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Swirling Interdimensional Acid-Lime & Violet Multiverse Wormhole Portal.
 */
export function CyberMultiversePortal({
  onInteractChange,
  sizeClassName = 'w-[60px] sm:w-[74px] md:w-[84px]',
}: MultiverseModelProps) {
  const uid = useId().replace(/:/g, '');
  const swirlId = `${uid}-portal-swirl`;
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const triggerBurst = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ C-137!' }]);
    setTimeout(() => setBursts((prev) => prev.filter((item) => item.id !== id)), 850);
  };

  return (
    <div
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => onInteractChange?.(false)}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.92, cursor: 'grabbing' }}
        onClick={triggerBurst}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Multiverse Portal Vortex"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 10, scale: 0.75 }}
            animate={{ opacity: 0, y: -30, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#B8FF3B] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <motion.div
          animate={reduceMotion ? undefined : { rotate: [0, 360] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: 'linear' }}
        >
          <svg viewBox="0 0 200 200" className="w-full h-auto drop-shadow-[0_0_16px_rgba(184,255,59,0.4)]">
            <defs>
              <radialGradient id={swirlId} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="28%" stopColor="#B8FF3B" />
                <stop offset="68%" stopColor="#16A34A" />
                <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.9" />
              </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="78" fill={`url(#${swirlId})`} stroke="#0E0E11" strokeWidth="4" />
            <path d="M 100 32 A 68 68 0 0 1 164 108" fill="none" stroke="#0E0E11" strokeWidth="5" strokeLinecap="round" strokeDasharray="12 10" />
            <path d="M 100 164 A 64 64 0 0 1 40 94" fill="none" stroke="#FF3B8B" strokeWidth="5" strokeLinecap="round" strokeDasharray="10 12" />
            <path d="M 100 58 C 126 58, 140 82, 132 106 C 122 132, 82 132, 70 110 C 60 88, 78 66, 98 70" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
          </svg>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Floating Zero-G Astro Rubber Duck inside a glass space helmet.
 */
export function CyberRubberDuck({
  onInteractChange,
  sizeClassName = 'w-[48px] sm:w-[58px] md:w-[66px]',
}: MultiverseModelProps) {
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const triggerBurst = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ QUACK!' }]);
    setTimeout(() => setBursts((prev) => prev.filter((item) => item.id !== id)), 800);
  };

  return (
    <div
      onPointerEnter={() => onInteractChange?.(true)}
      onPointerLeave={() => onInteractChange?.(false)}
      className="relative inline-flex items-center justify-center"
    >
      <motion.div
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.12 }}
        whileTap={{ scale: 0.92, cursor: 'grabbing' }}
        onClick={triggerBurst}
        animate={reduceMotion ? undefined : { rotate: [-12, 10, -12], y: [-4, 5, -4] }}
        transition={{
          rotate: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Space Rubber Duck"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 10, scale: 0.75 }}
            animate={{ opacity: 0, y: -30, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#FDE047] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg viewBox="0 0 200 200" className="w-full h-auto drop-shadow-[0_8px_0_rgba(250,204,21,0.25)]">
          {/* Duck Body */}
          <ellipse cx="102" cy="134" rx="52" ry="34" fill="#FDE047" stroke="#0E0E11" strokeWidth="4.5" />
          <path d="M 80 126 Q 112 122 126 138 Q 100 152 80 126 Z" fill="#FACC15" stroke="#0E0E11" strokeWidth="3.5" />
          {/* Duck Head */}
          <circle cx="88" cy="78" r="32" fill="#FDE047" stroke="#0E0E11" strokeWidth="4.5" />
          {/* Orange Bill */}
          <ellipse cx="56" cy="84" rx="18" ry="10" fill="#FB923C" stroke="#0E0E11" strokeWidth="3.5" />
          <circle cx="82" cy="72" r="5" fill="#0E0E11" />
          <circle cx="83" cy="70" r="1.8" fill="#FFFFFF" />
          {/* Transparent Space Bubble Helmet */}
          <circle cx="88" cy="76" r="44" fill="#38BDF8" fillOpacity="0.22" stroke="#93C5FD" strokeWidth="4" />
          <path d="M 60 48 Q 74 38 94 40" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </svg>
      </motion.div>
    </div>
  );
}
