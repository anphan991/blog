'use client';

import React, { useId, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

interface CyberSpaceshipProps {
  showBlaster?: boolean;
  onInteractChange?: (active: boolean) => void;
}

export default function CyberSpaceship({
  showBlaster = false,
  onInteractChange,
}: CyberSpaceshipProps) {
  const uid = useId().replace(/:/g, '');
  const hullGradId = `${uid}-hull`;
  const bellyGradId = `${uid}-belly`;
  const canopyGradId = `${uid}-canopy`;
  const plasmaGradId = `${uid}-plasma`;
  const [warping, setWarping] = useState(false);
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

  const handleLaunchWarp = () => {
    setWarping(true);
    setTimeout(() => setWarping(false), 700);
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev.slice(-3), { id, label: '✦ WARP!' }]);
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
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.95, cursor: 'grabbing' }}
        onClick={handleLaunchWarp}
        style={{
          rotateX: smoothRx,
          rotateY: smoothRy,
          transformPerspective: 900,
        }}
        animate={
          reduceMotion
            ? undefined
            : warping
              ? { x: [0, 12, -3, 0], y: [0, -10, 0], rotate: [-8, -2, -5] }
              : { y: [2, -7, 2], rotate: [-5, -1, -5] }
        }
        transition={
          warping
            ? { duration: 0.55, ease: 'easeOut' }
            : {
                y: { duration: 3.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 },
                rotate: { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
              }
        }
        className="relative cursor-grab select-none touch-none w-[70px] sm:w-[84px] md:w-[96px]"
        aria-label="Interactive Cyber Spaceship model"
      >
        {bursts.map((burst, idx) => (
          <motion.span
            key={burst.id}
            initial={{ opacity: 1, y: 0, x: (idx - 1) * 14, scale: 0.75 }}
            animate={{ opacity: 0, y: -40, scale: 1.15 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute top-3 left-1/2 font-mono text-xs font-black text-[var(--accent-lime)] drop-shadow-[0_2px_0_#0e0e11] pointer-events-none z-40 whitespace-nowrap"
          >
            {burst.label}
          </motion.span>
        ))}

        {/* Forward Blaster Bolts + Impact Spark Stream (aimed toward leading UFO) */}
        {showBlaster && !reduceMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[53%] left-[91%] -translate-y-1/2 w-[48px] sm:w-[70px] md:w-[90px] h-8 overflow-visible z-30"
          >
            <span
              className="blaster-bolt h-[3.5px] sm:h-[4px] w-4 sm:w-6 rounded-full bg-white shadow-[0_0_8px_#B8FF3B,0_0_14px_#38BDF8]"
              style={{ animationDelay: '0s' }}
            />
            <span
              className="blaster-bolt h-[3.5px] sm:h-[4px] w-4 sm:w-6 rounded-full bg-[#B8FF3B] shadow-[0_0_8px_#B8FF3B,0_0_14px_#38BDF8]"
              style={{ animationDelay: '0.28s' }}
            />
            <span
              className="blaster-bolt h-[3.5px] sm:h-[4px] w-4 sm:w-6 rounded-full bg-[#FF3B8B] shadow-[0_0_8px_#FF3B8B,0_0_14px_#B8FF3B]"
              style={{ animationDelay: '0.56s' }}
            />
            <motion.span
              animate={{ scale: [0.4, 1.35, 0.4], opacity: [0.25, 0.95, 0.25] }}
              transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-[#B8FF3B] shadow-[0_0_10px_#38BDF8]"
            />
          </div>
        )}

        {/* High-Craft 3D-Shaded Cyber Shuttle / Spaceship */}
        <svg
          viewBox="0 0 340 220"
          className="w-full h-auto drop-shadow-[0_12px_0_rgba(64,140,255,0.26)] overflow-visible"
          role="img"
          aria-label="Stylized orbital spaceship"
        >
          <defs>
            <linearGradient id={hullGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F1F5FF" />
              <stop offset="55%" stopColor="#B8CBF8" />
              <stop offset="100%" stopColor="#6E86E5" />
            </linearGradient>
            <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6376B8" />
              <stop offset="100%" stopColor="#2A335C" />
            </linearGradient>
            <linearGradient id={canopyGradId} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="48%" stopColor="#1E2B68" />
              <stop offset="100%" stopColor="#090D1D" />
            </linearGradient>
            <linearGradient id={plasmaGradId} x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#B8FF3B" />
              <stop offset="75%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Animated Twin Ion Plumes */}
          <motion.g
            animate={warping ? { scaleX: [1, 1.55, 1.15], opacity: [0.9, 1, 0.9] } : { scaleX: [0.85, 1.12, 0.85], opacity: [0.75, 1, 0.75] }}
            transition={{ duration: warping ? 0.25 : 0.9, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '84px 120px' }}
          >
            <path d="M 86 98 L 14 108 L 86 118 Z" fill={`url(#${plasmaGradId})`} />
            <path d="M 84 126 L 20 134 L 84 142 Z" fill={`url(#${plasmaGradId})`} />
          </motion.g>

          {/* Far Swept Upper Wing */}
          <polygon
            points="126,96 78,44 134,54 184,90"
            fill="#6D86E3"
            stroke="#0E0E11"
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {/* Dorsal Fin & Comm Antenna */}
          <polygon
            points="116,90 88,52 128,58 148,88"
            fill="#FF3B8B"
            stroke="#0E0E11"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="128" y1="54" x2="118" y2="30" stroke="#0E0E11" strokeWidth="3" strokeLinecap="round" />
          <circle cx="118" cy="28" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.5" />

          {/* Twin Engine Pods */}
          <rect x="78" y="94" width="38" height="22" rx="7" fill="#3B487E" stroke="#0E0E11" strokeWidth="3.5" />
          <rect x="76" y="122" width="40" height="22" rx="7" fill="#2A345E" stroke="#0E0E11" strokeWidth="3.5" />

          {/* Main Aerodynamic Shuttle Fuselage */}
          <path
            d="M 102 104 C 132 76, 214 72, 294 110 C 304 115, 304 126, 292 132 C 234 156, 148 158, 100 140 Z"
            fill={`url(#${hullGradId})`}
            stroke="#0E0E11"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />

          {/* Underside Heat-Shield belly */}
          <path
            d="M 104 134 C 154 152, 234 150, 290 128 C 284 138, 224 160, 144 154 C 118 151, 102 142, 104 134 Z"
            fill={`url(#${bellyGradId})`}
            stroke="#0E0E11"
            strokeWidth="3"
          />

          {/* Racing Wing Stripe */}
          <path d="M 136 122 L 246 116 L 238 128 L 130 132 Z" fill="#4F46E5" stroke="#0E0E11" strokeWidth="2.5" />
          <circle cx="156" cy="110" r="5" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="174" cy="109" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />

          {/* Cockpit Glass Canopy + Visor Glint */}
          <path
            d="M 190 88 C 216 74, 256 80, 268 104 C 242 108, 206 106, 190 88 Z"
            fill={`url(#${canopyGradId})`}
            stroke="#0E0E11"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 206 89 C 222 82, 240 84, 252 93" stroke="#9CC2FF" strokeWidth="3.5" strokeLinecap="round" />

          {/* Near Delta Stabilizer Wing */}
          <polygon
            points="120,126 68,168 134,174 188,136"
            fill={`url(#${hullGradId})`}
            stroke="#0E0E11"
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <polygon points="88,160 128,166 154,146 118,144" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2.5" />

          {/* Nav Sparkle & Orbital Beacon + Muzzle Flash */}
          {showBlaster && !reduceMotion && (
            <motion.g
              animate={{
                scale: warping ? [0.85, 1.65, 0.85] : [0.55, 1.25, 0.55],
                opacity: [0.35, 1, 0.35],
              }}
              transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '302px 118px' }}
            >
              <polygon
                points="302,102 308,113 324,118 308,123 302,134 297,123 287,118 297,113"
                fill="#B8FF3B"
                opacity="0.9"
              />
              <circle cx="303" cy="118" r="5" fill="#FFFFFF" />
            </motion.g>
          )}
          <circle cx="296" cy="118" r="5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2" />
          <path
            d="M 284 52 L 288 61 L 297 65 L 288 69 L 284 78 L 280 69 L 271 65 L 280 61 Z"
            fill="#F2BF1D"
            stroke="#0E0E11"
            strokeWidth="2"
          />
        </svg>
      </motion.div>
    </div>
  );
}
