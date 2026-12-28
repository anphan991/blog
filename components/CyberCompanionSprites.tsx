'use client';

import React, { useId } from 'react';

export type CompanionMood =
  | 'chill'
  | 'happy'
  | 'dance'
  | 'hack'
  | 'angry'
  | 'shield'
  | 'sleep'
  | 'dizzy'
  | 'dead'
  | 'overclock'
  | 'yeet';

export type ChassisModel = 'tux' | 'kitsune' | 'kuro' | 'cow';
export type ArmorMod = 'std' | 'halo' | 'drones' | 'overdrive';

interface CyberCompanionSpritesProps {
  chassis: ChassisModel;
  activeMood: CompanionMood;
  armorMod: ArmorMod;
  accent: string;
  firewallActive: boolean;
  raveMode: boolean;
  chaosFx: boolean;
  abductActive: boolean;
  bgmPlaying: boolean;
  unitGroupRef: React.RefObject<SVGGElement | null>;
  headGroupRef: React.RefObject<SVGGElement | null>;
  eyeGroupRef: React.RefObject<SVGGElement | null>;
  blinkLidRef: React.RefObject<SVGRectElement | null>;
  leftLimbRef: React.RefObject<SVGGElement | null>;
  rightLimbRef: React.RefObject<SVGGElement | null>;
  tailOrCloakRef: React.RefObject<SVGGElement | null>;
  coreGlowRef: React.RefObject<SVGCircleElement | null>;
  bitsOrbitRef: React.RefObject<SVGGElement | null>;
  shieldOrbitRef: React.RefObject<SVGGElement | null>;
  wavePathRef: React.RefObject<SVGPathElement | null>;
}

export default function CyberCompanionSprites({
  chassis,
  activeMood,
  armorMod,
  accent,
  firewallActive,
  raveMode,
  chaosFx,
  abductActive,
  bgmPlaying,
  unitGroupRef,
  headGroupRef,
  eyeGroupRef,
  blinkLidRef,
  leftLimbRef,
  rightLimbRef,
  tailOrCloakRef,
  coreGlowRef,
  bitsOrbitRef,
  shieldOrbitRef,
  wavePathRef,
}: CyberCompanionSpritesProps) {
  const uid = useId().replace(/:/g, '');
  const ids = {
    carbon: `${uid}-carbon`,
    cryo: `${uid}-cryo`,
    foxFur: `${uid}-foxfur`,
    kuroSuit: `${uid}-kuro`,
    visor: `${uid}-visor`,
    core: `${uid}-core`,
    glow: `${uid}-glow`,
    beam: `${uid}-beam`,
    horizon: `${uid}-horizon`,
  };

  const renderPhosphorOptics = () => {
    const eyeColor =
      activeMood === 'dead' || activeMood === 'angry'
        ? '#EF4444'
        : activeMood === 'overclock'
          ? '#FBBF24'
          : activeMood === 'hack'
            ? '#B8FF3B'
            : activeMood === 'yeet'
              ? '#FF3B8B'
              : '#60A5FA';

    return (
      <g ref={eyeGroupRef}>
        {activeMood === 'dead' ? (
          <>
            <path d="M88 61 L98 71 M98 61 L88 71" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
            <path d="M122 61 L132 71 M132 61 L122 71" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : activeMood === 'sleep' ? (
          <>
            <line x1="86" y1="67" x2="100" y2="67" stroke="#60A5FA" strokeWidth="2.6" strokeLinecap="round" />
            <line x1="120" y1="67" x2="134" y2="67" stroke="#60A5FA" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : activeMood === 'angry' ? (
          <>
            <polygon points="85,60 101,65 100,70 85,68" fill="#EF4444" filter={`url(#${ids.glow})`} />
            <polygon points="135,60 119,65 120,70 135,68" fill="#EF4444" filter={`url(#${ids.glow})`} />
          </>
        ) : activeMood === 'happy' || activeMood === 'dance' ? (
          <>
            <path
              d="M86 69 L93 61 L100 69"
              stroke={eyeColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              filter={`url(#${ids.glow})`}
            />
            <path
              d="M120 69 L127 61 L134 69"
              stroke={eyeColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              filter={`url(#${ids.glow})`}
            />
          </>
        ) : activeMood === 'dizzy' || activeMood === 'yeet' ? (
          <>
            <circle cx="93" cy="66" r="5.5" stroke="#FF3B8B" strokeWidth="2.5" strokeDasharray="4 2" fill="none" />
            <circle cx="127" cy="66" r="5.5" stroke="#B8FF3B" strokeWidth="2.5" strokeDasharray="4 2" fill="none" />
          </>
        ) : (
          <>
            <rect x="86" y="61.5" width="13" height="8" rx="3" fill={eyeColor} filter={`url(#${ids.glow})`} />
            <rect x="88.5" y="63" width="4" height="2.4" rx="1" fill="#FFFFFF" fillOpacity="0.95" />
            <rect x="121" y="61.5" width="13" height="8" rx="3" fill={eyeColor} filter={`url(#${ids.glow})`} />
            <rect x="123.5" y="63" width="4" height="2.4" rx="1" fill="#FFFFFF" fillOpacity="0.95" />
          </>
        )}

        <rect
          ref={blinkLidRef}
          x="82"
          y="58"
          width="56"
          height="16"
          rx="4"
          fill="#06080F"
          style={{
            transformOrigin: '110px 58px',
            transform: 'scaleY(0)',
            transition: 'transform 0.06s linear',
          }}
        />
      </g>
    );
  };

  const renderArmorMod = () => {
    if (armorMod === 'std') return null;

    if (armorMod === 'halo') {
      return (
        <g pointerEvents="none">
          <ellipse
            cx="110"
            cy="15"
            rx="31"
            ry="6.5"
            stroke="#0E0E11"
            strokeWidth="5"
            fill="none"
          />
          <ellipse
            cx="110"
            cy="15"
            rx="31"
            ry="6.5"
            stroke="#B8FF3B"
            strokeWidth="2.6"
            strokeDasharray="10 4"
            fill="none"
            filter={`url(#${ids.glow})`}
          />
          <polygon points="110,5 113,11 119,12 113,14 110,20 107,14 101,12 107,11" fill="#FDE047" stroke="#0E0E11" strokeWidth="1.2" />
        </g>
      );
    }

    if (armorMod === 'drones') {
      return (
        <g ref={bitsOrbitRef} style={{ transformOrigin: '110px 82px', willChange: 'transform' }} pointerEvents="none">
          {/* Left Floating Mini Beat-Pod */}
          <g transform="translate(34, 54)">
            <circle cx="0" cy="0" r="9.5" fill="#B8FF3B" stroke="#0E0E11" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="4" fill="#0E0E11" />
            <circle cx="-1" cy="-1" r="1.4" fill="#FFFFFF" />
          </g>
          {/* Right Floating Mini Beat-Pod */}
          <g transform="translate(186, 54)">
            <circle cx="0" cy="0" r="9.5" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="4" fill="#0E0E11" />
            <circle cx="-1" cy="-1" r="1.4" fill="#FFFFFF" />
          </g>
        </g>
      );
    }

    if (armorMod === 'overdrive') {
      return (
        <g pointerEvents="none">
          <polygon points="44,44 54,32 51,42 60,42 47,57 50,46" fill="#FDE047" stroke="#0E0E11" strokeWidth="1.8" strokeLinejoin="round" />
          <polygon points="176,44 166,32 169,42 160,42 173,57 170,46" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M52 104 L40 94 L49 85" stroke="#B8FF3B" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M168 104 L180 94 L171 85" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </g>
      );
    }

    return null;
  };

  const highEnergy = raveMode || chaosFx || bgmPlaying || activeMood === 'yeet' || activeMood === 'overclock';

  return (
    <svg
      viewBox="0 0 220 155"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-[235px] h-[166px] sm:w-[310px] sm:h-[214px] z-10 overflow-visible pointer-events-none shrink-0"
    >
      <defs>
        <linearGradient id={ids.carbon} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={ids.cryo} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="75%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={ids.foxFur} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={ids.kuroSuit} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#312E81" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={ids.visor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <radialGradient id={ids.core} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor={accent} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.beam} x1="50%" y1="0" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#B8FF3B" stopOpacity="0.68" />
          <stop offset="70%" stopColor="#38BDF8" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#B8FF3B" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.horizon} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={highEnergy ? '#FF3B8B' : '#7C5CFF'} stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0B0E1D" stopOpacity="0" />
        </linearGradient>
        <filter id={ids.glow} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ══ COSMIC COMIC-ARCADE STAGE BACKDROP ══ */}
      {/* Synthwave Perspective Horizon Grid */}
      <g pointerEvents="none">
        <rect x="-25" y="122" width="270" height="42" fill={`url(#${ids.horizon})`} />
        <line x1="-25" y1="122" x2="245" y2="122" stroke={highEnergy ? '#FF3B8B' : '#7C5CFF'} strokeOpacity="0.55" strokeWidth="1.2" />
        <line x1="-15" y1="132" x2="235" y2="132" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="0.9" />
        <line x1="-25" y1="145" x2="245" y2="145" stroke="#38BDF8" strokeOpacity="0.16" strokeWidth="0.9" />
        {[-12, 26, 62, 110, 158, 194, 232].map((gx, idx) => (
          <line
            key={gx}
            x1={110 + (gx - 110) * 0.48}
            y1="122"
            x2={gx + (idx - 3) * 14}
            y2="160"
            stroke={highEnergy ? '#FF3B8B' : '#7C5CFF'}
            strokeOpacity="0.24"
            strokeWidth="0.9"
          />
        ))}
      </g>

      {/* Toy Saturn & Celestial Star Stickers in Upper Corners */}
      <g pointerEvents="none" opacity={firewallActive ? 0.45 : 0.92}>
        {/* Left Ringed Sticker Planet */}
        <g transform="translate(22, 28) rotate(-14)">
          <circle cx="0" cy="0" r="10.5" fill="#7C5CFF" stroke="#0E0E11" strokeWidth="2" />
          <path d="M-4 -4 Q0 -7 4 -3" stroke="#A78BFA" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <ellipse cx="0" cy="1" rx="17.5" ry="4.8" stroke="#B8FF3B" strokeWidth="2" fill="none" />
        </g>

        {/* Right Crescent + Star Sticker */}
        <g transform="translate(198, 26)">
          <circle cx="0" cy="0" r="8.5" fill="#FDE047" stroke="#0E0E11" strokeWidth="2" />
          <circle cx="3.5" cy="-2" r="6.8" fill="#130E30" />
        </g>

        {/* Tiny Background Sparkles */}
        <polygon points="56,14 58,19 63,21 58,23 56,28 54,23 49,21 54,19" fill="#B8FF3B" opacity="0.7" />
        <polygon points="166,46 167.5,49.5 171,51 167.5,52.5 166,56 164.5,52.5 161,51 164.5,49.5" fill="#38BDF8" opacity="0.75" />
        <circle cx="42" cy="94" r="2.2" fill="#FF3B8B" opacity="0.65" />
        <circle cx="182" cy="92" r="2.2" fill="#FDE047" opacity="0.65" />
      </g>

      {/* Alien Cow Abduction Tractor Beam */}
      {abductActive && (
        <g pointerEvents="none">
          <polygon points="88,6 132,6 178,152 42,152" fill={`url(#${ids.beam})`} />
          <ellipse cx="110" cy="7" rx="34" ry="8.5" fill="#94A3B8" stroke="#0E0E11" strokeWidth="2.2" />
          <ellipse cx="110" cy="7" rx="22" ry="4" fill="#B8FF3B" opacity="0.55" />
          <path d="M95 4 C100 -7, 120 -7, 125 4 Z" fill="#38BDF8" stroke="#0E0E11" strokeWidth="1.8" />
        </g>
      )}

      {/* Disco Rave Cones */}
      {(raveMode || chaosFx || bgmPlaying) && (
        <g pointerEvents="none" opacity={raveMode || chaosFx ? 0.24 : 0.12}>
          <polygon points="-10,-10 132,155 76,155" fill="#FF3B8B" />
          <polygon points="230,-10 144,155 88,155" fill="#B8FF3B" />
        </g>
      )}

      {/* Live Audio / Telemetry Waveform */}
      <path
        ref={wavePathRef}
        d="M 0 75 L 220 75"
        stroke={highEnergy ? '#B8FF3B' : accent}
        strokeOpacity={highEnergy ? 0.55 : 0.24}
        strokeWidth={highEnergy ? '2' : '1.3'}
        fill="none"
      />

      {/* Hover Warp Portal Pad */}
      <g pointerEvents="none">
        <ellipse cx="110" cy="142" rx="48" ry="8" fill={accent} fillOpacity="0.22" />
        <ellipse cx="110" cy="142" rx="35" ry="4.5" fill="#0B0E1D" stroke={highEnergy ? '#B8FF3B' : accent} strokeWidth="1.8" />
        <ellipse cx="110" cy="142" rx="20" ry="2.2" fill={highEnergy ? '#FF3B8B' : '#38BDF8'} fillOpacity="0.65" />
      </g>

      {/* 360° Orbital Firewall Shield Ring */}
      {firewallActive && (
        <g ref={shieldOrbitRef} style={{ transformOrigin: '110px 80px', willChange: 'transform' }}>
          <circle cx="110" cy="80" r="62" stroke="#38BDF8" strokeOpacity="0.24" strokeWidth="1.2" strokeDasharray="3 5" />
          <path
            d="M 157.5 40.2 A 62 62 0 0 1 157.5 119.8"
            stroke="#B8FF3B"
            strokeWidth="5.5"
            strokeLinecap="round"
            fill="none"
            filter={`url(#${ids.glow})`}
          />
          <path
            d="M 161.5 46 A 66 66 0 0 1 161.5 114"
            stroke="#E0F2FE"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* ══ UNIFIED CARTOON-TOY STICKER MASCOTS (MOO_C137 STYLE) ══ */}
      <g ref={unitGroupRef} style={{ transformOrigin: '110px 82px', willChange: 'transform' }}>
        {chassis === 'tux' && (
          <>
            {/* Chubby Cartoon Penguin Feet */}
            <rect x="76" y="127" width="27" height="12" rx="6" fill="#FB923C" stroke="#0E0E11" strokeWidth="2.3" />
            <rect x="117" y="127" width="27" height="12" rx="6" fill="#FB923C" stroke="#0E0E11" strokeWidth="2.3" />

            {/* Articulated Rounded Penguin Flippers */}
            <g ref={leftLimbRef} style={{ transformOrigin: '66px 96px' }}>
              <rect x="49" y="88" width="20" height="34" rx="10" transform="rotate(14 59 105)" fill={`url(#${ids.carbon})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="52" y="108" width="12" height="7" rx="3.5" transform="rotate(14 58 111)" fill="#38BDF8" stroke="#0E0E11" strokeWidth="1.6" />
            </g>
            <g ref={rightLimbRef} style={{ transformOrigin: '154px 96px' }}>
              <rect x="151" y="88" width="20" height="34" rx="10" transform="rotate(-14 161 105)" fill={`url(#${ids.carbon})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="156" y="108" width="12" height="7" rx="3.5" transform="rotate(-14 162 111)" fill="#38BDF8" stroke="#0E0E11" strokeWidth="1.6" />
            </g>

            {/* Plump Rounded Penguin Torso & Cream Belly Patch */}
            <rect x="70" y="80" width="80" height="54" rx="26" fill={`url(#${ids.carbon})`} stroke="#0E0E11" strokeWidth="2.5" />
            <ellipse cx="110" cy="110" rx="26" ry="20" fill={`url(#${ids.cryo})`} stroke="#0E0E11" strokeWidth="2" />

            {/* Belly Power Button Core */}
            <circle cx="110" cy="108" r="8.5" fill="#0F172A" stroke="#0E0E11" strokeWidth="2" />
            <circle ref={coreGlowRef} cx="110" cy="108" r="5" fill={`url(#${ids.core})`} />

            {/* Chubby Penguin Head + Antenna + Visor + Big Orange Beak */}
            <g ref={headGroupRef}>
              <line x1="110" y1="24" x2="110" y2="34" stroke="#0E0E11" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="110" cy="21" r="5" fill="#38BDF8" stroke="#0E0E11" strokeWidth="2.2" />

              <rect x="74" y="34" width="72" height="52" rx="24" fill={`url(#${ids.carbon})`} stroke="#0E0E11" strokeWidth="2.5" />
              {/* Cute White Cheek Puffs + Rosy Blush */}
              <ellipse cx="90" cy="68" rx="14" ry="12" fill="#F8FAFC" />
              <ellipse cx="130" cy="68" rx="14" ry="12" fill="#F8FAFC" />
              <rect x="82" y="70" width="56" height="14" rx="7" fill="#F8FAFC" />

              {/* Cyber Glasses/Visor */}
              <rect x="81" y="53" width="58" height="22" rx="8" fill={`url(#${ids.visor})`} stroke="#38BDF8" strokeWidth="1.8" />
              {renderPhosphorOptics()}

              {/* Rosy Cheeks & Chunky Orange Beak */}
              <ellipse cx="83" cy="79" rx="5" ry="2.8" fill="#FDA4AF" />
              <ellipse cx="137" cy="79" rx="5" ry="2.8" fill="#FDA4AF" />
              <ellipse cx="110" cy="80" rx="15" ry="7.5" fill="#FB923C" stroke="#0E0E11" strokeWidth="2.2" />
              <path d="M99 80 Q110 85 121 80" stroke="#0E0E11" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            </g>
          </>
        )}

        {chassis === 'kitsune' && (
          <>
            {/* Big Billowing Cartoon Fox Tail */}
            <g ref={tailOrCloakRef} style={{ transformOrigin: '136px 114px' }}>
              <path
                d="M136 116 C164 118 188 94 182 68 C178 55 162 56 156 72 C150 86 144 96 136 102 Z"
                fill={`url(#${ids.foxFur})`}
                stroke="#0E0E11"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M170 60 C179 58 184 68 179 79 C174 82 167 74 166 66 Z"
                fill="#FFFBEB"
                stroke="#0E0E11"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </g>

            {/* Plump Fox Body & Fluffy Cream Bib */}
            <rect x="74" y="84" width="72" height="48" rx="22" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.5" />
            <path
              d="M90 88 C95 85 125 85 130 88 C134 104 124 124 110 128 C96 124 86 104 90 88 Z"
              fill="#FFFBEB"
              stroke="#0E0E11"
              strokeWidth="2"
            />
            <circle cx="110" cy="108" r="8" fill="#0F172A" stroke="#0E0E11" strokeWidth="2" />
            <circle ref={coreGlowRef} cx="110" cy="108" r="4.8" fill={`url(#${ids.core})`} />

            {/* Articulated Fox Paws */}
            <g ref={leftLimbRef} style={{ transformOrigin: '66px 96px' }}>
              <rect x="53" y="88" width="18" height="32" rx="9" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="54" y="108" width="16" height="12" rx="6" fill="#1E293B" stroke="#0E0E11" strokeWidth="2" />
            </g>
            <g ref={rightLimbRef} style={{ transformOrigin: '154px 96px' }}>
              <rect x="149" y="88" width="18" height="32" rx="9" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="150" y="108" width="16" height="12" rx="6" fill="#1E293B" stroke="#0E0E11" strokeWidth="2" />
            </g>

            {/* Plump Cartoon Fox Head + Big Ears + Cream Cheeks */}
            <g ref={headGroupRef}>
              {/* Left & Right Big Fox Ears */}
              <path d="M76 54 L62 18 L99 38 Z" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M76 48 L69 27 L91 40 Z" fill="#FED7AA" />
              <path d="M62 18 L73 25 L67 31 Z" fill="#0E0E11" />

              <path d="M144 54 L158 18 L121 38 Z" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M144 48 L151 27 L129 40 Z" fill="#FED7AA" />
              <path d="M158 18 L147 25 L153 31 Z" fill="#0E0E11" />

              {/* Head & Cream Cheek Puffs */}
              <rect x="74" y="36" width="72" height="54" rx="24" fill={`url(#${ids.foxFur})`} stroke="#0E0E11" strokeWidth="2.5" />
              <ellipse cx="90" cy="76" rx="16" ry="12" fill="#FFFBEB" />
              <ellipse cx="130" cy="76" rx="16" ry="12" fill="#FFFBEB" />

              {/* Fox Cyber Visor */}
              <rect x="81" y="53" width="58" height="22" rx="8" fill={`url(#${ids.visor})`} stroke={accent} strokeWidth="1.8" />
              {renderPhosphorOptics()}

              {/* Rosy Cheeks, Little Nose & Whisker Smile */}
              <ellipse cx="83" cy="80" rx="5" ry="2.8" fill="#FDA4AF" />
              <ellipse cx="137" cy="80" rx="5" ry="2.8" fill="#FDA4AF" />
              <polygon points="106,78 114,78 110,83" fill="#0E0E11" />
              <path d="M104 84 Q110 87 116 84" stroke="#0E0E11" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </g>
          </>
        )}

        {chassis === 'kuro' && (
          <>
            {/* Chunky Toy Katana Sheathed Behind Back */}
            <g pointerEvents="none">
              <line x1="60" y1="128" x2="164" y2="26" stroke="#0E0E11" strokeWidth="9" strokeLinecap="round" />
              <line x1="60" y1="128" x2="164" y2="26" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="145" y1="36" x2="154" y2="45" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" />
              <circle cx="165" cy="25" r="4" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.8" />
            </g>

            {/* Playful Curving Cat Tail */}
            <g ref={tailOrCloakRef} style={{ transformOrigin: '146px 116px' }}>
              <path
                d="M144 118 Q174 118 174 96 Q174 84 166 84"
                stroke="#0E0E11"
                strokeWidth="9.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M144 118 Q174 118 174 96 Q174 84 166 84"
                stroke="#312E81"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="165" cy="84" r="3.6" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.4" />
            </g>

            {/* Chubby Ninja Cat Torso */}
            <rect x="74" y="84" width="72" height="48" rx="22" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.5" />

            {/* Bright Magenta Ninja Collar Scarf + Flowing Tails */}
            <path d="M77 86 Q110 96 143 86 L140 97 Q110 106 80 97 Z" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="2.1" />
            <circle cx="110" cy="112" r="8" fill="#0F172A" stroke="#0E0E11" strokeWidth="2" />
            <circle ref={coreGlowRef} cx="110" cy="112" r="4.8" fill={`url(#${ids.core})`} />

            {/* Rounded Kitty Paws with Wrist Wraps */}
            <g ref={leftLimbRef} style={{ transformOrigin: '66px 96px' }}>
              <rect x="53" y="88" width="18" height="32" rx="9" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="53" y="104" width="18" height="6" rx="2" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.6" />
            </g>
            <g ref={rightLimbRef} style={{ transformOrigin: '154px 96px' }}>
              <rect x="149" y="88" width="18" height="32" rx="9" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="149" y="104" width="18" height="6" rx="2" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.6" />
            </g>

            {/* Plump Kitty Head + Pointy Cat Ears + Headband */}
            <g ref={headGroupRef}>
              <path d="M76 52 L66 22 L100 38 Z" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M78 46 L72 29 L93 39 Z" fill="#FF3B8B" />
              <path d="M144 52 L154 22 L120 38 Z" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.4" strokeLinejoin="round" />
              <path d="M142 46 L148 29 L127 39 Z" fill="#FF3B8B" />

              <rect x="74" y="36" width="72" height="54" rx="23" fill={`url(#${ids.kuroSuit})`} stroke="#0E0E11" strokeWidth="2.5" />
              {/* Headband Strip + Glowing Gem */}
              <rect x="75" y="42" width="70" height="8" rx="3" fill="#FF3B8B" stroke="#0E0E11" strokeWidth="1.8" />
              <rect x="103" y="40" width="14" height="12" rx="3" fill="#FDE047" stroke="#0E0E11" strokeWidth="1.6" />

              {/* Kitty Cyber Visor */}
              <rect x="81" y="53" width="58" height="22" rx="8" fill={`url(#${ids.visor})`} stroke={accent} strokeWidth="1.8" />
              {renderPhosphorOptics()}

              {/* Rosy Cheeks & Cute Cat Mouth (:3) */}
              <ellipse cx="83" cy="79" rx="5" ry="2.6" fill="#FDA4AF" />
              <ellipse cx="137" cy="79" rx="5" ry="2.6" fill="#FDA4AF" />
              <polygon points="107,77 113,77 110,80" fill="#FDA4AF" />
              <path d="M103 82 Q106.5 85.5 110 81.5 Q113.5 85.5 117 82" stroke="#F8FAFC" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            </g>
          </>
        )}

        {chassis === 'cow' && (
          <>
            {/* Tail Swisher */}
            <g ref={tailOrCloakRef} style={{ transformOrigin: '148px 110px' }}>
              <path d="M148 110 Q174 106 172 126" stroke="#E2E8F0" strokeWidth="3.5" strokeLinecap="round" fill="none" />
              <ellipse cx="172" cy="130" rx="5" ry="7" fill="#0E0E11" stroke={accent} strokeWidth="1.5" />
            </g>

            {/* Armored Dairy Body + Cow Spots */}
            <rect x="72" y="84" width="76" height="48" rx="18" fill={`url(#${ids.cryo})`} stroke="#0E0E11" strokeWidth="2.5" />
            <path d="M84 96 C98 88, 106 106, 92 114 C82 118, 78 106, 84 96 Z" fill="#0F172A" />
            <path d="M126 104 C138 98, 144 118, 130 124 C120 126, 118 112, 126 104 Z" fill="#0F172A" />

            {/* Neon Cowbell Core */}
            <circle cx="110" cy="98" r="8" fill="#F2BF1D" stroke="#0E0E11" strokeWidth="2" />
            <circle ref={coreGlowRef} cx="110" cy="98" r="5" fill={`url(#${ids.core})`} />

            {/* Articulated Robotic Hooves */}
            <g ref={leftLimbRef} style={{ transformOrigin: '64px 96px' }}>
              <rect x="52" y="88" width="18" height="32" rx="8" fill="#F8FAFC" stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="53" y="110" width="16" height="10" rx="4" fill="#334155" stroke="#0E0E11" strokeWidth="1.8" />
            </g>
            <g ref={rightLimbRef} style={{ transformOrigin: '156px 96px' }}>
              <rect x="150" y="88" width="18" height="32" rx="8" fill="#F8FAFC" stroke="#0E0E11" strokeWidth="2.3" />
              <rect x="151" y="110" width="16" height="10" rx="4" fill="#334155" stroke="#0E0E11" strokeWidth="1.8" />
            </g>

            {/* Head + Ears + Golden Horns + Big Pink Snout */}
            <g ref={headGroupRef}>
              <ellipse cx="70" cy="54" rx="14" ry="7" transform="rotate(-18 70 54)" fill="#F8FAFC" stroke="#0E0E11" strokeWidth="2.2" />
              <ellipse cx="150" cy="54" rx="14" ry="7" transform="rotate(18 150 54)" fill="#0F172A" stroke="#0E0E11" strokeWidth="2.2" />
              <path d="M84 42 Q76 26 90 32" fill="#F2BF1D" stroke="#0E0E11" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M136 42 Q144 26 130 32" fill="#F2BF1D" stroke="#0E0E11" strokeWidth="2.2" strokeLinecap="round" />

              <rect x="76" y="38" width="68" height="52" rx="20" fill="#F8FAFC" stroke="#0E0E11" strokeWidth="2.5" />
              <path d="M78 46 Q98 36 106 52 Q92 60 78 56 Z" fill="#0F172A" />

              {/* Cyber Cow Visor */}
              <rect x="82" y="53" width="56" height="22" rx="7" fill={`url(#${ids.visor})`} stroke={accent} strokeWidth="1.8" />
              {renderPhosphorOptics()}

              {/* Big Boopable Pink Snout */}
              <ellipse cx="110" cy="83" rx="26" ry="12" fill="#FDA4AF" stroke="#0E0E11" strokeWidth="2.2" />
              <circle cx="101" cy="83" r="2.6" fill="#0E0E11" />
              <circle cx="119" cy="83" r="2.6" fill="#0E0E11" />
            </g>
          </>
        )}

        {renderArmorMod()}
      </g>
    </svg>
  );
}
