'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Fan,
  Flame,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import CyberCompanionSprites, {
  type ArmorMod,
  type ChassisModel,
  type CompanionMood,
} from '@/components/CyberCompanionSprites';
import {
  companionAudio,
  MEME_SOUND_PADS,
  type AudioEngineSnapshot,
  type MemePadItem,
} from '@/lib/companionAudio';

interface VectorPacket {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  code: string;
}

interface ChaosParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  label: string;
}

const PACKET_POOL = 8;
const THREAT_CODES = ['SYN_FLOOD', '0xDEADBEEF', 'SQLi_PKT', 'RCE', 'XSS', 'ROOTKIT'];

const CHASSIS_LIST: { id: ChassisModel; emoji: string; name: string }[] = [
  { id: 'tux', emoji: '🐧', name: 'TUX' },
  { id: 'kitsune', emoji: '🦊', name: 'FOX' },
  { id: 'kuro', emoji: '🥷', name: 'KURO' },
  { id: 'cow', emoji: '🐮', name: 'MOO' },
];

function buildLightningPath(targetPctX: number, targetPctY: number): string {
  const x1 = 110;
  const y1 = 78;
  const x2 = (targetPctX / 100) * 220;
  const y2 = (targetPctY / 100) * 155;
  const mx1 = x1 + (x2 - x1) * 0.33 + (Math.random() - 0.5) * 22;
  const my1 = y1 + (y2 - y1) * 0.33 + (Math.random() - 0.5) * 22;
  const mx2 = x1 + (x2 - x1) * 0.67 + (Math.random() - 0.5) * 22;
  const my2 = y1 + (y2 - y1) * 0.67 + (Math.random() - 0.5) * 22;
  return `M ${x1} ${y1} L ${mx1.toFixed(1)} ${my1.toFixed(1)} L ${mx2.toFixed(1)} ${my2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function randomPick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function renderSoundPadIcon(idx: number, isActive: boolean) {
  switch (idx) {
    case 0:
      return <Zap size={16} className={isActive ? 'animate-bounce' : ''} />;
    case 1:
      return <Sparkles size={16} className={isActive ? 'animate-spin' : ''} />;
    case 2:
      return <Flame size={16} className={isActive ? 'animate-pulse' : ''} />;
    default:
      return <Fan size={16} className={isActive ? 'animate-spin' : ''} />;
  }
}

export default function CyberCompanion({ chaosMode = false }: { chaosMode?: boolean }) {
  const [chassis, setChassis] = useState<ChassisModel>('tux');
  const [activeMod, setActiveMod] = useState<ArmorMod>('std');
  const [audioSnap, setAudioSnap] = useState<AudioEngineSnapshot>(() =>
    companionAudio.getSnapshot()
  );
  const [mood, setMood] = useState<CompanionMood>('chill');

  const [energy, setEnergy] = useState<number>(88);
  const [xp, setXp] = useState<number>(40);
  const [scrollSpike, setScrollSpike] = useState<number>(0);

  const [laserMode, setLaserMode] = useState<boolean>(false);
  const [abductActive, setAbductActive] = useState<boolean>(false);
  const [arenaShake, setArenaShake] = useState<boolean>(false);
  const [firewallActive, setFirewallActive] = useState<boolean>(false);
  const [firewallTimeLeft, setFirewallTimeLeft] = useState<number>(0);
  const [firewallScore, setFirewallScore] = useState<number>(0);
  const [firewallBest, setFirewallBest] = useState<number>(0);
  const [particles, setParticles] = useState<ChaosParticle[]>([]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const arenaRectRef = useRef<DOMRect | null>(null);
  const isVisibleRef = useRef<boolean>(true);

  const unitGroupRef = useRef<SVGGElement | null>(null);
  const headGroupRef = useRef<SVGGElement | null>(null);
  const eyeGroupRef = useRef<SVGGElement | null>(null);
  const blinkLidRef = useRef<SVGRectElement | null>(null);
  const leftLimbRef = useRef<SVGGElement | null>(null);
  const rightLimbRef = useRef<SVGGElement | null>(null);
  const tailOrCloakRef = useRef<SVGGElement | null>(null);
  const coreGlowRef = useRef<SVGCircleElement | null>(null);
  const bitsOrbitRef = useRef<SVGGElement | null>(null);
  const shieldOrbitRef = useRef<SVGGElement | null>(null);
  const railgunPathRef = useRef<SVGPathElement | null>(null);
  const wavePathRef = useRef<SVGPathElement | null>(null);
  const laserDotDomRef = useRef<HTMLDivElement | null>(null);

  const pointerRef = useRef({
    rx: 0.5,
    ry: 0.5,
    px: 0,
    py: 0,
    inside: false,
    shieldDeg: -90,
  });

  const motionRef = useRef({
    posX: 0,
    posY: 0,
    rot: 0,
    vx: 0,
    vy: 0,
    vRot: 0,
    eyeX: 0,
    eyeY: 0,
    recoilX: 0,
    recoilY: 0,
    scrollVelY: 0,
    lookOverrideX: 0,
    lookOverrideUntil: 0,
    nextBlinkAt: 2500,
    blinkEndAt: 0,
    yeetUntil: 0,
    grabbing: false,
    grabOffsetX: 0,
    grabOffsetY: 0,
    prevPointerPx: 0,
    prevPointerPy: 0,
  });

  const packetsRef = useRef<VectorPacket[]>(
    Array.from({ length: PACKET_POOL }, () => ({
      alive: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      code: '0x00',
    }))
  );
  const packetDomRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const interceptCountRef = useRef<number>(0);

  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const rubDistRef = useRef<number>(0);
  const spinAccumRef = useRef<number>(0);
  const lastAngleRef = useRef<number | null>(null);
  const lastGestureAtRef = useRef<number>(0);
  const pokeCountRef = useRef<number>(0);
  const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const railgunTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const level = Math.min(99, Math.floor(xp / 100) + 1);
  const activeMood: CompanionMood = chaosMode ? 'dead' : mood;
  const activeMemeId = audioSnap.activeMemeId;
  const partyStage = Boolean(activeMemeId);

  const accent =
    activeMood === 'dead' || activeMood === 'angry'
      ? '#EF4444'
      : activeMood === 'overclock'
        ? '#F2BF1D'
        : activeMood === 'hack'
          ? '#B8FF3B'
          : activeMood === 'yeet' || partyStage
            ? '#FF3B8B'
            : firewallActive
              ? '#38BDF8'
              : activeMod === 'halo'
                ? '#B8FF3B'
                : activeMod === 'drones'
                  ? '#FF3B8B'
                  : activeMod === 'overdrive'
                    ? '#F2BF1D'
                    : '#7C5CFF';

  const triggerShake = useCallback(() => {
    setArenaShake(true);
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setArenaShake(false), 240);
  }, []);

  const spawnBurst = useCallback(
    (label: string, x = 50, y = 40, color = '#B8FF3B', count = 1) => {
      const items: ChaosParticle[] = Array.from({ length: count }, (_, idx) => ({
        id: Date.now() + Math.random() + idx,
        x: Math.max(12, Math.min(88, x + (idx === 0 ? 0 : (Math.random() - 0.5) * 34))),
        y: Math.max(14, Math.min(82, y + (idx === 0 ? 0 : (Math.random() - 0.5) * 26))),
        color,
        label: idx === 0 ? label : ['✦', '♪', '★', '💥'][idx % 4],
      }));
      setParticles((prev) => [...prev.slice(-8), ...items]);
      setTimeout(() => {
        const ids = new Set(items.map((i) => i.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 760);
    },
    []
  );

  // Sync global audio state + cleanup local timers on unmount
  useEffect(() => {
    const unsub = companionAudio.subscribe(setAudioSnap);
    return () => {
      unsub();
      if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
      if (railgunTimerRef.current) clearTimeout(railgunTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleRef.current = entry.isIntersecting;
        });
      },
      { threshold: 0.02 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // 4 Sound/Music Buttons -> Activate party stage + visual mod immediately; click again to stop & reset
  const triggerSoundPad = useCallback(
    (pad: MemePadItem) => {
      if (activeMemeId === pad.id) {
        companionAudio.stopMeme();
        motionRef.current.vx = 0;
        motionRef.current.vy = 0;
        motionRef.current.vRot = 0;
        motionRef.current.yeetUntil = 0;
        setActiveMod('std');
        setAbductActive(false);
        setMood('chill');
        return;
      }

      setFirewallActive(false);
      setLaserMode(false);
      setActiveMod(pad.armorMod);
      setXp((v) => v + 15);

      if (pad.fx === 'spin') {
        setAbductActive(false);
        setMood('yeet');
        motionRef.current.vx = 2.6;
        motionRef.current.vy = -2.0;
        motionRef.current.vRot = 26;
        motionRef.current.yeetUntil = performance.now() + 2800;
        triggerShake();
      } else if (pad.fx === 'abduct') {
        setAbductActive(true);
        setMood('dizzy');
      } else if (pad.fx === 'halo') {
        setAbductActive(false);
        setMood('dance');
        triggerShake();
      } else {
        setAbductActive(false);
        setMood('overclock');
        motionRef.current.recoilY = -10;
        triggerShake();
      }

      spawnBurst(pad.burst, 50, 26, pad.burstColor, 5);
      companionAudio.playMemePad(pad, () => {
        setActiveMod('std');
        setAbductActive(false);
        setMood((m) => (m === 'dead' ? 'dead' : 'chill'));
      });
    },
    [activeMemeId, spawnBurst, triggerShake]
  );

  // Page-aware reactive telemetry
  useEffect(() => {
    let lastScrollY = window.scrollY;
    let lastScrollT = performance.now();
    let spikeResetTimer: ReturnType<typeof setTimeout> | null = null;
    let lastSpikeReact = 0;

    const onScroll = () => {
      const now = performance.now();
      const dt = Math.max(12, now - lastScrollT);
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastScrollT = now;

      const velPxPerSec = Math.round((Math.abs(dy) / dt) * 1000);
      motionRef.current.scrollVelY = Math.max(-24, Math.min(24, -dy * 0.34));

      if (velPxPerSec > 2600 && isVisibleRef.current && now - lastSpikeReact > 3500) {
        lastSpikeReact = now;
        setScrollSpike(velPxPerSec);
        if (spikeResetTimer) clearTimeout(spikeResetTimer);
        spikeResetTimer = setTimeout(() => setScrollSpike(0), 1800);
      }
    };

    const onCompanionSignal = (e: Event) => {
      const custom = e as CustomEvent<{ type: string }>;
      const sig = custom.detail?.type;
      if (sig === 'hire-evade') {
        motionRef.current.lookOverrideX = -9;
        motionRef.current.lookOverrideUntil = performance.now() + 2200;
        setMood('happy');
        spawnBurst('EVADED! 💨', 50, 28, '#38BDF8', 2);
      } else if (sig === 'wipe-init') {
        setMood('dead');
        triggerShake();
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('companion-signal', onCompanionSignal as EventListener);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('companion-signal', onCompanionSignal as EventListener);
      if (spikeResetTimer) clearTimeout(spikeResetTimer);
    };
  }, [spawnBurst, triggerShake]);

  // Unified 60fps Idle / Fling Ricochet Physics / Rave / Chaos / Shield Loop
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      if (unitGroupRef.current) {
        unitGroupRef.current.style.transform = 'translate3d(0px, 0px, 0) rotate(0deg)';
      }
      if (wavePathRef.current) {
        wavePathRef.current.setAttribute('d', 'M 0 75 L 220 75');
      }
      return;
    }

    let rafId = 0;
    let lastPounceAt = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (document.hidden || !isVisibleRef.current) return;

      const m = motionRef.current;
      const p = pointerRef.current;
      const isSleeping = activeMood === 'sleep';
      const isDancing = activeMood === 'dance' || partyStage;
      const isOverclocked = activeMood === 'overclock' || chaosMode;
      const isYeeting = now < m.yeetUntil;

      const freq = isSleeping ? 0.0014 : isDancing ? 0.011 : isOverclocked ? 0.0085 : 0.003;
      const breatheY = Math.sin(now * freq) * (isSleeping ? 2 : isDancing ? 9.5 : 5);
      const secondaryWave = Math.cos(now * freq * 1.4);

      m.recoilX *= 0.85;
      m.recoilY *= 0.85;
      m.scrollVelY *= 0.88;

      if (m.grabbing) {
        m.posX += (m.grabOffsetX - m.posX) * 0.45;
        m.posY += (m.grabOffsetY - m.posY) * 0.45;
        m.rot = Math.max(-28, Math.min(28, m.vx * 1.8));
      } else if (isYeeting || Math.abs(m.vx) > 0.6 || Math.abs(m.vy) > 0.6) {
        m.posX += m.vx;
        m.posY += m.vy;
        m.rot += m.vRot;

        if (m.posX > 95) {
          m.posX = 95;
          m.vx = -Math.abs(m.vx) * 0.88;
          m.vRot = -m.vRot;
        } else if (m.posX < -95) {
          m.posX = -95;
          m.vx = Math.abs(m.vx) * 0.88;
          m.vRot = -m.vRot;
        }
        if (m.posY > 42) {
          m.posY = 42;
          m.vy = -Math.abs(m.vy) * 0.88;
        } else if (m.posY < -44) {
          m.posY = -44;
          m.vy = Math.abs(m.vy) * 0.88;
        }

        if (!isYeeting) {
          m.vx *= 0.94;
          m.vy *= 0.94;
          m.vRot *= 0.92;
          if (Math.hypot(m.vx, m.vy) < 0.7) {
            m.vx = 0;
            m.vy = 0;
            m.vRot = 0;
          }
        }
      } else {
        let targetX = 0;
        let targetY = breatheY + m.scrollVelY + m.recoilY;
        let targetRot = 0;

        if (laserMode && p.inside && !isSleeping) {
          targetX = (p.rx - 0.5) * 145;
          targetY = (p.ry - 0.5) * 68 + breatheY * 0.5;
          targetRot = (targetX - m.posX) * 0.24;

          const dist = Math.hypot(targetX - m.posX, targetY - m.posY);
          if (dist < 12 && now - lastPounceAt > 1500) {
            lastPounceAt = now;
            setXp((v) => v + 12);
            companionAudio.playSfx('zap', true);
            spawnBurst('SNATCHED! ★', p.rx * 100, p.ry * 100, '#FF3B8B', 3);
          }
        } else if (abductActive) {
          targetY = -16 + Math.sin(now * 0.006) * 7;
          targetRot = Math.sin(now * 0.008) * 14;
        } else if (isDancing) {
          targetX = Math.sin(now * 0.0085) * 20 + m.recoilX;
          targetRot = Math.sin(now * 0.0085) * 12;
          targetY += Math.abs(Math.sin(now * 0.017)) * -8;
        } else {
          targetX = m.recoilX + (p.inside && !isSleeping ? (p.rx - 0.5) * 12 : 0);
          targetRot = p.inside && !isSleeping ? (p.rx - 0.5) * 5.5 : Math.sin(now * 0.0018) * 1.8;
        }

        m.posX += (targetX - m.posX) * 0.14;
        m.posY += (targetY - m.posY) * 0.14;
        m.rot += (targetRot - m.rot) * 0.16;

        if (chaosMode) {
          m.posX += (Math.random() - 0.5) * 3.2;
          m.posY += (Math.random() - 0.5) * 2.1;
        }
      }

      if (unitGroupRef.current) {
        const squash = isDancing ? 1 + Math.sin(now * 0.017) * 0.05 : 1;
        unitGroupRef.current.style.transform = `translate3d(${m.posX.toFixed(2)}px, ${m.posY.toFixed(2)}px, 0) rotate(${m.rot.toFixed(2)}deg) scaleY(${squash.toFixed(3)})`;
      }

      if (leftLimbRef.current) {
        const ly = secondaryWave * (isOverclocked || isDancing ? 8 : 3.5);
        const lr = Math.sin(now * freq * 1.4) * (isDancing ? 18 : 6);
        leftLimbRef.current.style.transform = `translate3d(0px, ${ly.toFixed(2)}px, 0) rotate(${lr.toFixed(1)}deg)`;
      }
      if (rightLimbRef.current) {
        const ry = -secondaryWave * (isOverclocked || isDancing ? 8 : 3.5);
        const rr = -Math.sin(now * freq * 1.4) * (isDancing ? 18 : 6);
        rightLimbRef.current.style.transform = `translate3d(0px, ${ry.toFixed(2)}px, 0) rotate(${rr.toFixed(1)}deg)`;
      }
      if (tailOrCloakRef.current) {
        const tr = Math.sin(now * freq * 1.8) * (isOverclocked || isDancing ? 14 : 6);
        tailOrCloakRef.current.style.transform = `rotate(${tr.toFixed(2)}deg)`;
      }
      if (coreGlowRef.current) {
        const pulse = 0.5 + (Math.sin(now * (isOverclocked ? 0.015 : 0.005)) + 1) * 0.25;
        coreGlowRef.current.style.opacity = pulse.toFixed(2);
      }
      if (bitsOrbitRef.current) {
        bitsOrbitRef.current.style.transform = `rotate(${((now * 0.09) % 360).toFixed(1)}deg)`;
      }

      let desiredEyeX = 0;
      let desiredEyeY = 0;
      if (now < m.lookOverrideUntil) {
        desiredEyeX = m.lookOverrideX;
        desiredEyeY = -1.5;
      } else if (p.inside && !isSleeping) {
        desiredEyeX = (p.rx - 0.5) * 14;
        desiredEyeY = (p.ry - 0.5) * 9;
      }

      m.eyeX += (desiredEyeX - m.eyeX) * 0.22;
      m.eyeY += (desiredEyeY - m.eyeY) * 0.22;

      if (eyeGroupRef.current) {
        eyeGroupRef.current.style.transform = `translate3d(${m.eyeX.toFixed(2)}px, ${m.eyeY.toFixed(2)}px, 0)`;
      }
      if (headGroupRef.current) {
        headGroupRef.current.style.transform = `translate3d(${(m.eyeX * 0.28).toFixed(2)}px, ${(m.eyeY * 0.22).toFixed(2)}px, 0)`;
      }

      if (blinkLidRef.current) {
        if (isSleeping) {
          blinkLidRef.current.style.transform = 'scaleY(1)';
        } else {
          if (now > m.nextBlinkAt) {
            m.blinkEndAt = now + 130;
            m.nextBlinkAt = now + 2400 + Math.random() * 2800;
          }
          blinkLidRef.current.style.transform = now < m.blinkEndAt ? 'scaleY(1)' : 'scaleY(0)';
        }
      }

      if (firewallActive && shieldOrbitRef.current) {
        shieldOrbitRef.current.style.transform = `rotate(${p.shieldDeg.toFixed(1)}deg)`;
      }

      const audioLv = partyStage ? companionAudio.getAudioLevel() : 0;

      if (wavePathRef.current) {
        const amp = isSleeping
          ? 2
          : (firewallActive || isOverclocked || isDancing ? 10 : 4.5) + audioLv * 14;
        const phase = now * (isOverclocked || isDancing ? 0.016 : 0.005);
        let d = 'M 0 75';
        for (let wx = 0; wx <= 220; wx += 14) {
          const wy = 75 + Math.sin(wx * 0.065 + phase) * amp;
          d += ` L ${wx} ${wy.toFixed(1)}`;
        }
        wavePathRef.current.setAttribute('d', d);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeMood, chaosMode, partyStage, abductActive, laserMode, firewallActive, spawnBurst]);

  // Firewall Defender Simulation Loop
  useEffect(() => {
    if (!firewallActive) return;

    const timer = setInterval(() => {
      setFirewallTimeLeft((t) => {
        if (t <= 1) {
          setFirewallActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const packets = packetsRef.current;
    const hidePacket = (i: number) => {
      packets[i].alive = false;
      const el = packetDomRefs.current[i];
      if (el) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      }
    };

    const spawnPacket = (i: number) => {
      const side = Math.floor(Math.random() * 4);
      let sx = 50;
      let sy = 50;
      if (side === 0) {
        sx = 12 + Math.random() * 76;
        sy = 4;
      } else if (side === 1) {
        sx = 94;
        sy = 14 + Math.random() * 72;
      } else if (side === 2) {
        sx = 12 + Math.random() * 76;
        sy = 94;
      } else {
        sx = 6;
        sy = 14 + Math.random() * 72;
      }

      const dx = 50 - sx;
      const dy = 50 - sy;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = 0.36 + Math.random() * 0.18;

      const pkt = packets[i];
      pkt.alive = true;
      pkt.x = sx;
      pkt.y = sy;
      pkt.vx = (dx / dist) * speed;
      pkt.vy = (dy / dist) * speed;
      pkt.code = randomPick(THREAT_CODES);

      const el = packetDomRefs.current[i];
      if (el) {
        el.style.left = `${pkt.x.toFixed(2)}%`;
        el.style.top = `${pkt.y.toFixed(2)}%`;
        el.style.transform = `translate(-50%, -50%) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)}deg)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    };

    for (let i = 0; i < PACKET_POOL; i++) hidePacket(i);
    spawnPacket(0);
    spawnPacket(1);
    spawnPacket(2);

    let raf = 0;
    let last = performance.now();
    let spawnClock = 0;
    let lastBreachAt = 0;

    const tickFirewall = (now: number) => {
      raf = requestAnimationFrame(tickFirewall);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(2.4, (now - last) / 16.67);
      last = now;

      spawnClock += dt;
      if (spawnClock > 21) {
        spawnClock = 0;
        const free = packets.findIndex((p) => !p.alive);
        const aliveCount = packets.filter((p) => p.alive).length;
        if (free !== -1 && aliveCount < 5) spawnPacket(free);
      }

      const shieldDeg = pointerRef.current.shieldDeg;

      for (let i = 0; i < PACKET_POOL; i++) {
        const pkt = packets[i];
        if (!pkt.alive) continue;

        pkt.x += pkt.vx * dt;
        pkt.y += pkt.vy * dt;

        const relX = pkt.x - 50;
        const relY = pkt.y - 50;
        const distFromCenter = Math.hypot(relX, relY);

        if (distFromCenter >= 15 && distFromCenter <= 24) {
          const pktAngleFromCenter = (Math.atan2(relY, relX) * 180) / Math.PI;
          let diff = ((pktAngleFromCenter - shieldDeg + 540) % 360) - 180;
          if (diff < -180) diff += 360;
          if (Math.abs(diff) <= 44) {
            hidePacket(i);
            interceptCountRef.current += 1;
            setFirewallScore(interceptCountRef.current);
            motionRef.current.recoilX = -Math.cos((pktAngleFromCenter * Math.PI) / 180) * 5;
            motionRef.current.recoilY = -Math.sin((pktAngleFromCenter * Math.PI) / 180) * 5;
            companionAudio.playSfx('parry', true);
            spawnBurst('PARRY! 💥', pkt.x, pkt.y, '#B8FF3B', 2);
            continue;
          }
        }

        if (distFromCenter < 11) {
          hidePacket(i);
          if (now - lastBreachAt > 600) {
            lastBreachAt = now;
            setMood('angry');
            setEnergy((e) => Math.max(5, e - 10));
            motionRef.current.recoilX = (Math.random() - 0.5) * 14;
            motionRef.current.recoilY = 7;
            triggerShake();
            companionAudio.playSfx('breach', true);
            spawnBurst(pkt.code, pkt.x, pkt.y, '#EF4444', 2);
          }
          continue;
        }

        if (pkt.x < -10 || pkt.x > 110 || pkt.y < -10 || pkt.y > 110) {
          hidePacket(i);
          continue;
        }

        const el = packetDomRefs.current[i];
        if (el) {
          el.style.left = `${pkt.x.toFixed(2)}%`;
          el.style.top = `${pkt.y.toFixed(2)}%`;
        }
      }
    };

    raf = requestAnimationFrame(tickFirewall);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
    };
  }, [firewallActive, spawnBurst, triggerShake]);

  const prevFirewallRef = useRef<boolean>(false);
  useEffect(() => {
    if (prevFirewallRef.current && !firewallActive && firewallTimeLeft === 0) {
      const intercepts = interceptCountRef.current;
      interceptCountRef.current = 0;
      setFirewallBest((prev) => Math.max(prev, intercepts));
      setMood('happy');
      setXp((v) => v + intercepts * 12);
      companionAudio.playSfx('flag', true);
      spawnBurst(`★ ${intercepts}`, 50, 35, '#B8FF3B', 4);
    }
    prevFirewallRef.current = firewallActive;
  }, [firewallActive, firewallTimeLeft, spawnBurst]);

  const drawLightningBolt = (targetPctX: number, targetPctY: number) => {
    const bolt = railgunPathRef.current;
    if (!bolt) return;
    bolt.setAttribute('d', buildLightningPath(targetPctX, targetPctY));
    bolt.style.opacity = '1';
    if (railgunTimerRef.current) clearTimeout(railgunTimerRef.current);
    railgunTimerRef.current = setTimeout(() => {
      if (railgunPathRef.current) railgunPathRef.current.style.opacity = '0';
    }, 170);
  };

  const fireRailgunAtPacket = (i: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const pkt = packetsRef.current[i];
    if (!pkt?.alive) return;

    pkt.alive = false;
    const el = packetDomRefs.current[i];
    if (el) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
    }
    interceptCountRef.current += 1;
    setFirewallScore(interceptCountRef.current);
    companionAudio.playSfx('zap', true);
    triggerShake();

    const shotRad = Math.atan2(pkt.y - 50, pkt.x - 50);
    motionRef.current.recoilX = -Math.cos(shotRad) * 11;
    motionRef.current.recoilY = -Math.sin(shotRad) * 8;
    drawLightningBolt(pkt.x, pkt.y);

    setMood('hack');
    spawnBurst('⚡', pkt.x, pkt.y, '#FF3B8B', 3);
  };

  const triggerYeet = () => {
    setFirewallActive(false);
    setLaserMode(false);
    setMood('yeet');
    motionRef.current.vx = (Math.random() > 0.5 ? 1 : -1) * (5.5 + Math.random() * 2.5);
    motionRef.current.vy = (Math.random() > 0.5 ? 1 : -1) * (4.2 + Math.random() * 2);
    motionRef.current.vRot = (Math.random() > 0.5 ? 1 : -1) * 14;
    motionRef.current.yeetUntil = performance.now() + 2000;
    companionAudio.playSfx('yeet', true);
    triggerShake();
    spawnBurst('YEET!! 💥', 50, 42, '#FF3B8B', 5);

    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    actionTimerRef.current = setTimeout(() => {
      setMood('happy');
    }, 2200);
  };

  const triggerHeadpat = () => {
    setMood('happy');
    setXp((v) => v + 15);
    setEnergy((en) => Math.min(100, en + 5));
    companionAudio.playSfx('pat', true);
    spawnBurst('♥ VIBES!', 50, 28, '#FF3B8B', 4);
  };

  const toggleCowAbduction = () => {
    setAbductActive((prev) => {
      const next = !prev;
      if (next) {
        setMood('dizzy');
        companionAudio.playSfx('yeet', true);
        spawnBurst('🛸 MOOO?!', 50, 26, '#B8FF3B', 4);
      } else {
        setMood('chill');
      }
      return next;
    });
  };

  const handleArenaPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (firewallActive || laserMode || activeMood === 'sleep' || activeMood === 'dead') return;
    const el = arenaRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    const unitScreenX = rect.width / 2 + motionRef.current.posX;
    const unitScreenY = rect.height / 2 + motionRef.current.posY;
    if (Math.hypot(px - unitScreenX, py - unitScreenY) < 64) {
      motionRef.current.grabbing = true;
      motionRef.current.grabOffsetX = px - rect.width / 2;
      motionRef.current.grabOffsetY = py - rect.height / 2;
      motionRef.current.prevPointerPx = px;
      motionRef.current.prevPointerPy = py;
      setMood('yeet');
    }
  };

  const handleArenaPointerUp = () => {
    if (motionRef.current.grabbing) {
      motionRef.current.grabbing = false;
      motionRef.current.vRot = motionRef.current.vx * 1.4;
      companionAudio.playSfx('yeet', true);
      if (Math.hypot(motionRef.current.vx, motionRef.current.vy) > 4) {
        spawnBurst('FLING! ✦', 50, 42, '#38BDF8', 3);
      }
      setMood('happy');
    }
  };

  const handleArenaPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    arenaRectRef.current = e.currentTarget.getBoundingClientRect();
    pointerRef.current.inside = true;
    if (laserMode && laserDotDomRef.current) {
      laserDotDomRef.current.style.opacity = '1';
    }
  };

  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = arenaRef.current;
    if (!el) return;
    const rect = arenaRectRef.current || el.getBoundingClientRect();
    arenaRectRef.current = rect;

    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const rx = Math.max(0, Math.min(1, px / (rect.width || 1)));
    const ry = Math.max(0, Math.min(1, py / (rect.height || 1)));

    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const angleDeg = (Math.atan2(py - cy, px - cx) * 180) / Math.PI;

    pointerRef.current.px = px;
    pointerRef.current.py = py;
    pointerRef.current.rx = rx;
    pointerRef.current.ry = ry;
    pointerRef.current.inside = true;
    pointerRef.current.shieldDeg = angleDeg;

    if (motionRef.current.grabbing) {
      const dx = px - motionRef.current.prevPointerPx;
      const dy = py - motionRef.current.prevPointerPy;
      motionRef.current.vx = dx * 0.55;
      motionRef.current.vy = dy * 0.55;
      motionRef.current.grabOffsetX = Math.max(-90, Math.min(90, px - cx));
      motionRef.current.grabOffsetY = Math.max(-42, Math.min(42, py - cy));
      motionRef.current.prevPointerPx = px;
      motionRef.current.prevPointerPy = py;
      return;
    }

    if (laserMode && laserDotDomRef.current) {
      laserDotDomRef.current.style.opacity = '1';
      laserDotDomRef.current.style.transform = `translate3d(${px - 9}px, ${py - 9}px, 0)`;
    }

    if (firewallActive || laserMode || activeMood === 'sleep' || activeMood === 'dead') return;

    const now = Date.now();
    if (ry > 0.16 && ry < 0.62 && rx > 0.26 && rx < 0.74) {
      if (lastPosRef.current) {
        const dist = Math.hypot(px - lastPosRef.current.x, py - lastPosRef.current.y);
        rubDistRef.current += dist;
        if (rubDistRef.current > 230 && now - lastGestureAtRef.current > 2200) {
          rubDistRef.current = 0;
          lastGestureAtRef.current = now;
          triggerHeadpat();
        }
      }
      lastPosRef.current = { x: px, y: py };
    } else {
      lastPosRef.current = null;
    }

    const rad = Math.atan2(py - cy, px - cx);
    if (lastAngleRef.current !== null) {
      let delta = rad - lastAngleRef.current;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      spinAccumRef.current += delta;

      if (Math.abs(spinAccumRef.current) > Math.PI * 5 && now - lastGestureAtRef.current > 3200) {
        spinAccumRef.current = 0;
        lastGestureAtRef.current = now;
        setMood('dizzy');
        setXp((v) => v + 20);
        companionAudio.playSfx('breach', true);
        spawnBurst('🌀 DIZZY!', 50, 26, '#A855F7', 4);
      }
    }
    lastAngleRef.current = rad;
  };

  const handleArenaPointerLeave = () => {
    handleArenaPointerUp();
    arenaRectRef.current = null;
    pointerRef.current.inside = false;
    lastPosRef.current = null;
    lastAngleRef.current = null;
    rubDistRef.current = 0;
    spinAccumRef.current = 0;
    if (laserDotDomRef.current) {
      laserDotDomRef.current.style.opacity = '0';
    }
  };

  const handleArenaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (motionRef.current.grabbing || Math.hypot(motionRef.current.vx, motionRef.current.vy) > 3) {
      return;
    }

    if (firewallActive) {
      const rect = arenaRef.current?.getBoundingClientRect();
      if (!rect) return;
      const clickX = ((e.clientX - rect.left) / rect.width) * 100;
      const clickY = ((e.clientY - rect.top) / rect.height) * 100;

      let bestIdx = -1;
      let bestDist = 18;
      packetsRef.current.forEach((p, idx) => {
        if (!p.alive) return;
        const d = Math.hypot(p.x - clickX, p.y - clickY);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });

      if (bestIdx !== -1) {
        fireRailgunAtPacket(bestIdx);
      } else {
        drawLightningBolt(clickX, clickY);
        companionAudio.playSfx('zap', true);
      }
      return;
    }

    if (laserMode || activeMood === 'dead') return;
    if (activeMood === 'sleep') {
      setMood('chill');
      spawnBurst('✦', 50, 26, '#B8FF3B', 2);
      return;
    }

    pokeCountRef.current += 1;
    if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = setTimeout(() => {
      pokeCountRef.current = 0;
    }, 2000);

    if (pokeCountRef.current >= 4) {
      pokeCountRef.current = 0;
      setMood('angry');
      motionRef.current.recoilY = -12;
      triggerShake();
      companionAudio.playSfx('breach', true);
      spawnBurst('⚡', 50, 26, '#EF4444', 4);
    } else {
      motionRef.current.recoilY = -5;
      setMood('happy');
      setXp((v) => v + 5);
      companionAudio.playSfx('boop', true);
      spawnBurst('BOOP! ✦', 50, 30, '#38BDF8', 2);
    }
  };

  const toggleLaser = () => {
    setFirewallActive(false);
    setLaserMode((prev) => {
      const next = !prev;
      setMood(next ? 'happy' : 'chill');
      return next;
    });
  };

  const startFirewall = () => {
    setLaserMode(false);
    setFirewallScore(0);
    setFirewallActive(true);
    setFirewallTimeLeft(16);
    setMood('shield');
    companionAudio.playSfx('overclock', true);
  };

  return (
    <div
      ref={rootRef}
      style={{
        boxShadow: partyStage
          ? '-6px 6px 0 #ff3b8b, 6px -6px 0 #b8ff3b'
          : '6px 6px 0 var(--shadow-color)',
        backgroundImage: 'radial-gradient(rgba(124,92,255,0.12) 1px, transparent 1px)',
        backgroundSize: '12px 12px',
      }}
      className={`w-full max-w-[620px] rounded-xl bg-[var(--surface)] border-[3px] border-[var(--border-ink)] p-3 sm:p-3.5 font-mono text-xs select-none flex flex-col gap-2.5 relative transition-all duration-200 ${
        arenaShake ? 'translate-x-1 -translate-y-0.5 rotate-[0.6deg]' : ''
      }`}
    >
      {/* Floating Star Sticker Accent */}
      <span
        aria-hidden="true"
        className={`hidden sm:inline-flex items-center justify-center w-6 h-6 rounded-full border-2 border-[#0e0e11] font-black text-xs -top-3 right-5 absolute shadow-[2px_2px_0_#0e0e11] z-20 transition-transform ${
          partyStage ? 'bg-[var(--accent-pink)] text-white animate-spin' : 'bg-[var(--accent-lime)] text-[#0e0e11] rotate-12'
        }`}
      >
        ✦
      </span>

      {/* 1. COMPACT CHASSIS BAR + LEVEL ONLY */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-[var(--border-ink)]">
        <div className="flex flex-wrap items-center gap-1.5">
          {CHASSIS_LIST.map((c) => {
            const active = chassis === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  if (c.id === 'cow' && chassis === 'cow') {
                    toggleCowAbduction();
                    return;
                  }
                  setChassis(c.id);
                  setMood('happy');
                  companionAudio.playSfx('boop', true);
                  spawnBurst(`${c.emoji} ${c.name}`, 50, 28, '#B8FF3B', 3);
                }}
                className={`px-2 py-1 rounded-md border-2 border-[var(--border-ink)] text-[10px] tracking-wider uppercase transition-all cursor-pointer inline-flex items-center gap-1 ${
                  active
                    ? 'bg-[var(--accent)] text-white font-black shadow-[2px_2px_0_#0e0e11] -translate-y-0.5'
                    : 'bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                <span aria-hidden="true">{c.emoji}</span>
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>

        <span className="px-2 py-1 rounded-md bg-[var(--accent-lime)] text-[#0e0e11] border-2 border-[#0e0e11] font-black whitespace-nowrap text-[10px] uppercase">
          LV.{level}
        </span>
      </div>

      {/* 2. COSMIC COMIC-ARCADE ARENA */}
      <div
        ref={arenaRef}
        onPointerDown={handleArenaPointerDown}
        onPointerUp={handleArenaPointerUp}
        onPointerEnter={handleArenaPointerEnter}
        onPointerMove={handleArenaPointerMove}
        onPointerLeave={handleArenaPointerLeave}
        onClick={handleArenaClick}
        className={`relative w-full min-h-[19.5rem] sm:min-h-[21rem] rounded-lg border-2 flex flex-col items-center justify-between gap-2 p-2.5 sm:p-3 overflow-hidden transition-colors touch-none cursor-grab active:cursor-grabbing ${
          firewallActive
            ? 'border-sky-400'
            : partyStage
              ? 'border-[#ff3b8b]'
              : laserMode
                ? 'border-red-500'
                : 'border-[#2f355c] hover:border-[var(--accent)]'
        }`}
        style={{
          backgroundImage: partyStage
            ? 'radial-gradient(circle at 20% 22%, rgba(255,59,139,0.34), transparent 52%), radial-gradient(circle at 82% 28%, rgba(56,189,248,0.28), transparent 48%), radial-gradient(circle at 50% 88%, rgba(184,255,59,0.2), transparent 55%), linear-gradient(180deg, #0b0920 0%, #1b1145 60%, #120c2c 100%)'
            : 'radial-gradient(circle at 50% 38%, rgba(124,92,255,0.22), transparent 62%), radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(180deg, #090b1e 0%, #141038 62%, #0c122e 100%)',
          backgroundSize: partyStage
            ? '100% 100%, 100% 100%, 100% 100%'
            : '100% 100%, 18px 18px, 100% 100%',
        }}
      >
        {/* Subtle Halftone Comic Corner Accent */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-20 z-[2]"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.35) 1px, transparent 1px)',
            backgroundSize: '16px 16px',
            maskImage: 'radial-gradient(circle at center, transparent 48%, black 100%)',
            WebkitMaskImage: 'radial-gradient(circle at center, transparent 48%, black 100%)',
          }}
        />

        {/* Animated Equalizer Bars (only when 4 sound pads are active) */}
        {partyStage && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-11 inset-x-4 flex items-end justify-between gap-1 h-9 opacity-50 z-[4]"
          >
            {Array.from({ length: 16 }).map((_, idx) => (
              <span
                key={idx}
                style={{
                  animation: `companionEqBar ${0.38 + (idx % 5) * 0.1}s ease-in-out infinite alternate`,
                  animationDelay: `${(idx % 4) * -0.15}s`,
                  transformOrigin: 'bottom',
                  height: `${40 + ((idx * 29) % 60)}%`,
                  backgroundColor:
                    idx % 3 === 0 ? '#b8ff3b' : idx % 3 === 1 ? '#ff3b8b' : '#38bdf8',
                }}
                className="companion-eq-bar flex-1 rounded-t-xs"
              />
            ))}
          </div>
        )}

        {/* Red Laser Tracking Dot */}
        {laserMode && (
          <div
            ref={laserDotDomRef}
            style={{ opacity: 0, willChange: 'transform', transform: 'translate3d(0px, 0px, 0)' }}
            className="absolute top-0 left-0 w-[18px] h-[18px] rounded-full border border-red-400 bg-red-500/25 flex items-center justify-center pointer-events-none z-30"
          >
            <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_12px_#EF4444]" />
          </div>
        )}

        {/* Electric Railgun Lightning Layer */}
        <svg viewBox="0 0 220 155" className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible">
          <path
            ref={railgunPathRef}
            d="M 110 78 L 110 78"
            stroke="#B8FF3B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            style={{
              opacity: 0,
              filter: 'drop-shadow(0 0 10px #38BDF8)',
              transition: 'opacity 0.1s linear',
            }}
          />
        </svg>

        {/* Minimal Top Arena HUD */}
        <div className="w-full flex items-center justify-between gap-2 text-[9px] text-[#94A3B8] z-10 pointer-events-none uppercase">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#0e1226]/90 border border-[#2d3660]">
            <Zap size={10} className="text-[var(--accent-lime)]" />
            <span className="text-[#E2E8F0] font-bold">{energy}%</span>
          </span>

          <div className="flex items-center gap-1.5">
            {firewallActive ? (
              <span className="px-2 py-0.5 rounded-full bg-[var(--accent-lime)] text-[#0e0e11] font-black">
                🛡 {firewallScore} · {firewallTimeLeft}S
              </span>
            ) : scrollSpike > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-[#f2bf1d] text-[#0e0e11] font-black">
                ⚡ {scrollSpike}
              </span>
            ) : firewallBest > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-[#0e1226]/90 border border-[#2d3660] text-sky-400 font-bold">
                ★ {firewallBest}
              </span>
            ) : null}
          </div>
        </div>

        {/* Mascot Stage */}
        <CyberCompanionSprites
          chassis={chassis}
          activeMood={activeMood}
          armorMod={activeMod}
          accent={accent}
          firewallActive={firewallActive}
          raveMode={partyStage}
          chaosFx={false}
          abductActive={abductActive}
          bgmPlaying={partyStage}
          unitGroupRef={unitGroupRef}
          headGroupRef={headGroupRef}
          eyeGroupRef={eyeGroupRef}
          blinkLidRef={blinkLidRef}
          leftLimbRef={leftLimbRef}
          rightLimbRef={rightLimbRef}
          tailOrCloakRef={tailOrCloakRef}
          coreGlowRef={coreGlowRef}
          bitsOrbitRef={bitsOrbitRef}
          shieldOrbitRef={shieldOrbitRef}
          wavePathRef={wavePathRef}
        />

        {/* Incoming Threat Warhead Pool */}
        {firewallActive &&
          Array.from({ length: PACKET_POOL }).map((_, i) => (
            <button
              key={i}
              ref={(el) => {
                packetDomRefs.current[i] = el;
              }}
              type="button"
              onClick={(e) => fireRailgunAtPacket(i, e)}
              style={{ opacity: 0, pointerEvents: 'none', left: '50%', top: '50%' }}
              className="absolute w-10 h-10 flex items-center justify-center z-30 cursor-crosshair select-none focus:outline-none group"
              title="Zap!"
            >
              <svg viewBox="0 0 36 24" className="w-9 h-6 overflow-visible drop-shadow-[0_0_8px_rgba(255,59,139,0.9)] group-hover:scale-125 transition-transform">
                <line x1="0" y1="12" x2="16" y2="12" stroke="#FF3B8B" strokeWidth="2" strokeDasharray="3 2" />
                <polygon points="32,12 16,4 20,12 16,20" fill="#FF3B8B" stroke="#FDE047" strokeWidth="1.2" />
                <circle cx="22" cy="12" r="2" fill="#FFFFFF" />
              </svg>
            </button>
          ))}

        {/* Bottom Compact Arcade Buttons */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full flex flex-wrap items-center justify-between gap-1.5 text-[9px] sm:text-[10px] uppercase z-20"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={triggerYeet}
              className="px-2 py-1 rounded bg-[var(--accent-pink)] text-white border border-[#0e0e11] font-black cursor-pointer hover:brightness-110 inline-flex items-center gap-1"
            >
              <Zap size={10} />
              <span>YEET</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={toggleLaser}
              className={`px-2 py-1 rounded border font-bold cursor-pointer inline-flex items-center gap-1 transition-colors ${
                laserMode
                  ? 'bg-red-500 text-white border-red-300'
                  : 'bg-[#0e1226]/90 border-[#2d3660] text-[#cbd5e1] hover:border-red-400'
              }`}
            >
              <Crosshair size={10} />
              <span>LASER</span>
            </button>

            <button
              type="button"
              disabled={firewallActive}
              onClick={startFirewall}
              className="px-2 py-1 rounded bg-sky-500/20 border border-sky-400 text-sky-300 hover:bg-sky-400 hover:text-black font-black cursor-pointer disabled:opacity-40 inline-flex items-center gap-1"
            >
              <Shield size={10} />
              <span>PLAY</span>
            </button>
          </div>
        </div>

        {/* Kinetic Burst Particles */}
        {particles.map((s) => (
          <span
            key={s.id}
            style={{ left: `${s.x}%`, top: `${s.y}%`, color: s.color }}
            className="absolute -translate-x-1/2 text-[11px] font-black tracking-wider pointer-events-none z-30 animate-[fadeUp_0.75s_ease-out_forwards] drop-shadow-[0_2px_0_#000] whitespace-nowrap"
          >
            {s.label}
          </span>
        ))}
      </div>

      {/* 3. 4 COMPACT ICON-ONLY MUSIC & MEME FX BUTTONS (HORIZONTAL ROW) */}
      <div className="flex flex-row items-center justify-center gap-2 pt-0.5">
        {MEME_SOUND_PADS.map((pad, idx) => {
          const isPlayingThis = activeMemeId === pad.id;
          return (
            <button
              key={pad.id}
              type="button"
              data-audio-control="true"
              onClick={() => triggerSoundPad(pad)}
              aria-label={`Sound pad ${idx + 1}`}
              className={`w-11 h-8 rounded-md border-2 border-[var(--border-ink)] inline-flex items-center justify-center cursor-pointer transition-all shrink-0 ${
                isPlayingThis
                  ? 'bg-[#0e0e11] text-white -translate-y-0.5 shadow-[2px_2px_0_var(--shadow-color)]'
                  : 'bg-[var(--surface-2)] text-[var(--ink)] hover:-translate-y-0.5 hover:shadow-[2px_2px_0_var(--shadow-color)] active:translate-y-0'
              }`}
              style={
                isPlayingThis
                  ? { borderColor: pad.burstColor, color: pad.burstColor }
                  : undefined
              }
            >
              {renderSoundPadIcon(idx, isPlayingThis)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
