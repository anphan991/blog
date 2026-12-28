'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AudioLines, Orbit, Sparkles, Waves } from 'lucide-react';
import type { GitHubContributionDay } from '@/lib/github';
import { companionAudio } from '@/lib/companionAudio';
import {
  type PaletteTuple,
  findPeakDay,
  shadeHex,
} from '@/components/heatmap/heatmapTypes';

interface SkylineWaveCanvasProps {
  days: GitHubContributionDay[];
  palette: PaletteTuple;
  isDark: boolean;
  reduceMotion: boolean;
  hoveredCell: GitHubContributionDay | null;
  onHoverCell: (cell: GitHubContributionDay | null) => void;
}

interface HitCube {
  cell: GitHubContributionDay;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  topQuad: [number, number, number, number, number, number, number, number];
}

interface ShockwaveRipple {
  weekIdx: number;
  dayIdx: number;
  startedAt: number;
}

interface SkyStar {
  xFrac: number;
  yFrac: number;
  size: number;
  phase: number;
  color: string;
}

const TOTAL_WEEKS = 53;
const TOTAL_DAYS = 7;

const SKY_STARS: SkyStar[] = Array.from({ length: 34 }, (_, i) => ({
  xFrac: ((i * 73 + 17) % 97) / 100,
  yFrac: ((i * 41 + 11) % 72) / 100,
  size: i % 5 === 0 ? 2.1 : 1.3,
  phase: i * 0.9,
  color: ['#B8FF3B', '#FF3B8B', '#38BDF8', '#A98EFF', '#FFFFFF'][i % 5],
}));

function pointInQuad(
  px: number,
  py: number,
  q: [number, number, number, number, number, number, number, number]
): boolean {
  const xs = [q[0], q[2], q[4], q[6]];
  const ys = [q[1], q[3], q[5], q[7]];
  let inside = false;
  for (let i = 0, j = 3; i < 4; j = i++) {
    const xi = xs[i];
    const yi = ys[i];
    const xj = xs[j];
    const yj = ys[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function findLongestStreakSet(days: GitHubContributionDay[]): GitHubContributionDay[] {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let best: GitHubContributionDay[] = [];
  let current: GitHubContributionDay[] = [];
  for (const d of sorted) {
    if (d.count > 0) {
      current.push(d);
      if (current.length > best.length) best = current;
    } else {
      current = [];
    }
  }
  return best;
}

export default function SkylineWaveCanvas({
  days,
  palette,
  isDark,
  reduceMotion,
  hoveredCell,
  onHoverCell,
}: SkylineWaveCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitListRef = useRef<HitCube[]>([]);
  const hoveredCellRef = useRef<GitHubContributionDay | null>(null);
  const waveOnRef = useRef(true);
  const beamsOnRef = useRef(true);
  const ufoOnRef = useRef(true);
  const ripplesRef = useRef<ShockwaveRipple[]>([]);
  const pointerTiltRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const smoothTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const ufoPosRef = useRef<{ w: number; d: number }>({ w: 26, d: 3 });
  const visibleRef = useRef(true);
  const audioPlayingRef = useRef(false);
  const wakeRenderRef = useRef<(() => void) | null>(null);

  const [waveOn, setWaveOn] = useState(true);
  const [beamsOn, setBeamsOn] = useState(true);
  const [ufoOn, setUfoOn] = useState(true);
  const [audioReactive, setAudioReactive] = useState(false);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const peakDay = useMemo(() => findPeakDay(days), [days]);
  const maxCount = useMemo(() => Math.max(1, ...days.map((d) => d.count)), [days]);
  const longestStreakDays = useMemo(() => findLongestStreakSet(days), [days]);
  const streakKeySet = useMemo(
    () => new Set(longestStreakDays.map((d) => d.key)),
    [longestStreakDays]
  );

  const gridMap = useMemo(() => {
    const map = new Map<string, GitHubContributionDay>();
    for (const d of days) {
      map.set(`${d.weekIdx}:${d.dayIdx}`, d);
    }
    return map;
  }, [days]);

  useEffect(() => {
    hoveredCellRef.current = hoveredCell;
  }, [hoveredCell]);

  useEffect(() => {
    waveOnRef.current = waveOn;
  }, [waveOn]);

  useEffect(() => {
    beamsOnRef.current = beamsOn;
  }, [beamsOn]);

  useEffect(() => {
    ufoOnRef.current = ufoOn;
  }, [ufoOn]);

  useEffect(() => {
    const snap = companionAudio.getSnapshot();
    const initialActive = snap.bgmPlaying || snap.activeMemeId !== null;
    audioPlayingRef.current = initialActive;
    const raf = requestAnimationFrame(() => setAudioReactive(initialActive));
    const unsub = companionAudio.subscribe((next) => {
      const playing = next.bgmPlaying || next.activeMemeId !== null;
      audioPlayingRef.current = playing;
      setAudioReactive(playing);
    });
    return () => {
      cancelAnimationFrame(raf);
      unsub();
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    let cssW = wrapper.clientWidth || 780;
    let cssH = wrapper.clientHeight || 300;

    const updateSize = () => {
      const rect = wrapper.getBoundingClientRect();
      cssW = Math.max(580, Math.round(rect.width));
      cssH = Math.max(280, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(wrapper);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      ro.disconnect();
      return;
    }

    let rafId = 0;

    const renderFrame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const t = now * 0.001;

      // Smooth pointer parallax easing
      const targetTiltX = pointerTiltRef.current.active ? pointerTiltRef.current.x : 0;
      const targetTiltY = pointerTiltRef.current.active ? pointerTiltRef.current.y : 0;
      smoothTiltRef.current.x += (targetTiltX - smoothTiltRef.current.x) * 0.1;
      smoothTiltRef.current.y += (targetTiltY - smoothTiltRef.current.y) * 0.1;
      const tiltX = smoothTiltRef.current.x;
      const tiltY = smoothTiltRef.current.y;

      // 1. Cosmic Multiverse Backdrop (Nebula glow, Orbital Arc, Twinkling Stars)
      const nebGrad = ctx.createRadialGradient(
        cssW * (0.5 + tiltX * 0.08),
        cssH * 0.36,
        16,
        cssW * 0.5,
        cssH * 0.5,
        cssW * 0.65
      );
      if (isDark) {
        nebGrad.addColorStop(0, 'rgba(124, 92, 255, 0.24)');
        nebGrad.addColorStop(0.45, 'rgba(56, 189, 248, 0.09)');
        nebGrad.addColorStop(1, 'rgba(10, 11, 15, 0)');
      } else {
        nebGrad.addColorStop(0, 'rgba(124, 92, 255, 0.15)');
        nebGrad.addColorStop(0.5, 'rgba(255, 59, 139, 0.07)');
        nebGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = nebGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Orbital planetary ring in upper sky
      ctx.save();
      ctx.translate(cssW * (0.78 + tiltX * 0.03), cssH * (0.24 + tiltY * 0.03));
      ctx.rotate(-0.22);
      ctx.beginPath();
      ctx.ellipse(0, 0, 110, 24, 0, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(184, 255, 59, 0.16)' : 'rgba(79, 70, 229, 0.20)';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([5, 6]);
      ctx.stroke();
      ctx.restore();

      // Twinkling Cosmic Stars
      for (const st of SKY_STARS) {
        const sx = st.xFrac * cssW + tiltX * (st.size * 6);
        const sy = st.yFrac * cssH + tiltY * (st.size * 4);
        const alpha = reduceMotion
          ? 0.5
          : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2.2 + st.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = st.color;
        ctx.beginPath();
        ctx.arc(sx, sy, st.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 2. Axonometric City Projection framed cleanly inside canvas bounds at all aspect ratios & tilts
      const padX = 28;
      const padTop = 44;
      const padBottom = 18;

      const ratioUy = Math.max(0.025, 0.055 + tiltY * 0.02);
      const ratioVx = 0.52 + tiltX * 0.1;
      const ratioVy = 0.72 + tiltY * 0.1;

      const wFactor = TOTAL_WEEKS + TOTAL_DAYS * Math.abs(ratioVx) + 0.6;
      const hFactor = TOTAL_WEEKS * ratioUy + TOTAL_DAYS * ratioVy;
      const reserveTowerH = Math.round(cssH * 0.34);
      const availBaseH = Math.max(88, cssH - padBottom - padTop - reserveTowerH);

      const ux = Math.min(
        (cssW - padX * 2) / wFactor,
        availBaseH / Math.max(1, hFactor)
      );
      const uy = ux * ratioUy;
      const vx = -ux * ratioVx;
      const vy = ux * ratioVy;

      const spanW = TOTAL_WEEKS * ux + TOTAL_DAYS * Math.abs(vx);
      const footprintH = TOTAL_WEEKS * uy + TOTAL_DAYS * vy;
      const originX = (cssW - spanW) * 0.5 + TOTAL_DAYS * Math.abs(vx);
      const originY = cssH - padBottom - footprintH;

      const maxTowerH = Math.max(54, Math.min(126, originY - padTop));
      const gapRatio = 0.15;

      const liveLevel = audioPlayingRef.current
        ? Math.max(0.24, companionAudio.getAudioLevel())
        : 0;

      // Target UFO orbit coordinates (either follows hovered tower or cruises along peak clusters)
      const hoverTarget = hoveredCellRef.current;
      const targetUfoW = hoverTarget
        ? hoverTarget.weekIdx
        : reduceMotion
          ? peakDay?.weekIdx ?? 28
          : 26 + Math.sin(t * 0.55) * 21;
      const targetUfoD = hoverTarget
        ? hoverTarget.dayIdx
        : reduceMotion
          ? peakDay?.dayIdx ?? 3
          : 3 + Math.cos(t * 0.85) * 2.4;

      ufoPosRef.current.w += (targetUfoW - ufoPosRef.current.w) * 0.08;
      ufoPosRef.current.d += (targetUfoD - ufoPosRef.current.d) * 0.08;

      // Plinth deck
      const p00x = originX;
      const p00y = originY;
      const p10x = originX + TOTAL_WEEKS * ux;
      const p10y = originY + TOTAL_WEEKS * uy;
      const p11x = p10x + TOTAL_DAYS * vx;
      const p11y = p10y + TOTAL_DAYS * vy;
      const p01x = originX + TOTAL_DAYS * vx;
      const p01y = originY + TOTAL_DAYS * vy;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p00x, p00y + 6);
      ctx.lineTo(p10x, p10y + 6);
      ctx.lineTo(p11x, p11y + 10);
      ctx.lineTo(p01x, p01y + 10);
      ctx.closePath();
      ctx.fillStyle = isDark ? 'rgba(6, 7, 14, 0.85)' : 'rgba(14, 14, 17, 0.12)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(184, 255, 59, 0.25)' : 'rgba(79, 70, 229, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();

      ripplesRef.current = ripplesRef.current.filter((r) => now - r.startedAt < 1500);

      const newHits: HitCube[] = [];
      const rooftopCenters = new Map<string, { x: number; y: number }>();
      const activeHoverKey = hoveredCellRef.current?.key ?? null;

      // Back-to-front painter's order
      for (let d = 0; d < TOTAL_DAYS; d++) {
        for (let w = 0; w < TOTAL_WEEKS; w++) {
          const cell = gridMap.get(`${w}:${d}`);
          if (!cell) continue;

          const normCount = cell.count > 0 ? Math.pow(cell.count / maxCount, 0.68) : 0;
          const levelBase =
            cell.level === 0 ? 4 : 12 + cell.level * 13 + normCount * (maxTowerH - 60);

          let waveOffset = 0;
          if (!reduceMotion && waveOnRef.current) {
            const phase = w * 0.28 + d * 0.55 - t * (audioPlayingRef.current ? 4.8 : 2.3);
            const harmonic = Math.sin(phase) * 0.65 + Math.cos(w * 0.17 + t * 1.6) * 0.35;
            const eqAmp = cell.level === 0 ? 2 : 5 + cell.level * 2.5;
            const audioScale = 1 + liveLevel * (cell.level === 0 ? 0.5 : 2.1);
            waveOffset = (harmonic * 0.5 + 0.5) * eqAmp * audioScale;
          }

          let rippleBoost = 0;
          for (const rp of ripplesRef.current) {
            const age = (now - rp.startedAt) / 1000;
            const dist = Math.hypot((w - rp.weekIdx) * 0.85, d - rp.dayIdx);
            const front = age * 24;
            const delta = Math.abs(dist - front);
            if (delta < 2.8) {
              const strength = (1 - delta / 2.8) * Math.max(0, 1 - age / 1.5);
              rippleBoost += strength * 30;
            }
          }

          // Gentle tractor-beam levitation under UFO!
          const ufoDist = Math.hypot(w - ufoPosRef.current.w, d - ufoPosRef.current.d);
          const ufoPull =
            ufoOnRef.current && ufoDist < 2.1 ? (1 - ufoDist / 2.1) * 14 : 0;

          const isHovered = activeHoverKey === cell.key;
          const isPeak = peakDay?.key === cell.key;
          const inLongestStreak = streakKeySet.has(cell.key);
          const h = Math.max(
            3.5,
            levelBase + waveOffset + rippleBoost + ufoPull + (isHovered ? 12 : 0)
          );

          const w0 = w + gapRatio * 0.5;
          const w1 = w + 1 - gapRatio * 0.5;
          const d0 = d + gapRatio * 0.5;
          const d1 = d + 1 - gapRatio * 0.5;

          const base00x = originX + w0 * ux + d0 * vx;
          const base00y = originY + w0 * uy + d0 * vy;
          const base10x = originX + w1 * ux + d0 * vx;
          const base10y = originY + w1 * uy + d0 * vy;
          const base11x = originX + w1 * ux + d1 * vx;
          const base11y = originY + w1 * uy + d1 * vy;
          const base01x = originX + w0 * ux + d1 * vx;
          const base01y = originY + w0 * uy + d1 * vy;

          const top00x = base00x;
          const top00y = base00y - h;
          const top10x = base10x;
          const top10y = base10y - h;
          const top11x = base11x;
          const top11y = base11y - h;
          const top01x = base01x;
          const top01y = base01y - h;

          const topColor = palette[cell.level];
          const frontColor = shadeHex(topColor, isDark ? 0.72 : 0.82);
          const rightColor = shadeHex(topColor, isDark ? 0.5 : 0.65);

          ctx.beginPath();
          ctx.moveTo(top01x, top01y);
          ctx.lineTo(top11x, top11y);
          ctx.lineTo(base11x, base11y);
          ctx.lineTo(base01x, base01y);
          ctx.closePath();
          ctx.fillStyle = frontColor;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(top10x, top10y);
          ctx.lineTo(top11x, top11y);
          ctx.lineTo(base11x, base11y);
          ctx.lineTo(base10x, base10y);
          ctx.closePath();
          ctx.fillStyle = rightColor;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(top00x, top00y);
          ctx.lineTo(top10x, top10y);
          ctx.lineTo(top11x, top11y);
          ctx.lineTo(top01x, top01y);
          ctx.closePath();
          ctx.fillStyle = isHovered
            ? '#B8FF3B'
            : isPeak
              ? '#FF3B8B'
              : topColor;
          ctx.fill();

          ctx.strokeStyle = isHovered
            ? '#FFFFFF'
            : inLongestStreak && beamsOnRef.current
              ? 'rgba(184, 255, 59, 0.65)'
              : cell.level === 0
                ? isDark
                  ? 'rgba(255,255,255,0.06)'
                  : 'rgba(14,14,17,0.09)'
                : isDark
                  ? 'rgba(255,255,255,0.22)'
                  : 'rgba(14,14,17,0.24)';
          ctx.lineWidth = isHovered ? 1.6 : 0.75;
          ctx.stroke();

          const cx = (top00x + top11x) * 0.5;
          const cy = (top00y + top11y) * 0.5;
          rooftopCenters.set(cell.key, { x: cx, y: cy });

          // Tall Sky Aurora Pillars
          if (beamsOnRef.current && (cell.level >= 3 || isPeak || isHovered)) {
            const beamLen = isPeak ? 82 : isHovered ? 72 : cell.level === 4 ? 54 : 28;
            const grad = ctx.createLinearGradient(cx, cy, cx, cy - beamLen);
            grad.addColorStop(
              0,
              isHovered
                ? 'rgba(184, 255, 59, 0.85)'
                : isPeak
                  ? 'rgba(255, 59, 139, 0.88)'
                  : 'rgba(56, 189, 248, 0.52)'
            );
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx, cy - beamLen);
            ctx.strokeStyle = grad;
            ctx.lineWidth = isPeak || isHovered ? 2.4 : 1.3;
            ctx.stroke();

            if (isPeak) {
              const bob = reduceMotion ? 0 : Math.sin(t * 3.6) * 4;
              ctx.fillStyle = '#FF3B8B';
              ctx.beginPath();
              ctx.arc(cx, cy - beamLen * 0.45 + bob, 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#FFFFFF';
              ctx.lineWidth = 1.2;
              ctx.stroke();
            }
          }

          newHits.push({
            cell,
            minX: Math.min(top01x, top00x),
            maxX: Math.max(top10x, top11x),
            minY: Math.min(top00y, top10y),
            maxY: Math.max(base01y, base11y),
            topQuad: [top00x, top00y, top10x, top10y, top11x, top11y, top01x, top01y],
          });
        }
      }

      // 3. Longest Streak Constellation Laser-Thread across rooftops
      if (beamsOnRef.current && longestStreakDays.length > 1) {
        ctx.save();
        ctx.beginPath();
        let started = false;
        for (const sd of longestStreakDays) {
          const pt = rooftopCenters.get(sd.key);
          if (!pt) continue;
          if (!started) {
            ctx.moveTo(pt.x, pt.y - 3);
            started = true;
          } else {
            ctx.lineTo(pt.x, pt.y - 3);
          }
        }
        ctx.strokeStyle = '#B8FF3B';
        ctx.lineWidth = 1.8;
        ctx.shadowColor = '#B8FF3B';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }

      // 4. Cruising Cyber UFO Overhead + Tractor Scanning Cone
      if (ufoOnRef.current) {
        const uw = ufoPosRef.current.w + 0.5;
        const ud = ufoPosRef.current.d + 0.5;
        const groundX = originX + uw * ux + ud * vx;
        const groundY = originY + uw * uy + ud * vy;
        const hoverBob = reduceMotion ? 0 : Math.sin(t * 4.2) * 5;
        const ufoX = groundX;
        const ufoY = Math.max(30, groundY - maxTowerH - 36 + hoverBob);

        // Glowing Emerald-Cyan Tractor Beam Cone onto rooftops
        const beamGrad = ctx.createLinearGradient(ufoX, ufoY + 6, groundX, groundY - 24);
        beamGrad.addColorStop(0, 'rgba(184, 255, 59, 0.42)');
        beamGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
        beamGrad.addColorStop(1, 'rgba(184, 255, 59, 0)');
        ctx.beginPath();
        ctx.moveTo(ufoX - 8, ufoY + 6);
        ctx.lineTo(ufoX + 8, ufoY + 6);
        ctx.lineTo(groundX + 26, groundY - 16);
        ctx.lineTo(groundX - 26, groundY - 16);
        ctx.closePath();
        ctx.fillStyle = beamGrad;
        ctx.fill();

        // UFO Glass Dome
        ctx.save();
        ctx.translate(ufoX, ufoY);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.ellipse(0, -4, 9, 7, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0E0E11';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // UFO Metallic Saucer Body
        ctx.fillStyle = '#7C5CFF';
        ctx.beginPath();
        ctx.ellipse(0, 1, 18, 6.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDark ? '#FFFFFF' : '#0E0E11';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Pulsing Saucer Lights
        const lightColors = ['#B8FF3B', '#FF3B8B', '#F2BF1D'];
        for (let li = -1; li <= 1; li++) {
          ctx.fillStyle = lightColors[(li + 1 + Math.floor(t * 6)) % 3];
          ctx.beginPath();
          ctx.arc(li * 8, 1.5, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      hitListRef.current = newHits;

      if (
        !reduceMotion &&
        visibleRef.current &&
        !document.hidden &&
        (waveOnRef.current || ufoOnRef.current || ripplesRef.current.length > 0)
      ) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const startOrRedraw = () => {
      cancelAnimationFrame(rafId);
      if (visibleRef.current && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    wakeRenderRef.current = startOrRedraw;

    const ioVisibility = new IntersectionObserver(
      (entries) => {
        const isVis = entries[0]?.isIntersecting ?? true;
        visibleRef.current = isVis;
        if (isVis && !document.hidden) {
          startOrRedraw();
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.04 }
    );
    ioVisibility.observe(wrapper);

    const handleVisibility = () => {
      if (!document.hidden && visibleRef.current) {
        startOrRedraw();
      } else {
        cancelAnimationFrame(rafId);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    startOrRedraw();

    return () => {
      wakeRenderRef.current = null;
      cancelAnimationFrame(rafId);
      ioVisibility.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [
    days,
    gridMap,
    longestStreakDays,
    streakKeySet,
    maxCount,
    palette,
    isDark,
    peakDay,
    reduceMotion,
    waveOn,
    beamsOn,
    ufoOn,
  ]);

  const pickCellAtPointer = (clientX: number, clientY: number): GitHubContributionDay | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    const hits = hitListRef.current;
    for (let i = hits.length - 1; i >= 0; i--) {
      const item = hits[i];
      if (px >= item.minX - 2 && px <= item.maxX + 2 && py >= item.minY - 2 && py <= item.maxY + 2) {
        if (
          pointInQuad(px, py, item.topQuad) ||
          (py >= item.topQuad[1] && py <= item.maxY)
        ) {
          return item.cell;
        }
      }
    }
    return null;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      pointerTiltRef.current = { x: nx, y: ny, active: true };
      wakeRenderRef.current?.();
    }

    const hit = pickCellAtPointer(e.clientX, e.clientY);
    if (hit?.key !== hoveredCell?.key) {
      onHoverCell(hit);
    }
    if (hit && canvas) {
      const rect = canvas.getBoundingClientRect();
      setTooltipPos({
        x: Math.min(Math.max(82, e.clientX - rect.left), rect.width - 82),
        y: Math.max(28, e.clientY - rect.top - 16),
      });
    } else {
      setTooltipPos(null);
    }
  };

  const handlePointerLeave = () => {
    pointerTiltRef.current.active = false;
    onHoverCell(null);
    setTooltipPos(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hit = pickCellAtPointer(e.clientX, e.clientY);
    const targetWeek = hit?.weekIdx ?? Math.floor(TOTAL_WEEKS / 2);
    const targetDay = hit?.dayIdx ?? Math.floor(TOTAL_DAYS / 2);
    ripplesRef.current.push({
      weekIdx: targetWeek,
      dayIdx: targetDay,
      startedAt: performance.now(),
    });
    ufoPosRef.current = { w: targetWeek, d: targetDay };
    wakeRenderRef.current?.();
    companionAudio.playSfx('boop', true);
    if (hit) {
      onHoverCell(hit);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWaveOn((v) => !v)}
            className={`px-2.5 py-1 border rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              waveOn
                ? 'bg-[var(--accent)] text-white border-[var(--border-ink)] font-bold'
                : 'bg-[var(--surface-2)] text-[var(--ink-muted)] border-[var(--border-subtle)] hover:text-[var(--ink)]'
            }`}
          >
            <Waves size={11} />
            <span>WAVE {waveOn ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setBeamsOn((v) => !v)}
            className={`px-2.5 py-1 border rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              beamsOn
                ? 'bg-[var(--surface-3)] text-[var(--ink)] border-[var(--border-ink)] font-bold'
                : 'bg-[var(--surface-2)] text-[var(--ink-muted)] border-[var(--border-subtle)] hover:text-[var(--ink)]'
            }`}
          >
            <Sparkles size={11} />
            <span>STREAK + BEAMS</span>
          </button>

          <button
            type="button"
            onClick={() => setUfoOn((v) => !v)}
            className={`px-2.5 py-1 border rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
              ufoOn
                ? 'bg-[#B8FF3B] text-[#0E0E11] border-[var(--border-ink)] font-black'
                : 'bg-[var(--surface-2)] text-[var(--ink-muted)] border-[var(--border-subtle)] hover:text-[var(--ink)]'
            }`}
          >
            <Orbit size={11} />
            <span>UFO</span>
          </button>

          {audioReactive && waveOn && (
            <span className="px-2 py-1 rounded-full border border-[var(--soc-ink)]/50 bg-[var(--soc-soft)] text-[var(--soc-ink)] inline-flex items-center gap-1 font-bold">
              <AudioLines size={11} className="animate-pulse" />
              <span>AUDIO SYNC</span>
            </span>
          )}
        </div>

        <span className="text-[var(--ink-muted)] hidden sm:inline">
          Move to tilt · Click to zap wave
        </span>
      </div>

      <div className="relative overflow-x-auto pb-1 scrollbar-thin rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/50">
        <div
          ref={wrapperRef}
          className="relative w-full min-w-[600px] lg:min-w-0 h-[280px] sm:h-[340px]"
        >
          <canvas
            ref={canvasRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            onClick={handleClick}
            className="block w-full h-full cursor-crosshair"
            aria-label="Cosmic 3D GitHub cityscape with UFO scanner and streak constellation"
          />

          {hoveredCell && tooltipPos && (
            <div
              style={{ left: tooltipPos.x, top: tooltipPos.y }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-full z-20 px-2.5 py-1 rounded-lg border border-[var(--border-ink)] bg-[var(--surface)]/95 text-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)] font-mono text-[10px] whitespace-nowrap"
            >
              <span className="font-bold">{hoveredCell.count}</span> commits ·{' '}
              <span className="text-[var(--accent)] font-bold">{hoveredCell.date}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
