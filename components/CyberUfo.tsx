'use client';

import React, { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface CyberUfoProps {
  onInteractChange?: (active: boolean) => void;
}

export default function CyberUfo({ onInteractChange }: CyberUfoProps) {
  const uid = useId().replace(/:/g, '');
  const hullGradId = `${uid}-hull`;
  const underGradId = `${uid}-under`;
  const domeGradId = `${uid}-dome`;
  const beamGradId = `${uid}-beam`;
  const [dodging, setDodging] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; label: string }[]>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothRx = useSpring(useTransform(mouseY, [-1, 1], [12, -12]), {
    stiffness: 180,
    damping: 20,
  });
  const smoothRy = useSpring(useTransform(mouseX, [-1, 1], [-14, 14]), {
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

  const handleEvadeBoost = () => {
    setDodging(true);
    setTimeout(() => setDodging(false), 620);
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-3), { id, label: '✦ EVADE!' }]);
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
        dragElastic={0.42}
        onDragStart={() => onInteractChange?.(true)}
        onDragEnd={() => setTimeout(() => onInteractChange?.(false), 380)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94, cursor: 'grabbing' }}
        onClick={handleEvadeBoost}
        style={{
          rotateX: smoothRx,
          rotateY: smoothRy,
          transformPerspective: 900,
        }}
        animate={
          reduceMotion
            ? undefined
            : dodging
              ? { y: [0, -14, 4, 0], rotate: [2, -10, 6, 3] }
              : { y: [-3, 6, -3], rotate: [2, 6, 2] }
        }
        transition={
          dodging
            ? { duration: 0.55, ease: 'easeOut' }
            : {
                y: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 3.8, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        className="relative cursor-grab select-none touch-none w-[62px] sm:w-[76px] md:w-[88px]"
        aria-label="Interactive Cyber UFO model"
      >
        {bursts.map((burst, idx) => (
          <motion.span
            key={burst.id}
            initial={{ opacity: 1, y: 0, x: (idx - 1) * 14, scale: 0.75 }}
            animate={{ opacity: 0, y: -38, scale: 1.15 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute top-1 left-1/2 font-mono text-xs font-black text-[#38BDF8] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {burst.label}
          </motion.span>
        ))}

        <svg
          viewBox="0 0 280 200"
          className="w-full h-auto drop-shadow-[0_10px_0_rgba(56,189,248,0.24)] overflow-visible"
          role="img"
          aria-label="Stylized flying saucer UFO"
        >
          <defs>
            <linearGradient id={hullGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EEF3FF" />
              <stop offset="52%" stopColor="#94AAF6" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
            <linearGradient id={underGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A5899" />
              <stop offset="100%" stopColor="#1B224A" />
            </linearGradient>
            <linearGradient id={domeGradId} x1="20%" y1="10%" x2="80%" y2="95%">
              <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#2563EB" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id={beamGradId} x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#B8FF3B" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#38BDF8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Subtle Rear Deflector Shield Arc (reacts toward trailing Spaceship) */}
          {!reduceMotion && (
            <motion.path
              d="M 22 92 Q 6 120 26 146"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeLinecap="round"
              animate={{ opacity: [0.15, 0.85, 0.2], scale: [0.96, 1.06, 0.96] }}
              transition={{ duration: 0.84, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '24px 118px' }}
            />
          )}

          {/* Faint Tractor Beam Shimmer underneath saucer */}
          <polygon points="104,138 176,138 202,192 78,192" fill={`url(#${beamGradId})`} />

          {/* Lower Gravity Thruster Core */}
          <ellipse cx="140" cy="136" rx="44" ry="12" fill={`url(#${underGradId})`} stroke="#0E0E11" strokeWidth="4" />
          <ellipse cx="140" cy="138" rx="22" ry="6" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.5" />

          {/* Glass Canopy Back Rim */}
          <path
            d="M 88 94 C 92 42, 188 42, 192 94 Z"
            fill="#141C3D"
            stroke="#0E0E11"
            strokeWidth="4"
          />

          {/* Cute Mini Alien Pilot inside the dome */}
          <g>
            <line x1="142" y1="62" x2="146" y2="49" stroke="#0E0E11" strokeWidth="3" strokeLinecap="round" />
            <circle cx="147" cy="47" r="4.5" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2.5" />
            <ellipse cx="142" cy="78" rx="21" ry="18" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="3" />
            <ellipse cx="134" cy="76" rx="4" ry="5.5" fill="#0E0E11" />
            <ellipse cx="147" cy="76" rx="4" ry="5.5" fill="#0E0E11" />
            <ellipse cx="158" cy="77" rx="3.2" ry="4.5" fill="#0E0E11" />
            <circle cx="135" cy="74" r="1.4" fill="#FFFFFF" />
            <circle cx="148" cy="74" r="1.4" fill="#FFFFFF" />
          </g>

          {/* Translucent Cyan Dome + Glint */}
          <path
            d="M 88 94 C 92 42, 188 42, 192 94 Z"
            fill={`url(#${domeGradId})`}
            stroke="#0E0E11"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path d="M 105 74 C 115 56, 134 52, 152 54" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.85" />

          {/* Main Flying Saucer Ring */}
          <ellipse
            cx="140"
            cy="108"
            rx="108"
            ry="29"
            fill={`url(#${hullGradId})`}
            stroke="#0E0E11"
            strokeWidth="4.5"
          />

          {/* Hot Pink Upper Speed Trim */}
          <path
            d="M 46 105 C 86 122, 194 122, 234 105"
            fill="none"
            stroke="#FF3B8B"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Blinking Navigation Rim Pods */}
          <motion.circle
            cx="62"
            cy="111"
            r="6"
            fill="#B8FF3B"
            stroke="#0E0E11"
            strokeWidth="2.5"
            animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: 0 }}
          />
          <motion.circle
            cx="101"
            cy="121"
            r="6.5"
            fill="#38BDF8"
            stroke="#0E0E11"
            strokeWidth="2.5"
            animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: 0.18 }}
          />
          <motion.circle
            cx="140"
            cy="124"
            r="7"
            fill="#FF3B8B"
            stroke="#0E0E11"
            strokeWidth="2.5"
            animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: 0.34 }}
          />
          <motion.circle
            cx="179"
            cy="121"
            r="6.5"
            fill="#38BDF8"
            stroke="#0E0E11"
            strokeWidth="2.5"
            animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: 0.5 }}
          />
          <motion.circle
            cx="218"
            cy="111"
            r="6"
            fill="#B8FF3B"
            stroke="#0E0E11"
            strokeWidth="2.5"
            animate={reduceMotion ? undefined : { opacity: [0.45, 1, 0.45] }}
            transition={{ duration: 0.65, repeat: Infinity, delay: 0.12 }}
          />

          {/* Tiny Leading Sparkle */}
          <path
            d="M 248 56 L 252 63 L 259 67 L 252 71 L 248 78 L 244 71 L 237 67 L 244 63 Z"
            fill="#F2BF1D"
            stroke="#0E0E11"
            strokeWidth="2"
          />
        </svg>
      </motion.div>
    </div>
  );
}
