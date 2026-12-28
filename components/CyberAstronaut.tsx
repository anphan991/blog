'use client';

import React, { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function CyberAstronaut() {
  const uid = useId().replace(/:/g, '');
  const suitGradId = `${uid}-suit`;
  const suitShadowId = `${uid}-shadow`;
  const visorGradId = `${uid}-visor`;
  const packGradId = `${uid}-pack`;
  const [sparkBursts, setSparkBursts] = useState<{ id: number; label: string }[]>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);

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

  const handlePoke = () => {
    const id = Date.now() + Math.random();
    setSparkBursts((prev) => [...prev.slice(-4), { id, label: '✦ WHEEE!' }]);
    setTimeout(() => {
      setSparkBursts((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={() => {
        mouseX.set(0);
        mouseY.set(0);
      }}
      className="relative inline-flex items-center justify-start pt-2"
    >
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.45}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96, cursor: 'grabbing' }}
        onClick={handlePoke}
        style={{
          rotateX: smoothRx,
          rotateY: smoothRy,
          transformPerspective: 900,
        }}
        animate={{
          y: [0, -5, 0],
          rotate: [-9, -4, -9],
        }}
        transition={{
          y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          rotate: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative cursor-grab select-none touch-none w-[54px] sm:w-[64px] md:w-[74px]"
        aria-label="Interactive standing cyber astronaut — Drag models to play"
      >
        {/* Corner hint tag */}
        <div className="absolute -top-2.5 -left-2 z-30 px-2 py-0.5 bg-[var(--accent-pink)] text-white border border-[#0e0e11] shadow-[2px_2px_0_#0e0e11] font-mono text-[7px] sm:text-[8px] font-black uppercase tracking-wider whitespace-nowrap">
          Drag models to play
        </div>

        {/* Sparkle burst on click */}
        {sparkBursts.map((spark, idx) => (
          <motion.span
            key={spark.id}
            initial={{ opacity: 1, y: 0, x: (idx - 1) * 18, scale: 0.7 }}
            animate={{ opacity: 0, y: -42, scale: 1.2 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute top-4 left-1/2 font-mono text-xs font-black text-[var(--accent-lime)] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40"
          >
            {spark.label}
          </motion.span>
        ))}

        {/* High-Craft Standing Cyber Astronaut tilted playfully left */}
        <svg
          viewBox="0 0 260 320"
          className="w-full h-auto drop-shadow-[0_12px_0_rgba(79,70,229,0.28)]"
          role="img"
          aria-label="Stylized standing cyber astronaut leaning slightly left"
        >
          <defs>
            <linearGradient id={suitGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EEF3FF" />
              <stop offset="50%" stopColor="#B5C9F8" />
              <stop offset="100%" stopColor="#6D8AE8" />
            </linearGradient>
            <linearGradient id={suitShadowId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94AEEB" />
              <stop offset="100%" stopColor="#4F69C8" />
            </linearGradient>
            <linearGradient id={visorGradId} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#1E2547" />
              <stop offset="50%" stopColor="#090B14" />
              <stop offset="100%" stopColor="#131936" />
            </linearGradient>
            <linearGradient id={packGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CBD9FA" />
              <stop offset="100%" stopColor="#5D77D6" />
            </linearGradient>
          </defs>

          {/* Soft Orbital Hover Shadow beneath boots */}
          <ellipse cx="128" cy="300" rx="54" ry="8" fill="#4F46E5" fillOpacity="0.22" />

          {/* Standing Figure Group tilted noticeably toward the left (-23deg) */}
          <g transform="translate(130, 172) rotate(-23) translate(-130, -172)">
            {/* Backpack / PLSS Unit mounted behind torso */}
            <rect
              x="74"
              y="124"
              width="112"
              height="84"
              rx="20"
              fill={`url(#${packGradId})`}
              stroke="#0E0E11"
              strokeWidth="4"
            />
            <line x1="90" y1="124" x2="84" y2="98" stroke="#0E0E11" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="84" cy="96" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.5" />

            {/* Cleanly Connected Left & Right Legs + Matching Boots */}
            {/* Left Leg */}
            <g transform="translate(106, 206) rotate(4)">
              <rect
                x="-16"
                y="0"
                width="34"
                height="58"
                rx="15"
                fill={`url(#${suitGradId})`}
                stroke="#0E0E11"
                strokeWidth="4.2"
              />
              <rect
                x="-15"
                y="32"
                width="32"
                height="9"
                rx="3"
                fill="#FF3B8B"
                stroke="#0E0E11"
                strokeWidth="2.5"
              />
              {/* Chunky Left Boot */}
              <rect
                x="-24"
                y="48"
                width="46"
                height="34"
                rx="14"
                fill="#DCE6FF"
                stroke="#0E0E11"
                strokeWidth="4.2"
              />
              <path d="M-14 74 H14" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" />
            </g>

            {/* Right Leg */}
            <g transform="translate(154, 206) rotate(-4)">
              <rect
                x="-18"
                y="0"
                width="34"
                height="58"
                rx="15"
                fill={`url(#${suitShadowId})`}
                stroke="#0E0E11"
                strokeWidth="4.2"
              />
              <rect
                x="-17"
                y="32"
                width="32"
                height="9"
                rx="3"
                fill="#FF3B8B"
                stroke="#0E0E11"
                strokeWidth="2.5"
              />
              {/* Chunky Right Boot */}
              <rect
                x="-20"
                y="48"
                width="46"
                height="34"
                rx="14"
                fill="#C4D4FB"
                stroke="#0E0E11"
                strokeWidth="4.2"
              />
              <path d="M-10 74 H18" stroke="#4F46E5" strokeWidth="3.5" strokeLinecap="round" />
            </g>

            {/* Main Standing Torso */}
            <rect
              x="82"
              y="124"
              width="96"
              height="92"
              rx="28"
              fill={`url(#${suitGradId})`}
              stroke="#0E0E11"
              strokeWidth="4.5"
            />
            <path d="M102 128 V212 M158 128 V212" stroke="#0E0E11" strokeOpacity="0.2" strokeWidth="2.5" strokeDasharray="5 5" />

            {/* Magenta Utility Belt */}
            <rect
              x="80"
              y="194"
              width="100"
              height="13"
              rx="5"
              fill="#FF3B8B"
              stroke="#0E0E11"
              strokeWidth="3"
            />

            {/* Chest Control Module */}
            <rect
              x="108"
              y="142"
              width="44"
              height="38"
              rx="9"
              fill="#FFFFFF"
              stroke="#0E0E11"
              strokeWidth="3"
            />
            <circle cx="121" cy="155" r="4.5" fill="#4F46E5" />
            <circle cx="139" cy="155" r="4.5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="1.5" />
            <rect x="118" y="166" width="24" height="5" rx="2" fill="#0E0E11" />

            {/* Left Arm angled outward-down */}
            <g transform="translate(86, 144) rotate(24)">
              <rect
                x="-14"
                y="0"
                width="28"
                height="54"
                rx="14"
                fill={`url(#${suitGradId})`}
                stroke="#0E0E11"
                strokeWidth="4"
              />
              <rect x="-13" y="30" width="26" height="8" rx="3" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2" />
              <ellipse cx="0" cy="56" rx="13" ry="12" fill="#DCE6FF" stroke="#0E0E11" strokeWidth="3.5" />
            </g>

            {/* Right Arm raised cheerfully */}
            <g transform="translate(174, 144) rotate(28)">
              <rect
                x="-14"
                y="-52"
                width="28"
                height="52"
                rx="14"
                fill={`url(#${suitGradId})`}
                stroke="#0E0E11"
                strokeWidth="4"
              />
              <rect x="-13" y="-36" width="26" height="8" rx="3" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2" />
              <ellipse cx="0" cy="-54" rx="13" ry="11" fill="#DCE6FF" stroke="#0E0E11" strokeWidth="3.5" />
              <path d="M-7 -63 L-9 -71 M0 -65 L0 -73 M7 -63 L9 -71" stroke="#0E0E11" strokeWidth="2.8" strokeLinecap="round" />
            </g>

            {/* Oversized Helmet & Glossy Dark Visor (gazing slightly left) */}
            <g transform="translate(130, 80)">
              <circle cx="0" cy="0" r="46" fill={`url(#${suitGradId})`} stroke="#0E0E11" strokeWidth="4.5" />
              <circle cx="-46" cy="0" r="8" fill="#4F46E5" stroke="#0E0E11" strokeWidth="3" />
              <circle cx="46" cy="0" r="8" fill="#4F46E5" stroke="#0E0E11" strokeWidth="3" />
              <ellipse
                cx="-4"
                cy="3"
                rx="32"
                ry="26"
                fill={`url(#${visorGradId})`}
                stroke="#0E0E11"
                strokeWidth="3.5"
              />
              <path
                d="M-24 -6 C-18 -18, -2 -20, 12 -14"
                stroke="#9CC2FF"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.88"
              />
              <text
                x="6"
                y="12"
                fill="#A98EFF"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="bold"
              >
                ✦
              </text>
            </g>
          </g>

          {/* Floating Cosmic Studio Accents */}
          <path
            d="M36 58 L40 68 L50 72 L40 76 L36 86 L32 76 L22 72 L32 68 Z"
            fill="#4F46E5"
            stroke="#0E0E11"
            strokeWidth="2"
          />
          <circle cx="222" cy="248" r="7" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.5" />
        </svg>
      </motion.div>
    </div>
  );
}
