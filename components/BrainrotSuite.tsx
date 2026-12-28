'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  BookOpen,
  Gamepad2,
  RotateCw,
  Sparkles,
  Trash2,
  X,
  Zap,
} from 'lucide-react';

interface AuraEvent {
  id: number;
  delta: number;
  reason: string;
  emoji: string;
  time: string;
}

interface IslandState {
  active: boolean;
  delta: number;
  combo: number;
  reason: string;
  emoji: string;
  key: number;
}

type BrainrotChannel = 'subway' | 'flappy' | 'crush' | 'gacha' | 'dvd';

const PAGE_TLDR: Record<string, { title: string; text: string }> = {
  '/': {
    title: 'TL;DR',
    text: 'Scroll around, click things, expect chaos.',
  },
  '/projects/e-gov': {
    title: 'TL;DR e-Gov Signature (5s)',
    text: 'Zero-Trust PAdES PDF signing locked inside 5 Docker subnets. Keys never leave SoftHSM2; flip 1 byte in a PDF and verification screams red while the WORM ledger logs it forever.',
  },
  '/projects/rfid': {
    title: 'TL;DR RFID Vault (5s)',
    text: 'Dual-core ESP32 FreeRTOS attendance terminal. Reads UIDs in 0.08s via RAM cache with FastAPI asyncio.Lock() ACID concurrency protection.',
  },
  '/projects/fallguard': {
    title: 'TL;DR FallGuard (5s)',
    text: 'Privacy-first YOLOv8m-Pose + 24GHz mmWave Radar fall detection for seniors living alone. Fires instant Telegram alerts over Tailscale VPN without exposing cameras publicly.',
  },
  '/soc-lab/05-recon-web-waf-wazuh': {
    title: 'TL;DR Wazuh Kill Chain Lab (5s)',
    text: 'Full attack-to-detection lab: Nmap recon -> DVWA command injection -> CSV exfiltration, caught red-handed by Suricata IDS, ModSecurity WAF, and Wazuh SIEM.',
  },
};

const BG_STARS = Array.from({ length: 28 }, (_, i) => ({
  xFrac: ((i * 37 + 13) % 97) / 100,
  yFrac: ((i * 53 + 29) % 89) / 100,
  r: (i % 3) + 1,
  phase: i * 0.7,
}));

function readInitialAura(): number {
  if (typeof window === 'undefined') return 1000;
  try {
    const saved = sessionStorage.getItem('ka_aura_points');
    if (saved !== null) {
      const parsed = parseInt(saved, 10);
      if (!Number.isNaN(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return 1000;
}

function getRankProgress(aura: number): { label: string; pct: number; nextLabel: string } {
  if (aura >= 10000) {
    return { label: 'SIGMA ARCH GOD 🗿', pct: 100, nextLabel: 'MAX TIER' };
  }
  if (aura >= 2500) {
    return {
      label: 'ELITE HACKERMAN 💻',
      pct: Math.round(((aura - 2500) / 7500) * 100),
      nextLabel: '10,000 SIGMA',
    };
  }
  if (aura >= 0) {
    return {
      label: 'CHILL PENGUIN 🐧',
      pct: Math.round((aura / 2500) * 100),
      nextLabel: '2,500 ELITE',
    };
  }
  if (aura > -5000) {
    return { label: 'SUSPICIOUS IP 👀', pct: 15, nextLabel: '0 CHILL' };
  }
  return { label: 'COOKED // WANTED 🚨', pct: 5, nextLabel: 'REBOOT...' };
}

const SPRING_SNAP = { type: 'spring' as const, stiffness: 440, damping: 30, mass: 0.85 };

export default function BrainrotSuite() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [aura, setAura] = useState<number>(readInitialAura);
  const [island, setIsland] = useState<IslandState>({
    active: false,
    delta: 0,
    combo: 0,
    reason: '',
    emoji: '⚡',
    key: 0,
  });
  const [auraLog, setAuraLog] = useState<AuraEvent[]>([]);
  const [islandOpen, setIslandOpen] = useState(false);
  const islandTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastEventRef = useRef<{ t: number; sign: number }>({ t: 0, sign: 0 });
  const auraNumDomRef = useRef<HTMLSpanElement | null>(null);
  const displayedAuraRef = useRef<number>(1000);

  const [brainrotOpen, setBrainrotOpen] = useState(false);
  const [isLargePip, setIsLargePip] = useState(false);
  const [channel, setChannel] = useState<BrainrotChannel>('subway');

  // Path-scoped TL;DR state
  const [tldrPath, setTldrPath] = useState<string | null>(null);
  const showTldr = tldrPath === pathname;
  const setShowTldr = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      setTldrPath((prev) => {
        const cur = prev === pathname;
        const val = typeof next === 'function' ? next(cur) : next;
        return val ? pathname : null;
      });
    },
    [pathname]
  );

  const [hudExpanded, setHudExpanded] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [australianMode, setAustralianMode] = useState(false);
  const [raveMode, setRaveMode] = useState(false);

  // GPU Scroll Ring ref (zero re-render on scroll!)
  const scrollRingRef = useRef<SVGCircleElement | null>(null);
  const hudRootRef = useRef<HTMLDivElement | null>(null);

  // Mini-game controls
  const [runnerSpeedMult, setRunnerSpeedMult] = useState(1);
  const runnerLaneRef = useRef(1);
  const runnerSpeedRef = useRef(1);
  const runnerScoreValRef = useRef(0);
  const runnerScoreDomRef = useRef<HTMLSpanElement | null>(null);
  const [autoPilot, setAutoPilot] = useState(true);
  const autoPilotRef = useRef(true);

  const [flappyBot, setFlappyBot] = useState(true);
  const flappyBotRef = useRef(true);
  const [flappySkin, setFlappySkin] = useState('🐧');
  const flappySkinRef = useRef('🐧');
  const flappyScoreValRef = useRef(0);
  const flappyScoreDomRef = useRef<HTMLSpanElement | null>(null);
  const flappyJumpTriggerRef = useRef(false);

  const crushTriggerRef = useRef(false);
  const spawnBlocksTriggerRef = useRef(false);

  const [slots, setSlots] = useState<string[]>(['🐧', '7️⃣', '🐮']);
  const [isSpinning, setIsSpinning] = useState(false);
  const [gachaMsg, setGachaMsg] = useState('Spin reels to wager Aura!');

  const [dvdCount, setDvdCount] = useState(3);
  const dvdCountRef = useRef(3);
  const cornerHitsValRef = useRef(0);
  const cornerHitsDomRef = useRef<HTMLSpanElement | null>(null);

  // Viewport-clamped GPU Drag state for PiP Arcade window
  const pipWindowRef = useRef<HTMLDivElement | null>(null);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrolledPathsRef = useRef<Set<string>>(new Set());

  const addAuraToast = useCallback((delta: number, reason: string, emoji = '⚡') => {
    setAura((prev) => {
      const next = prev + delta;
      try {
        sessionStorage.setItem('ka_aura_points', String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });

    const now = Date.now();
    const sign = delta >= 0 ? 1 : -1;
    const merge = now - lastEventRef.current.t < 2200 && lastEventRef.current.sign === sign;
    lastEventRef.current = { t: now, sign };

    setIsland((prev) =>
      merge && prev.active
        ? { ...prev, delta: prev.delta + delta, combo: prev.combo + 1, reason, emoji, key: now }
        : { active: true, delta, combo: 1, reason, emoji, key: now }
    );

    const d = new Date();
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    setAuraLog((prev) =>
      [{ id: now + Math.random(), delta, reason, emoji, time }, ...prev].slice(0, 7)
    );

    if (islandTimerRef.current) clearTimeout(islandTimerRef.current);
    islandTimerRef.current = setTimeout(() => {
      setIsland((p) => ({ ...p, active: false }));
    }, 3000);
  }, []);

  // Rolling odometer for Aura number
  useEffect(() => {
    const el = auraNumDomRef.current;
    if (!el) {
      displayedAuraRef.current = aura;
      return;
    }
    const from = displayedAuraRef.current;
    const to = aura;
    if (from === to) {
      el.textContent = to.toLocaleString();
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 540;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = Math.round(from + (to - from) * eased);
      displayedAuraRef.current = v;
      el.textContent = v.toLocaleString();
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [aura]);

  useEffect(() => {
    return () => {
      if (islandTimerRef.current) clearTimeout(islandTimerRef.current);
    };
  }, []);

  // Scroll Ring Progress + Back-To-Top Visibility
  useEffect(() => {
    const RING_CIRCUMFERENCE = 62.83; // 2 * pi * 10
    let raf = 0;

    const updateScrollRing = () => {
      raf = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / max));

      if (scrollRingRef.current) {
        scrollRingRef.current.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
      }
      setShowScrollTop((prev) => {
        const next = y > 280;
        return prev === next ? prev : next;
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateScrollRing);
    };

    updateScrollRing();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pathname]);

  // F12 Console Easter Egg
  useEffect(() => {
    console.log(
      `%c
   /\\_/\\   [ KA_OS SECURITY MONITOR ]
  ( o.o )  Digging in F12 for a CTF flag, my friend?
   > ^ <   No flags here, only caffeine and questionable code 🐧
      `,
      'color: #3B82F6; font-family: monospace; font-weight: bold; font-size: 13px;'
    );
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (australianMode) {
      html.style.transform = 'rotate(180deg)';
      html.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
    } else {
      html.style.transform = '';
    }
  }, [australianMode]);

  useEffect(() => {
    if (!raveMode) {
      document.documentElement.style.filter = '';
      return;
    }
    let deg = 0;
    const id = setInterval(() => {
      if (document.hidden) return;
      deg = (deg + 20) % 360;
      document.documentElement.style.filter = `hue-rotate(${deg}deg) contrast(1.06)`;
    }, 120);
    return () => {
      clearInterval(id);
      document.documentElement.style.filter = '';
    };
  }, [raveMode]);

  useEffect(() => {
    const handleAuraEvent = (e: Event) => {
      const custom = e as CustomEvent<{ delta: number; reason: string; emoji?: string }>;
      if (custom.detail) {
        addAuraToast(custom.detail.delta, custom.detail.reason, custom.detail.emoji || '⚡');
      }
    };

    const handleToggleBrainrot = () => {
      setBrainrotOpen((prev) => {
        const next = !prev;
        if (next) dragOffsetRef.current = { x: 0, y: 0 };
        addAuraToast(
          next ? 250 : 50,
          next ? 'Cosmic Mini-Arcade ONLINE!' : 'Cosmic Mini-Arcade minimized.',
          next ? '🕹️' : '✨'
        );
        return next;
      });
    };

    window.addEventListener('aura-change', handleAuraEvent);
    window.addEventListener('toggle-brainrot', handleToggleBrainrot);
    return () => {
      window.removeEventListener('aura-change', handleAuraEvent);
      window.removeEventListener('toggle-brainrot', handleToggleBrainrot);
    };
  }, [addAuraToast]);

  // Reward reading to bottom of subpages
  useEffect(() => {
    if (!pathname || pathname === '/') return;
    let ticking = false;
    const onScroll = () => {
      if (ticking || scrolledPathsRef.current.has(pathname)) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (scrolledPathsRef.current.has(pathname)) return;
        const scrolledToBottom =
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 180;
        if (scrolledToBottom && document.documentElement.scrollHeight > window.innerHeight * 1.4) {
          scrolledPathsRef.current.add(pathname);
          addAuraToast(2500, 'Completed full read! +2,500 Aura', '🎓');
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname, addAuraToast]);

  // Keyboard shortcuts + Escape & Outside Click close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('toggle-brainrot'));
      }
      if (e.key === 'Escape') {
        if (showTldr) setShowTldr(false);
        if (islandOpen) setIslandOpen(false);
        if (hudExpanded) setHudExpanded(false);
      }
      if (brainrotOpen && channel === 'subway') {
        if (e.key === 'ArrowLeft') {
          setAutoPilot(false);
          autoPilotRef.current = false;
          runnerLaneRef.current = Math.max(0, runnerLaneRef.current - 1);
        } else if (e.key === 'ArrowRight') {
          setAutoPilot(false);
          autoPilotRef.current = false;
          runnerLaneRef.current = Math.min(2, runnerLaneRef.current + 1);
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const root = hudRootRef.current;
      if (!root || root.contains(e.target as Node)) return;
      setIslandOpen(false);
      setShowTldr(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [showTldr, setShowTldr, islandOpen, hudExpanded, brainrotOpen, channel]);

  useEffect(() => { runnerSpeedRef.current = runnerSpeedMult; }, [runnerSpeedMult]);
  useEffect(() => { autoPilotRef.current = autoPilot; }, [autoPilot]);
  useEffect(() => { flappyBotRef.current = flappyBot; }, [flappyBot]);
  useEffect(() => { flappySkinRef.current = flappySkin; }, [flappySkin]);
  useEffect(() => { dvdCountRef.current = dvdCount; }, [dvdCount]);

  // Sync DOM score text cleanly after PiP mounts
  useEffect(() => {
    if (!brainrotOpen) return;
    if (pipWindowRef.current) {
      pipWindowRef.current.style.transform = `translate3d(${dragOffsetRef.current.x}px, ${dragOffsetRef.current.y}px, 0)`;
    }
    if (runnerScoreDomRef.current) {
      runnerScoreDomRef.current.textContent = String(runnerScoreValRef.current);
    }
    if (flappyScoreDomRef.current) {
      flappyScoreDomRef.current.textContent = String(flappyScoreValRef.current);
    }
    if (cornerHitsDomRef.current) {
      cornerHitsDomRef.current.textContent = String(cornerHitsValRef.current);
    }
  }, [brainrotOpen, channel]);

  const handleHeaderPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: dragOffsetRef.current.x,
      origY: dragOffsetRef.current.y,
    };
  };

  const handleHeaderPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active || !pipWindowRef.current) return;
    const rawX = dragStartRef.current.origX + (e.clientX - dragStartRef.current.startX);
    const rawY = dragStartRef.current.origY + (e.clientY - dragStartRef.current.startY);
    const rect = pipWindowRef.current.getBoundingClientRect();
    const minX = -(window.innerWidth - rect.width - 20);
    const minY = -(window.innerHeight - rect.height - 84);
    const nx = Math.max(minX, Math.min(12, rawX));
    const ny = Math.max(minY, Math.min(48, rawY));
    dragOffsetRef.current = { x: nx, y: ny };
    pipWindowRef.current.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
  };

  const handleHeaderPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const spinGacha = (bet: number) => {
    if (isSpinning) return;
    setIsSpinning(true);
    setAura((prev) => prev - bet);
    setGachaMsg('Spinning cosmic reels...');

    const symbols = ['🐧', '🐮', '💎', '7️⃣', '🦊', '🔥'];
    let ticks = 0;
    const interval = setInterval(() => {
      ticks++;
      setSlots([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
      ]);

      if (ticks >= 14) {
        clearInterval(interval);
        const roll = Math.random();
        if (roll < 0.25) {
          const winSym = ['7️⃣', '🐮', '💎', '🐧'][Math.floor(Math.random() * 4)];
          const reward = bet * 15;
          setSlots([winSym, winSym, winSym]);
          setGachaMsg(`JACKPOT ${winSym}${winSym}${winSym}! +${reward.toLocaleString()} AURA!`);
          addAuraToast(reward, `JACKPOT ${winSym}${winSym}${winSym}!`, '🎰');
        } else if (roll < 0.55) {
          const pairSym = symbols[Math.floor(Math.random() * 4)];
          const reward = Math.floor(bet * 2.5);
          setSlots([pairSym, pairSym, '✨']);
          setGachaMsg(`Pair ${pairSym}${pairSym}! +${reward.toLocaleString()} AURA`);
          addAuraToast(reward, `Rolled ${pairSym}${pairSym}!`, '✨');
        } else {
          setSlots(['💀', '🐧', '🐮']);
          setGachaMsg(`Cooked (-${bet.toLocaleString()} Aura)!`);
        }
        setIsSpinning(false);
      }
    }, 68);
  };

  // Upgraded Cosmic Multiverse Canvas Engine for PiP Arcade
  useEffect(() => {
    if (!brainrotOpen || channel === 'gacha') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let lastTime = 0;
    const FPS_INTERVAL = 1000 / 45;
    const W = canvas.width;
    const H = canvas.height;

    const paintCosmicSky = (topH: number, timeTick: number) => {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#090b1e');
      grad.addColorStop(0.55, '#191242');
      grad.addColorStop(1, '#0c1028');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      for (const s of BG_STARS) {
        const sy = s.xFrac > 0 ? s.yFrac * topH : s.yFrac * H;
        const alpha = 0.35 + 0.45 * Math.sin(timeTick * 0.06 + s.phase);
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.xFrac * W, sy, s.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (channel === 'subway') {
      let tick = 0;
      const obstacles = [
        { lane: 0, z: 0.1, color: '#FF3B8B' },
        { lane: 2, z: 0.55, color: '#F2BF1D' },
      ];
      const coins = [
        { lane: 1, z: 0.2 },
        { lane: 1, z: 0.45 },
      ];
      const horizonY = 58;
      const groundH = H - horizonY;

      const project = (lane: number, z: number) => {
        const scale = 0.22 + z * 0.78;
        const y = horizonY + Math.pow(z, 1.35) * groundH;
        const roadWidth = W * scale;
        const laneW = roadWidth / 3;
        return { x: (W - roadWidth) / 2 + lane * laneW + laneW / 2, y, scale, laneW };
      };

      const renderSubway = (now: number) => {
        animId = requestAnimationFrame(renderSubway);
        if (document.hidden || now - lastTime < FPS_INTERVAL) return;
        lastTime = now;
        const mult = runnerSpeedRef.current;
        const zStep = 0.016 * mult;
        tick++;

        paintCosmicSky(horizonY, tick);

        // Synthwave Neon Sun on Horizon
        const sunGrad = ctx.createLinearGradient(0, horizonY - 34, 0, horizonY);
        sunGrad.addColorStop(0, '#FDE047');
        sunGrad.addColorStop(0.55, '#FF3B8B');
        sunGrad.addColorStop(1, '#7C5CFF');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(W / 2, horizonY, 32, Math.PI, 0);
        ctx.fill();

        // Warp Road
        ctx.fillStyle = 'rgba(13, 15, 36, 0.88)';
        ctx.fillRect(0, horizonY, W, groundH);

        ctx.strokeStyle = 'rgba(124, 92, 255, 0.5)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 3; i++) {
          ctx.moveTo(W * 0.39 + (i * (W * 0.22)) / 3, horizonY);
          ctx.lineTo((i * W) / 3, H);
        }
        ctx.moveTo(0, horizonY);
        ctx.lineTo(W, horizonY);
        ctx.stroke();

        if (tick % Math.max(12, Math.floor(32 / mult)) === 0) {
          const obLane = Math.floor(Math.random() * 3);
          obstacles.push({ lane: obLane, z: 0.01, color: obLane === 1 ? '#FF3B8B' : '#F2BF1D' });
          coins.push({ lane: (obLane + 1 + Math.floor(Math.random() * 2)) % 3, z: 0.01 });
        }

        if (autoPilotRef.current) {
          const danger = obstacles.find(
            (o) => o.lane === runnerLaneRef.current && o.z > 0.56 && o.z < 0.94
          );
          if (danger) {
            const safeLanes = [0, 1, 2].filter(
              (l) => !obstacles.some((o) => o.lane === l && o.z > 0.48 && o.z < 0.96)
            );
            if (safeLanes.length > 0) runnerLaneRef.current = safeLanes[0];
          }
        }

        let scoreChanged = false;
        for (let i = coins.length - 1; i >= 0; i--) {
          const c = coins[i];
          c.z += zStep;
          const p = project(c.lane, c.z);
          const r = Math.max(3, 11 * p.scale);
          ctx.fillStyle = '#B8FF3B';
          ctx.beginPath();
          ctx.arc(p.x, p.y - r, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0E0E11';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          if (Math.abs(c.z - 0.88) < 0.07 && c.lane === runnerLaneRef.current) {
            runnerScoreValRef.current += 10;
            scoreChanged = true;
            coins.splice(i, 1);
          } else if (c.z > 1.05) {
            coins.splice(i, 1);
          }
        }

        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i];
          o.z += zStep;
          const p = project(o.lane, o.z);
          const w = p.laneW * 0.72;
          const h = 44 * p.scale;
          ctx.fillStyle = o.color;
          ctx.fillRect(p.x - w / 2, p.y - h, w, h);
          ctx.strokeStyle = '#0E0E11';
          ctx.lineWidth = 2;
          ctx.strokeRect(p.x - w / 2, p.y - h, w, h);
          if (Math.abs(o.z - 0.88) < 0.06 && o.lane === runnerLaneRef.current && !autoPilotRef.current) {
            obstacles.splice(i, 1);
            runnerScoreValRef.current = Math.max(0, runnerScoreValRef.current - 25);
            scoreChanged = true;
          } else if (o.z > 1.05) {
            obstacles.splice(i, 1);
            runnerScoreValRef.current += 2;
            scoreChanged = true;
          }
        }

        if (scoreChanged && runnerScoreDomRef.current) {
          runnerScoreDomRef.current.textContent = String(runnerScoreValRef.current);
        }

        const pl = project(runnerLaneRef.current, 0.88);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.ellipse(pl.x, pl.y + 4, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7C5CFF';
        ctx.beginPath();
        ctx.arc(pl.x, pl.y - 18, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0E0E11';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🐧', pl.x, pl.y - 12);
      };
      animId = requestAnimationFrame(renderSubway);
    } else if (channel === 'flappy') {
      let tick = 0;
      let birdY = H / 2;
      let birdV = 0;
      const pipes = [
        { x: W * 0.65, gapTop: 70, passed: false },
        { x: W + 80, gapTop: 120, passed: false },
      ];
      const renderFlappy = (now: number) => {
        animId = requestAnimationFrame(renderFlappy);
        if (document.hidden || now - lastTime < FPS_INTERVAL) return;
        lastTime = now;
        tick++;
        paintCosmicSky(H, tick);

        const nextPipe = pipes.find((p) => p.x + 46 > 64);
        if (flappyBotRef.current && nextPipe && birdY > nextPipe.gapTop + 60 && birdV >= -1.2) {
          birdV = -6.0;
        }
        if (flappyJumpTriggerRef.current) {
          birdV = -6.0;
          flappyJumpTriggerRef.current = false;
        }
        birdV += 0.34;
        birdY = Math.max(18, Math.min(H - 18, birdY + birdV));
        ctx.fillStyle = '#1E1B4B';
        ctx.strokeStyle = '#B8FF3B';
        ctx.lineWidth = 2.2;
        for (let i = pipes.length - 1; i >= 0; i--) {
          const p = pipes[i];
          p.x -= 2.8;
          ctx.fillRect(p.x, 0, 46, p.gapTop);
          ctx.strokeRect(p.x, 0, 46, p.gapTop);
          ctx.fillRect(p.x, p.gapTop + 98, 46, H - (p.gapTop + 98));
          ctx.strokeRect(p.x, p.gapTop + 98, 46, H - (p.gapTop + 98));
          if (!p.passed && p.x + 46 < 76) {
            p.passed = true;
            flappyScoreValRef.current += 1;
            if (flappyScoreDomRef.current) {
              flappyScoreDomRef.current.textContent = String(flappyScoreValRef.current);
            }
          }
          if (p.x < -46) {
            pipes.splice(i, 1);
            const lastX = pipes.length > 0 ? Math.max(...pipes.map((it) => it.x)) : W;
            pipes.push({ x: Math.max(W, lastX + 195), gapTop: 35 + Math.random() * (H - 175), passed: false });
          }
        }
        ctx.fillStyle = 'rgba(255, 59, 139, 0.28)';
        ctx.beginPath();
        ctx.arc(76, birdY, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '26px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(flappySkinRef.current, 76, birdY);
      };
      animId = requestAnimationFrame(renderFlappy);
    } else if (channel === 'crush') {
      let tick = 0;
      const colors = ['#38BDF8', '#B8FF3B', '#F2BF1D', '#FF3B8B', '#7C5CFF', '#34D399'];
      const particles: { x: number; y: number; vx: number; vy: number; size: number; color: string }[] = [];
      let pressY = 18;
      let pressing = false;
      const spawnTower = () => {
        if (particles.length > 140) particles.splice(0, particles.length - 80);
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 8; c++) {
            particles.push({
              x: W / 2 - 64 + c * 18,
              y: H - 22 - r * 18,
              vx: (Math.random() - 0.5) * 0.5,
              vy: 0,
              size: 15,
              color: colors[(r + c) % colors.length],
            });
          }
        }
      };
      spawnTower();

      const renderCrush = (now: number) => {
        animId = requestAnimationFrame(renderCrush);
        if (document.hidden || now - lastTime < FPS_INTERVAL) return;
        lastTime = now;
        tick++;
        paintCosmicSky(H, tick);
        if (spawnBlocksTriggerRef.current) {
          spawnTower();
          spawnBlocksTriggerRef.current = false;
        }
        if (crushTriggerRef.current) {
          pressing = true;
          crushTriggerRef.current = false;
        }
        if (pressing) {
          pressY += 16;
          if (pressY >= H - 45) {
            pressing = false;
            for (const p of particles) {
              p.vx = (Math.random() - 0.5) * 18;
              p.vy = -Math.random() * 15 - 4;
              p.size = Math.max(6, p.size * 0.78);
            }
          }
        } else if (pressY > 18) {
          pressY = Math.max(18, pressY - 5);
        }
        ctx.fillStyle = '#475569';
        ctx.fillRect(W / 2 - 22, 0, 44, pressY);
        ctx.fillStyle = '#FF3B8B';
        ctx.fillRect(40, pressY, W - 80, 22);
        ctx.strokeStyle = '#0E0E11';
        ctx.lineWidth = 2;
        ctx.strokeRect(40, pressY, W - 80, 22);
        for (const p of particles) {
          p.vy += 0.42;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < p.size / 2 || p.x > W - p.size / 2) p.vx *= -0.8;
          if (p.y > H - p.size / 2) {
            p.y = H - p.size / 2;
            p.vy *= -0.65;
          }
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
      };
      animId = requestAnimationFrame(renderCrush);
    } else if (channel === 'dvd') {
      let tick = 0;
      const colors = ['#38BDF8', '#B8FF3B', '#F2BF1D', '#FF3B8B', '#7C5CFF', '#34D399'];
      const bw = 64;
      const bh = 30;
      const logos = Array.from({ length: 20 }, (_, i) => ({
        x: 20 + ((i * 53) % (W - bw - 40)),
        y: 20 + ((i * 41) % (H - bh - 40)),
        vx: (i % 2 === 0 ? 1 : -1) * (2.6 + (i % 3) * 0.6),
        vy: (i % 3 === 0 ? 1 : -1) * (2.1 + (i % 2) * 0.6),
        colorIdx: i % colors.length,
      }));
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      const renderDvd = (now: number) => {
        animId = requestAnimationFrame(renderDvd);
        if (document.hidden || now - lastTime < FPS_INTERVAL) return;
        lastTime = now;
        tick++;
        paintCosmicSky(H, tick);
        const activeCount = Math.min(logos.length, dvdCountRef.current);
        for (let i = 0; i < activeCount; i++) {
          const d = logos[i];
          d.x += d.vx;
          d.y += d.vy;
          let hitX = false;
          let hitY = false;
          if (d.x <= 0 || d.x + bw >= W) { d.vx = -d.vx; hitX = true; d.colorIdx = (d.colorIdx + 1) % colors.length; }
          if (d.y <= 0 || d.y + bh >= H) { d.vy = -d.vy; hitY = true; d.colorIdx = (d.colorIdx + 1) % colors.length; }
          if (hitX && hitY) {
            cornerHitsValRef.current += 1;
            if (cornerHitsDomRef.current) cornerHitsDomRef.current.textContent = String(cornerHitsValRef.current);
            addAuraToast(5000, 'DVD HIT THE EXACT CORNER! +5,000 AURA!', '🎯');
          }
          ctx.fillStyle = colors[d.colorIdx];
          ctx.fillRect(d.x, d.y, bw, bh);
          ctx.strokeStyle = '#0E0E11';
          ctx.lineWidth = 2;
          ctx.strokeRect(d.x, d.y, bw, bh);
          ctx.fillStyle = '#0E0E11';
          ctx.fillText('DVD', d.x + bw / 2, d.y + 19);
        }
      };
      animId = requestAnimationFrame(renderDvd);
    }

    return () => cancelAnimationFrame(animId);
  }, [brainrotOpen, channel, isLargePip, addAuraToast]);

  const currentTldr =
    PAGE_TLDR[pathname] ||
    (pathname?.startsWith('/soc-lab/')
      ? {
          title: 'TL;DR SOC Lab (5s)',
          text: 'Spin up VMs, generate noisy attack traffic, and hunt every packet inside Wazuh Dashboard.',
        }
      : pathname?.startsWith('/info-sec')
      ? {
          title: 'TL;DR Security Notes (5s)',
          text: 'Field notes from script-kiddie beginnings to overthinking every single line of C and Python.',
        }
      : pathname?.startsWith('/blog')
      ? {
          title: 'TL;DR CTF Writeups (5s)',
          text: 'Capturing flags with cursed Python scripts, hex editors, and sheer caffeine.',
        }
      : null);

  const rank = getRankProgress(aura);

  return (
    <div ref={hudRootRef} className="brainrot-hud-root">
      {/* ══ 1. REBUILT COSMIC ORBITAL HUD DOCK ══ */}
      <div className="fixed bottom-4 right-3 sm:right-5 z-[9990] max-w-[calc(100vw-1.5rem)] pointer-events-none font-mono select-none">
        <motion.div
          layout
          transition={reduceMotion ? { duration: 0.1 } : SPRING_SNAP}
          className="pointer-events-auto inline-flex flex-wrap items-center gap-1 rounded-full border-[2.5px] border-[var(--border-ink)] bg-[var(--surface)]/95 backdrop-blur-md text-[var(--ink)] p-1 shadow-[4px_4px_0_var(--shadow-color)]"
        >
          {/* Main Capsule Trigger with Live Scroll Progress SVG Ring */}
          <motion.button
            type="button"
            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            onClick={() => setHudExpanded((prev) => !prev)}
            className={`p-1.5 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
              hudExpanded
                ? 'bg-[var(--accent)] text-white shadow-[2px_2px_0_#0e0e11]'
                : 'hover:bg-[var(--surface-2)] text-[var(--ink)]'
            }`}
            title={hudExpanded ? 'Collapse HUD' : 'Open Cosmic HUD'}
            aria-label={hudExpanded ? 'Collapse HUD' : 'Open Cosmic HUD'}
            aria-expanded={hudExpanded}
          >
            <span className="relative w-5 h-5 flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-5 h-5 -rotate-90 overflow-visible" aria-hidden="true">
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="2.5"
                />
                <circle
                  ref={scrollRingRef}
                  cx="12"
                  cy="12"
                  r="10"
                  fill="none"
                  stroke={hudExpanded ? '#B8FF3B' : aura < 0 ? '#EF4444' : '#FF3B8B'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="62.83"
                  strokeDashoffset="62.83"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black leading-none">
                {hudExpanded ? <X size={10} /> : '✦'}
              </span>
            </span>
          </motion.button>

          <AnimatePresence initial={false}>
            {hudExpanded && (
              <motion.div
                key="hud-items"
                initial={reduceMotion ? false : { opacity: 0, maxWidth: 0, x: 6 }}
                animate={{ opacity: 1, maxWidth: 420, x: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, maxWidth: 0, x: 6 }}
                transition={reduceMotion ? { duration: 0.1 } : { duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-1 overflow-hidden pr-0.5 whitespace-nowrap"
              >
                {/* Aura Balance Pill */}
                <button
                  type="button"
                  onClick={() => {
                    setIslandOpen((o) => !o);
                    addAuraToast(100, `Rank: ${rank.label}`, '✨');
                  }}
                  className={`px-2.5 py-1 rounded-full border border-[var(--border-ink)] inline-flex items-center gap-1 cursor-pointer text-[10px] font-black transition-all whitespace-nowrap ${
                    islandOpen
                      ? 'bg-[#0e0e11] text-[var(--accent-lime)]'
                      : 'bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--accent)]'
                  }`}
                  title="Aura Ledger & Rank"
                >
                  <Zap size={11} className={aura < 0 ? 'text-red-500' : 'text-[var(--accent-lime)]'} />
                  <span className="tabular-nums">{aura.toLocaleString()}</span>
                </button>

                {/* Cosmic Arcade Pill */}
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('toggle-brainrot'))}
                  className={`px-2.5 py-1 rounded-full border border-[var(--border-ink)] inline-flex items-center gap-1 cursor-pointer text-[10px] font-black uppercase transition-all whitespace-nowrap ${
                    brainrotOpen
                      ? 'bg-[var(--accent-pink)] text-white shadow-[2px_2px_0_#0e0e11]'
                      : 'bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--accent-pink)]'
                  }`}
                  title="Cosmic Mini-Arcade (Alt+B)"
                >
                  <Gamepad2 size={11} />
                  <span>ARCADE</span>
                </button>

                {/* 5s TL;DR Brief Pill */}
                {currentTldr && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !showTldr;
                      setShowTldr(next);
                      if (next) addAuraToast(250, 'Opened 5s Cosmic Brief!', '📖');
                    }}
                    className={`px-2.5 py-1 rounded-full border border-[var(--border-ink)] inline-flex items-center gap-1 cursor-pointer text-[10px] font-black uppercase transition-all whitespace-nowrap ${
                      showTldr
                        ? 'bg-[var(--accent-lime)] text-[#0e0e11] shadow-[2px_2px_0_#0e0e11]'
                        : 'bg-[var(--surface-2)] text-[var(--ink)] hover:border-[var(--accent-lime)]'
                    }`}
                    title="Quick 5-Second Summary"
                  >
                    <BookOpen size={11} />
                    <span>5S</span>
                  </button>
                )}

                {/* Back to Top Pill */}
                {showScrollTop && (
                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    aria-label="Scroll to top"
                    title="Back to top"
                    className="w-7 h-7 rounded-full border border-[var(--border-ink)] bg-[var(--surface-2)] text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white inline-flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  >
                    <ArrowUp size={12} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* ══ 2. REBUILT 5-SECOND TL;DR COSMIC CARD ══ */}
      <AnimatePresence>
        {showTldr && currentTldr && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.96 }}
            transition={reduceMotion ? { duration: 0.1 } : SPRING_SNAP}
            style={{
              backgroundImage: 'radial-gradient(rgba(124,92,255,0.11) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
            className="fixed bottom-16 right-3 sm:right-5 z-[9993] w-[min(calc(100vw-1.5rem),380px)] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border-[2.5px] border-[var(--border-ink)] shadow-[6px_6px_0_var(--shadow-color)] font-mono select-none overflow-hidden"
          >
            <div className="px-4 py-2.5 bg-[var(--surface-2)] border-b-2 border-[var(--border-ink)] flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] uppercase text-[var(--accent)] font-black">
                <Sparkles size={11} className="text-[var(--accent-pink)]" />
                <span>SYS.BRIEF // 5S</span>
              </span>
              <button
                type="button"
                onClick={() => setShowTldr(false)}
                aria-label="Close TL;DR"
                className="w-6 h-6 rounded-full border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center justify-center cursor-pointer"
              >
                <X size={11} />
              </button>
            </div>
            <div className="p-4">
              <div className="text-xs uppercase tracking-[0.1em] text-[var(--ink)] font-black mb-1.5">
                {currentTldr.title}
              </div>
              <p className="font-sans text-xs sm:text-[13px] text-[var(--ink-2)] leading-relaxed">
                {currentTldr.text}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ 3. AURA DYNAMIC ISLAND & RANK LEDGER ══ */}
      <div
        className={`fixed top-16 left-1/2 -translate-x-1/2 z-[9995] max-w-[calc(100vw-1.5rem)] font-mono select-none flex flex-col items-center transition-all duration-300 ease-out ${
          island.active || islandOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <button
          type="button"
          onClick={() => setIslandOpen((o) => !o)}
          className={`aura-island relative overflow-hidden rounded-full flex items-center gap-2 border-2 border-[var(--border-ink)] bg-[var(--surface)]/95 backdrop-blur-md text-[var(--ink)] cursor-pointer max-w-full ${
            island.active
              ? island.delta >= 0
                ? 'shadow-[4px_4px_0_var(--shadow-color)]'
                : 'shadow-[4px_4px_0_#ef4444]'
              : 'shadow-[3px_3px_0_var(--shadow-ink)]'
          }`}
        >
          {island.active && (
            <span
              key={island.key}
              className={`aura-island__sweep ${island.delta >= 0 ? 'bg-[var(--accent)]/20' : 'bg-red-500/20'}`}
            />
          )}

          <span
            className={`w-2 h-2 rounded-full shrink-0 border border-[#0e0e11] ${
              aura < 0 ? 'bg-red-500' : 'bg-[var(--accent-lime)] animate-pulse'
            }`}
          />

          {island.active ? (
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="text-xs shrink-0">{island.emoji}</span>
              <span
                className={`text-xs font-black tabular-nums shrink-0 ${
                  island.delta >= 0 ? 'text-[var(--accent)]' : 'text-red-500'
                }`}
              >
                {island.delta >= 0 ? '+' : ''}
                {island.delta.toLocaleString()}
              </span>
              {island.combo > 1 && (
                <span className="aura-island__combo text-[10px] font-black text-[var(--accent-pink)] shrink-0">
                  x{island.combo}
                </span>
              )}
              <span className="text-[10px] text-[var(--ink-muted)] truncate max-w-[140px] sm:max-w-[280px]">
                {island.reason}
              </span>
            </span>
          ) : (
            <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-muted)] font-bold">
              aura<span className="text-[var(--accent)]">.ledger</span>
            </span>
          )}

          <span className="text-[10px] text-[var(--ink-muted)] shrink-0">|</span>
          <span className={`text-xs font-black tabular-nums shrink-0 ${aura < 0 ? 'text-red-500' : 'text-[var(--ink)]'}`}>
            <span ref={auraNumDomRef}>{aura.toLocaleString()}</span>
          </span>
        </button>

        <AnimatePresence>
          {islandOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -6, scale: 0.97 }}
              transition={reduceMotion ? { duration: 0.1 } : SPRING_SNAP}
              className="mt-2 w-[min(calc(100vw-1.5rem),420px)] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border-[2.5px] border-[var(--border-ink)] shadow-[6px_6px_0_var(--shadow-color)] text-[11px] overflow-hidden"
            >
              <div className="px-3.5 py-2.5 bg-[var(--surface-2)] border-b-2 border-[var(--border-ink)] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black uppercase text-[var(--accent)]">{rank.label}</span>
                  <div className="flex items-center gap-1.5">
                    {auraLog.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setAuraLog([])}
                        aria-label="Clear log"
                        title="Clear log"
                        className="p-1 rounded-full border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 size={11} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIslandOpen(false)}
                      aria-label="Close ledger"
                      className="p-1 rounded-full border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink)] cursor-pointer"
                    >
                      <X size={11} />
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[9px] text-[var(--ink-muted)] uppercase">
                    <span>RANK PROGRESS</span>
                    <span>{rank.nextLabel}</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#0e1226] overflow-hidden border border-[var(--border-ink)]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] via-[var(--accent-pink)] to-[var(--accent-lime)] transition-[width] duration-300"
                      style={{ width: `${Math.max(4, rank.pct)}%` }}
                    />
                  </div>
                </div>
              </div>

              {auraLog.length === 0 ? (
                <div className="px-3.5 py-3 text-[var(--ink-muted)] text-center">
                  Explore labs, spin slots or discover Easter eggs!
                </div>
              ) : (
                <ul className="divide-y divide-[var(--border-subtle)] max-h-56 overflow-y-auto">
                  {auraLog.map((l) => (
                    <li key={l.id} className="flex items-center gap-2 px-3.5 py-2">
                      <span className="text-[var(--ink-muted)] tabular-nums shrink-0 text-[10px]">{l.time}</span>
                      <span className="shrink-0">{l.emoji}</span>
                      <span
                        className={`font-black tabular-nums shrink-0 w-14 ${
                          l.delta >= 0 ? 'text-[var(--accent)]' : 'text-red-500'
                        }`}
                      >
                        {l.delta >= 0 ? '+' : ''}
                        {l.delta.toLocaleString()}
                      </span>
                      <span className="text-[var(--ink)] truncate">{l.reason}</span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ══ 4. REBUILT COSMIC MINI-ARCADE PIP DECK ══ */}
      <AnimatePresence>
        {brainrotOpen && (
          <motion.div
            ref={pipWindowRef}
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 18, scale: 0.94 }}
            transition={reduceMotion ? { duration: 0.1 } : SPRING_SNAP}
            style={{
              willChange: 'transform',
              boxShadow: raveMode
                ? '-5px 5px 0 #ff3b8b, 5px -5px 0 #38bdf8'
                : '6px 6px 0 var(--shadow-color)',
              backgroundImage: 'radial-gradient(rgba(124,92,255,0.12) 1px, transparent 1px)',
              backgroundSize: '12px 12px',
            }}
            className={`fixed bottom-16 right-3 sm:right-5 z-[9992] rounded-2xl bg-[var(--surface)] text-[var(--ink)] border-[3px] border-[var(--border-ink)] font-mono text-xs overflow-hidden select-none ${
              isLargePip ? 'w-[calc(100vw-1.5rem)] sm:w-[540px]' : 'w-[calc(100vw-1.5rem)] sm:w-[410px]'
            }`}
          >
            <div
              onPointerDown={handleHeaderPointerDown}
              onPointerMove={handleHeaderPointerMove}
              onPointerUp={handleHeaderPointerUp}
              onPointerCancel={handleHeaderPointerUp}
              className="px-3.5 py-2.5 bg-[var(--surface-2)] border-b-2 border-[var(--border-ink)] flex flex-wrap items-center justify-between gap-2 cursor-move touch-none"
            >
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[var(--accent-lime)] border border-[#0e0e11]" />
                <span className="font-black text-[var(--ink)] uppercase text-[11px] tracking-wider">
                  ARCADE // {channel.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !australianMode;
                    setAustralianMode(next);
                    addAuraToast(next ? 777 : 100, next ? 'Australian 180° Mode ON!' : 'Gravity restored.', '🙃');
                  }}
                  className={`px-2 py-0.5 rounded-md border border-[var(--border-ink)] text-[10px] font-black cursor-pointer inline-flex items-center gap-1 ${
                    australianMode ? 'bg-[var(--accent-amber)] text-[#0e0e11]' : 'bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                  title="Flip page 180°"
                >
                  <RotateCw size={10} />
                  <span>180°</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !raveMode;
                    setRaveMode(next);
                    addAuraToast(next ? 888 : 100, next ? 'RGB Prism ON!' : 'RGB Prism OFF.', '🌈');
                  }}
                  className={`px-2 py-0.5 rounded-md border border-[var(--border-ink)] text-[10px] font-black cursor-pointer ${
                    raveMode ? 'bg-[var(--accent-pink)] text-white' : 'bg-[var(--surface)] text-[var(--ink)]'
                  }`}
                  title="Toggle RGB prism filter"
                >
                  RGB
                </button>
                <button
                  type="button"
                  onClick={() => setIsLargePip((prev) => !prev)}
                  className="px-2 py-0.5 rounded-md border border-[var(--border-ink)] bg-[var(--surface)] text-[var(--ink)] text-[10px] font-black cursor-pointer"
                >
                  {isLargePip ? 'SM' : 'LG'}
                </button>
                <button
                  type="button"
                  onClick={() => setBrainrotOpen(false)}
                  aria-label="Close Arcade"
                  className="p-1 rounded-md border border-[var(--border-ink)] bg-[var(--accent-pink)] text-white cursor-pointer"
                >
                  <X size={11} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1 p-1.5 border-b-2 border-[var(--border-ink)] bg-[var(--surface-2)] text-[10px]">
              {[
                { id: 'subway', label: 'WARP' },
                { id: 'flappy', label: 'ORBIT' },
                { id: 'crush', label: 'CRUSH' },
                { id: 'gacha', label: 'SLOTS' },
                { id: 'dvd', label: 'DVD' },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id as BrainrotChannel)}
                  className={`py-1.5 rounded-md font-black uppercase transition-all cursor-pointer ${
                    channel === ch.id
                      ? 'bg-[var(--accent)] text-white shadow-[2px_2px_0_#0e0e11]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className={`relative bg-[#090b1e] flex items-center justify-center overflow-hidden ${isLargePip ? 'h-[330px]' : 'h-[260px]'}`}>
              {channel === 'gacha' ? (
                <div
                  className="w-full h-full p-5 flex flex-col items-center justify-between"
                  style={{
                    backgroundImage:
                      'radial-gradient(circle at 50% 35%, rgba(124,92,255,0.28), transparent 65%), linear-gradient(180deg, #090b1e 0%, #17123a 100%)',
                  }}
                >
                  <div className="text-center space-y-1">
                    <div className="text-[11px] text-[var(--accent-lime)] font-black uppercase tracking-widest">
                      COSMIC SLOTS ✦
                    </div>
                    <div className="text-xs text-[#E2E8F0]">{gachaMsg}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {slots.map((sym, i) => (
                      <motion.div
                        key={`${i}-${sym}`}
                        animate={isSpinning ? { y: [-3, 3, -3] } : { scale: [1.08, 1] }}
                        transition={isSpinning ? { repeat: Infinity, duration: 0.14 } : { duration: 0.18 }}
                        className="w-18 h-22 sm:w-20 sm:h-24 rounded-xl border-[2.5px] border-[var(--border-ink)] shadow-[3px_3px_0_#0e0e11] flex items-center justify-center text-4xl bg-[#0e1226]"
                      >
                        {sym}
                      </motion.div>
                    ))}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={() => spinGacha(100)}
                      className="px-3.5 py-1.5 rounded-full bg-[var(--accent-lime)] text-[#0e0e11] border-2 border-[#0e0e11] font-black cursor-pointer disabled:opacity-50 shadow-[2px_2px_0_#0e0e11]"
                    >
                      SPIN -100
                    </button>
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={() => spinGacha(1000)}
                      className="px-3.5 py-1.5 rounded-full bg-[var(--accent-pink)] text-white border-2 border-[#0e0e11] font-black cursor-pointer disabled:opacity-50 shadow-[2px_2px_0_#0e0e11]"
                    >
                      VIP -1K
                    </button>
                  </div>
                </div>
              ) : (
                <canvas
                  ref={canvasRef}
                  width={isLargePip ? 540 : 410}
                  height={isLargePip ? 330 : 260}
                  onClick={() => {
                    if (channel === 'flappy') {
                      if (flappyBotRef.current) setFlappyBot(false);
                      flappyJumpTriggerRef.current = true;
                    }
                  }}
                  className="w-full h-full block cursor-pointer"
                />
              )}

              {channel === 'subway' && (
                <div className="absolute inset-x-0 bottom-2.5 px-3 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <div className="flex gap-1">
                    <button type="button" onClick={() => { setAutoPilot(false); autoPilotRef.current = false; runnerLaneRef.current = Math.max(0, runnerLaneRef.current - 1); }} className="px-2.5 py-1 rounded-md bg-[#0e1226]/90 border border-[#2d3660] text-white cursor-pointer">◀</button>
                    <button type="button" onClick={() => { setAutoPilot(false); autoPilotRef.current = false; runnerLaneRef.current = Math.min(2, runnerLaneRef.current + 1); }} className="px-2.5 py-1 rounded-md bg-[#0e1226]/90 border border-[#2d3660] text-white cursor-pointer">▶</button>
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => setAutoPilot((a) => !a)} className={`px-2.5 py-1 rounded-md border font-black cursor-pointer ${autoPilot ? 'bg-[var(--accent)] border-[#0e0e11] text-white' : 'bg-[#0e1226]/90 border-[#2d3660] text-white'}`}>
                      {autoPilot ? 'AUTO' : 'MANUAL'}
                    </button>
                    <button type="button" onClick={() => setRunnerSpeedMult((m) => (m >= 3 ? 1 : m + 1))} className="px-2.5 py-1 rounded-md bg-[#0e1226]/90 border border-[#2d3660] text-[var(--accent-lime)] font-black cursor-pointer">
                      {runnerSpeedMult}x
                    </button>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#0e1226]/90 border border-[#2d3660] text-[#B8FF3B] font-black">
                    ✦ <span ref={runnerScoreDomRef}>0</span>
                  </span>
                </div>
              )}

              {channel === 'flappy' && (
                <div className="absolute inset-x-0 bottom-2.5 px-3 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex gap-1">
                    {['🐧', '🐮', '🦊', '🛸'].map((sk) => (
                      <button key={sk} type="button" onClick={() => setFlappySkin(sk)} className={`px-2 py-0.5 rounded-md border cursor-pointer ${flappySkin === sk ? 'border-[var(--accent-lime)] bg-[var(--accent)]/40' : 'border-[#2d3660] bg-[#0e1226]/90'}`}>
                        {sk}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={() => setFlappyBot((b) => !b)} className={`px-2.5 py-1 rounded-md border font-black cursor-pointer ${flappyBot ? 'bg-[var(--accent)] text-white border-[#0e0e11]' : 'bg-[#0e1226]/90 text-white border-[#2d3660]'}`}>
                    {flappyBot ? 'BOT' : 'MANUAL'}
                  </button>
                  <span className="px-2.5 py-1 rounded-full bg-[#0e1226]/90 border border-[#2d3660] text-[var(--accent-lime)] font-black">
                    <span ref={flappyScoreDomRef}>0</span>
                  </span>
                </div>
              )}

              {channel === 'crush' && (
                <div className="absolute inset-x-0 bottom-2.5 px-3 flex items-center justify-between gap-2 text-[11px]">
                  <button type="button" onClick={() => { crushTriggerRef.current = true; addAuraToast(150, '-1 deadline crushed!', '💥'); }} className="px-3 py-1 rounded-full bg-[var(--accent-pink)] text-white border border-[#0e0e11] font-black cursor-pointer">
                    SMASH 💥
                  </button>
                  <button type="button" onClick={() => { spawnBlocksTriggerRef.current = true; }} className="px-3 py-1 rounded-full bg-[#0e1226]/90 border border-[var(--accent-lime)] text-[var(--accent-lime)] font-black cursor-pointer">
                    + BLOCKS
                  </button>
                </div>
              )}

              {channel === 'dvd' && (
                <div className="absolute inset-x-0 bottom-2.5 px-3 flex items-center justify-between gap-2 text-[11px]">
                  <button type="button" onClick={() => setDvdCount((c) => Math.min(20, c + 3))} className="px-3 py-1 rounded-full bg-[var(--accent)] text-white border border-[#0e0e11] font-black cursor-pointer">
                    + DVD ({dvdCount}/20)
                  </button>
                  <span className="px-2.5 py-1 rounded-full bg-[#0e1226]/90 border border-[#2d3660] text-[var(--accent-lime)] font-black">
                    CORNERS: <span ref={cornerHitsDomRef}>0</span>
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
