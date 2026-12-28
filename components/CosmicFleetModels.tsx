'use client';

import React, { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface CosmicModelProps {
  onInteractChange?: (active: boolean) => void;
  sizeClassName?: string;
}

/**
 * Interactive Solar Hacking Satellite model with animated signal dish pings.
 */
export function CyberSatellite({
  onInteractChange,
  sizeClassName = 'w-[58px] sm:w-[70px] md:w-[82px]',
}: CosmicModelProps) {
  const uid = useId().replace(/:/g, '');
  const coreId = `${uid}-sat-core`;
  const panelId = `${uid}-sat-panel`;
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
    mouseX.set(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1);
    mouseY.set(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
  };

  const handlePing = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ PING!' }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 850);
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
        drag={!reduceMotion}
        dragSnapToOrigin
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 350)}
        whileHover={{ scale: 1.09 }}
        whileTap={{ scale: 0.94, cursor: 'grabbing' }}
        onClick={handlePing}
        style={{
          rotateX: smoothRx,
          rotateY: smoothRy,
          transformPerspective: 900,
        }}
        animate={
          reduceMotion
            ? undefined
            : {
                y: [-4, 6, -4],
                rotate: [-14, -7, -14],
              }
        }
        transition={{
          y: { duration: 4.4, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 5.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Cyber Satellite model"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 12, scale: 0.75 }}
            animate={{ opacity: 0, y: -32, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[var(--accent-lime)] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg
          viewBox="0 0 280 200"
          className="w-full h-auto drop-shadow-[0_10px_0_rgba(124,92,255,0.22)] overflow-visible"
          role="img"
          aria-label="Stylized orbital solar satellite"
        >
          <defs>
            <linearGradient id={coreId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="60%" stopColor="#F2BF1D" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id={panelId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="55%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>

          {/* Left Solar Wing + Grid Lines */}
          <rect x="14" y="64" width="76" height="44" rx="6" fill={`url(#${panelId})`} stroke="#0E0E11" strokeWidth="4" />
          <path d="M 38 64 V 108 M 64 64 V 108 M 14 86 H 90" stroke="#93C5FD" strokeWidth="2.2" />
          <line x1="90" y1="86" x2="112" y2="86" stroke="#0E0E11" strokeWidth="5" />

          {/* Right Solar Wing + Grid Lines */}
          <rect x="190" y="64" width="76" height="44" rx="6" fill={`url(#${panelId})`} stroke="#0E0E11" strokeWidth="4" />
          <path d="M 214 64 V 108 M 240 64 V 108 M 190 86 H 266" stroke="#93C5FD" strokeWidth="2.2" />
          <line x1="168" y1="86" x2="190" y2="86" stroke="#0E0E11" strokeWidth="5" />

          {/* Satellite Gold Foil Bus */}
          <rect x="110" y="54" width="60" height="64" rx="12" fill={`url(#${coreId})`} stroke="#0E0E11" strokeWidth="4.5" />
          <rect x="122" y="68" width="36" height="22" rx="5" fill="#14182E" stroke="#0E0E11" strokeWidth="2.5" />
          <circle cx="133" cy="79" r="3.5" fill="#B8FF3B" />
          <circle cx="147" cy="79" r="3.5" fill="#FF3B8B" />

          {/* Parabolic Radio Dish underneath */}
          <path d="M 118 118 C 122 146, 158 146, 162 118 Z" fill="#E0E7FF" stroke="#0E0E11" strokeWidth="4" />
          <line x1="140" y1="138" x2="140" y2="154" stroke="#0E0E11" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="140" cy="156" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.5" />

          {/* Animated Telemetry Ping Waves */}
          {!reduceMotion && (
            <motion.path
              d="M 118 168 Q 140 184 162 168"
              fill="none"
              stroke="#B8FF3B"
              strokeWidth="3.5"
              strokeLinecap="round"
              animate={{ opacity: [0.9, 0.15, 0.9], scale: [0.85, 1.18, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '140px 168px' }}
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Interactive Neon Cyber Comet / Star-Meteor shooting along parabolic arcs.
 */
export function CyberComet({
  onInteractChange,
  sizeClassName = 'w-[64px] sm:w-[78px] md:w-[90px]',
}: CosmicModelProps) {
  const uid = useId().replace(/:/g, '');
  const tailId = `${uid}-comet-tail`;
  const rockId = `${uid}-comet-rock`;
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const handleZoom = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ NYOOM!' }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 850);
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
        onClick={handleZoom}
        animate={
          reduceMotion
            ? undefined
            : {
                y: [-3, 5, -3],
                rotate: [-4, 2, -4],
              }
        }
        transition={{
          y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Cyber Comet model"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 12, scale: 0.75 }}
            animate={{ opacity: 0, y: -32, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#FF3B8B] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg
          viewBox="0 0 280 160"
          className="w-full h-auto drop-shadow-[0_8px_0_rgba(255,59,139,0.22)] overflow-visible"
          role="img"
          aria-label="Stylized neon cyber comet"
        >
          <defs>
            <linearGradient id={tailId} x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#38BDF8" />
              <stop offset="68%" stopColor="#FF3B8B" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={rockId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFF" />
              <stop offset="55%" stopColor="#A5B4FC" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>

          {/* Animated Plasma Streak Tail */}
          <motion.g
            animate={reduceMotion ? undefined : { scaleX: [0.88, 1.16, 0.88], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '192px 80px' }}
          >
            <path d="M 192 52 L 10 42 L 178 80 L 24 114 L 192 106 Z" fill={`url(#${tailId})`} />
          </motion.g>

          {/* Faceted Crystal Comet Core */}
          <polygon
            points="178,44 226,42 256,78 228,116 176,112 162,78"
            fill={`url(#${rockId})`}
            stroke="#0E0E11"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <polygon points="186,56 220,55 236,78 216,100" fill="#E0E7FF" opacity="0.5" />

          {/* Cheeky Star Eye & Glint */}
          <circle cx="212" cy="74" r="5" fill="#0E0E11" />
          <circle cx="232" cy="76" r="4.5" fill="#0E0E11" />
          <circle cx="214" cy="72" r="1.8" fill="#FFFFFF" />
          <circle cx="234" cy="74" r="1.8" fill="#FFFFFF" />
          <path d="M 218 89 Q 224 94 230 89" stroke="#FF3B8B" strokeWidth="3.5" strokeLinecap="round" fill="none" />

          {/* Sparkles */}
          <path d="M 92 26 L 95 32 L 101 35 L 95 38 L 92 44 L 89 38 L 83 35 L 89 32 Z" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="136" cy="126" r="5" fill="#38BDF8" stroke="#0E0E11" strokeWidth="2" />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Interactive Ringed Cyber Planet (Saturn) with orbiting mini moon.
 */
export function CyberSaturn({
  onInteractChange,
  sizeClassName = 'w-[56px] sm:w-[66px] md:w-[76px]',
}: CosmicModelProps) {
  const uid = useId().replace(/:/g, '');
  const planetId = `${uid}-saturn-body`;
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const reduceMotion = useReducedMotion();

  const handleOrbit = () => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-2), { id, label: '✦ ORBIT!' }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 850);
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
        onClick={handleOrbit}
        animate={
          reduceMotion
            ? undefined
            : {
                y: [-5, 5, -5],
                rotate: [-8, 4, -8],
              }
        }
        transition={{
          y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 6.4, repeat: Infinity, ease: 'easeInOut' },
        }}
        className={`relative cursor-grab select-none touch-none ${sizeClassName}`}
        aria-label="Interactive Ringed Planet model"
      >
        {bursts.map((b, i) => (
          <motion.span
            key={b.id}
            initial={{ opacity: 1, y: 0, x: (i - 1) * 12, scale: 0.75 }}
            animate={{ opacity: 0, y: -32, scale: 1.1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="absolute -top-1 left-1/2 font-mono text-[11px] font-black text-[#38BDF8] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {b.label}
          </motion.span>
        ))}

        <svg
          viewBox="0 0 240 200"
          className="w-full h-auto drop-shadow-[0_10px_0_rgba(64,140,255,0.22)] overflow-visible"
          role="img"
          aria-label="Stylized ringed cosmic planet"
        >
          <defs>
            <linearGradient id={planetId} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="50%" stopColor="#7C5CFF" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>

          {/* Back half of Tilted Orbital Ring */}
          <path
            d="M 24 114 C 14 78, 226 52, 216 88"
            fill="none"
            stroke="#B8FF3B"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 24 114 C 14 78, 226 52, 216 88"
            fill="none"
            stroke="#0E0E11"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Main Planet Sphere */}
          <circle cx="120" cy="100" r="56" fill={`url(#${planetId})`} stroke="#0E0E11" strokeWidth="4.5" />
          <path d="M 74 82 Q 120 96 168 78" stroke="#FF3B8B" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.85" />
          <path d="M 76 116 Q 124 128 166 110" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.7" />
          <circle cx="96" cy="72" r="9" fill="#FFFFFF" fillOpacity="0.25" />

          {/* Front half of Tilted Orbital Ring */}
          <path
            d="M 24 114 C 34 150, 226 124, 216 88"
            fill="none"
            stroke="#FF3B8B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M 24 114 C 34 150, 226 124, 216 88"
            fill="none"
            stroke="#0E0E11"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Tiny Moonlet */}
          <circle cx="48" cy="48" r="11" fill="#F2BF1D" stroke="#0E0E11" strokeWidth="3.5" />
        </svg>
      </motion.div>
    </div>
  );
}
