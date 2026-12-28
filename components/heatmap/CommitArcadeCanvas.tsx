'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Bot, Play, RotateCcw, Volume2, VolumeX, Zap } from 'lucide-react';
import type { GitHubContributionDay } from '@/lib/github';
import { companionAudio } from '@/lib/companionAudio';
import { triggerAura } from '@/lib/aura';
import type { PaletteTuple } from '@/components/heatmap/heatmapTypes';

interface CommitArcadeCanvasProps {
  days: GitHubContributionDay[];
  palette: PaletteTuple;
  isDark: boolean;
  reduceMotion: boolean;
  onHoverCell: (cell: GitHubContributionDay | null) => void;
}

interface ArcadeBrick {
  cell: GitHubContributionDay;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hitFlash: number;
}

interface LaserBolt {
  x: number;
  y: number;
  vy: number;
  color: string;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

interface ArcadeHudState {
  status: 'ready' | 'playing' | 'cleared';
  score: number;
  cleared: number;
  totalBricks: number;
  combo: number;
  lastHit: GitHubContributionDay | null;
}

const TOTAL_WEEKS = 53;
const TOTAL_DAYS = 7;

export default function CommitArcadeCanvas({
  days,
  palette,
  isDark,
  reduceMotion,
  onHoverCell,
}: CommitArcadeCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [autoBot, setAutoBot] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [hud, setHud] = useState<ArcadeHudState>({
    status: 'ready',
    score: 0,
    cleared: 0,
    totalBricks: days.filter((d) => d.count > 0).length,
    combo: 0,
    lastHit: null,
  });

  const paletteRef = useRef(palette);
  const isDarkRef = useRef(isDark);
  const autoBotRef = useRef(autoBot);
  const sfxRef = useRef(sfxEnabled);
  const statusRef = useRef<'ready' | 'playing' | 'cleared'>('ready');
  const visibleRef = useRef(true);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    autoBotRef.current = autoBot;
  }, [autoBot]);

  useEffect(() => {
    sfxRef.current = sfxEnabled;
  }, [sfxEnabled]);

  const simRef = useRef({
    w: 780,
    h: 280,
    paddleX: 390,
    paddleW: 88,
    paddleH: 11,
    targetPaddleX: null as number | null,
    ballX: 390,
    ballY: 230,
    ballVx: 235,
    ballVy: -275,
    ballR: 6,
    docked: true,
    bricks: [] as ArcadeBrick[],
    lasers: [] as LaserBolt[],
    sparks: [] as SparkParticle[],
    score: 0,
    cleared: 0,
    totalBricks: 0,
    combo: 0,
    halfAwarded: false,
    idleTimeNoHit: 0,
    laserCooldown: 0,
    botAimOffset: 0.28,
    keys: { left: false, right: false },
  });

  const pickTargetBrick = (fromX: number, bricks: ArcadeBrick[]): ArcadeBrick | null => {
    let best: ArcadeBrick | null = null;
    let bestDist = Infinity;
    for (const b of bricks) {
      if (b.hp <= 0) continue;
      const cx = b.x + b.w * 0.5;
      const dx = Math.abs(cx - fromX);
      if (dx < bestDist) {
        bestDist = dx;
        best = b;
      }
    }
    return best;
  };

  const fireWingLasers = useCallback(() => {
    const sim = simRef.current;
    if (statusRef.current !== 'playing' || sim.laserCooldown > 0) return;
    const paddleY = sim.h - 24;
    const offset = Math.max(12, sim.paddleW * 0.34);
    sim.lasers.push(
      { x: sim.paddleX - offset, y: paddleY - 4, vy: -520, color: '#B8FF3B' },
      { x: sim.paddleX + offset, y: paddleY - 4, vy: -520, color: '#FF3B8B' }
    );
    sim.laserCooldown = 0.28;
    if (sfxRef.current) {
      companionAudio.playSfx('zap', true);
    }
  }, []);

  const layoutBricks = useCallback(
    (canvasW: number, canvasH: number, resetState: boolean) => {
      const sim = simRef.current;
      sim.w = canvasW;
      sim.h = canvasH;
      sim.paddleW = Math.max(66, Math.min(108, canvasW * 0.12));

      const padX = 16;
      const topY = 18;
      const matrixH = Math.round(canvasH * 0.56);
      const cellW = (canvasW - padX * 2) / TOTAL_WEEKS;
      const cellH = matrixH / TOTAL_DAYS;
      const gapX = Math.max(1.2, cellW * 0.16);
      const gapY = Math.max(1.5, cellH * 0.18);

      if (resetState) {
        const built: ArcadeBrick[] = [];
        for (const d of days) {
          if (d.count <= 0) continue;
          const hp = d.level >= 4 ? 2 : 1;
          built.push({
            cell: d,
            hp,
            maxHp: hp,
            x: padX + d.weekIdx * cellW + gapX * 0.5,
            y: topY + d.dayIdx * cellH + gapY * 0.5,
            w: Math.max(3, cellW - gapX),
            h: Math.max(4, cellH - gapY),
            hitFlash: 0,
          });
        }
        sim.bricks = built;
        sim.lasers = [];
        sim.sparks = [];
        sim.score = 0;
        sim.cleared = 0;
        sim.totalBricks = built.length;
        sim.combo = 0;
        sim.halfAwarded = false;
        sim.idleTimeNoHit = 0;
        sim.laserCooldown = 0;
        sim.paddleX = canvasW * 0.5;
        sim.targetPaddleX = null;
        sim.docked = true;
        sim.ballX = sim.paddleX;
        sim.ballY = canvasH - 34;
        sim.ballVx = (Math.random() > 0.5 ? 1 : -1) * 235;
        sim.ballVy = -275;
        statusRef.current = 'ready';
        setHud({
          status: 'ready',
          score: 0,
          cleared: 0,
          totalBricks: built.length,
          combo: 0,
          lastHit: null,
        });
      } else {
        sim.bricks = sim.bricks.map((b) => ({
          ...b,
          x: padX + b.cell.weekIdx * cellW + gapX * 0.5,
          y: topY + b.cell.dayIdx * cellH + gapY * 0.5,
          w: Math.max(3, cellW - gapX),
          h: Math.max(4, cellH - gapY),
        }));
        sim.paddleX = Math.min(
          Math.max(sim.paddleW * 0.5 + 8, sim.paddleX),
          canvasW - sim.paddleW * 0.5 - 8
        );
      }
    },
    [days]
  );

  const launchOrFire = useCallback(() => {
    const sim = simRef.current;
    if (statusRef.current === 'cleared') {
      layoutBricks(sim.w, sim.h, true);
    }
    statusRef.current = 'playing';
    if (sim.docked) {
      sim.docked = false;
      const spread = (Math.random() > 0.5 ? 1 : -1) * (170 + Math.random() * 90);
      sim.ballVx = spread;
      sim.ballVy = -285;
      sim.idleTimeNoHit = 0;
      if (sfxRef.current) {
        companionAudio.playSfx('zap', true);
      }
      setHud((prev) => ({ ...prev, status: 'playing' }));
    } else {
      fireWingLasers();
    }
  }, [fireWingLasers, layoutBricks]);

  const handleReset = useCallback(() => {
    const sim = simRef.current;
    layoutBricks(sim.w, sim.h, true);
    onHoverCell(null);
  }, [layoutBricks, onHoverCell]);

  const toggleBot = useCallback(() => {
    setAutoBot((prev) => {
      const next = !prev;
      autoBotRef.current = next;
      if (next && statusRef.current === 'ready') {
        launchOrFire();
      }
      return next;
    });
  }, [launchOrFire]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const w = Math.max(300, Math.round(rect.width || 780));
    const h = Math.max(240, Math.round(rect.height || 280));
    const raf = requestAnimationFrame(() => layoutBricks(w, h, true));
    return () => cancelAnimationFrame(raf);
  }, [days, layoutBricks]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const updateCanvasSize = () => {
      const rect = wrapper.getBoundingClientRect();
      const w = Math.max(300, Math.round(rect.width));
      const h = Math.max(240, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      layoutBricks(w, h, simRef.current.totalBricks === 0);
    };

    updateCanvasSize();

    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(wrapper);

    const io = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.04 }
    );
    io.observe(wrapper);

    const onKeyDown = (e: KeyboardEvent) => {
      if (statusRef.current !== 'playing') return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = true;
        simRef.current.targetPaddleX = null;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = true;
        simRef.current.targetPaddleX = null;
      } else if (e.key === ' ') {
        e.preventDefault();
        fireWingLasers();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        simRef.current.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        simRef.current.keys.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      return;
    }

    let rafId = 0;
    let prevTime = performance.now();

    const registerBrickDamage = (brick: ArcadeBrick, nowComboBoost: boolean) => {
      const sim = simRef.current;
      const colors = paletteRef.current;
      brick.hp -= 1;
      brick.hitFlash = 1;
      sim.idleTimeNoHit = 0;
      if (nowComboBoost) sim.combo += 1;

      const color = colors[brick.cell.level] ?? '#7c5cff';
      const sparkCount = reduceMotion ? 0 : brick.hp <= 0 ? 7 : 3;
      for (let s = 0; s < sparkCount; s++) {
        const ang = (Math.PI * 2 * s) / sparkCount + Math.random() * 0.4;
        const spd = 65 + Math.random() * 110;
        sim.sparks.push({
          x: brick.x + brick.w * 0.5,
          y: brick.y + brick.h * 0.5,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          color,
        });
      }

      if (brick.hp <= 0) {
        sim.cleared += 1;
        sim.score += brick.cell.count * 12 + sim.combo * 5;
        if (sfxRef.current) {
          companionAudio.playSfx(brick.cell.level >= 4 ? 'overclock' : 'boop', true);
        }
      } else {
        sim.score += 10;
        if (sfxRef.current) {
          companionAudio.playSfx('parry', true);
        }
      }

      onHoverCell(brick.cell);

      if (
        !sim.halfAwarded &&
        sim.totalBricks > 0 &&
        sim.cleared >= Math.ceil(sim.totalBricks * 0.5)
      ) {
        sim.halfAwarded = true;
        triggerAura(20, '50% GitHub Commit Matrix cleared!', '⚡');
      }

      if (sim.cleared >= sim.totalBricks && sim.totalBricks > 0) {
        statusRef.current = 'cleared';
        triggerAura(55, 'Cleared full GitHub Commit Matrix!', '👾');
      }

      setHud({
        status: statusRef.current,
        score: sim.score,
        cleared: sim.cleared,
        totalBricks: sim.totalBricks,
        combo: sim.combo,
        lastHit: brick.cell,
      });
    };

    const stepAndDraw = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - prevTime) / 1000));
      prevTime = now;

      const sim = simRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const halfPaddle = sim.paddleW * 0.5;
      const paddleY = sim.h - 24;
      const colors = paletteRef.current;
      const dark = isDarkRef.current;

      if (visibleRef.current && !document.hidden) {
        sim.laserCooldown = Math.max(0, sim.laserCooldown - dt);

        const minPX = halfPaddle + 8;
        const maxPX = sim.w - halfPaddle - 8;

        if (autoBotRef.current && statusRef.current === 'playing') {
          if (sim.docked) {
            sim.docked = false;
            sim.ballVx = (Math.random() > 0.5 ? 1 : -1) * 235;
            sim.ballVy = -300;
            sim.idleTimeNoHit = 0;
          }
          // Smart aim: offset paddle slightly away from dead center toward nearest live brick!
          const targetBrick = pickTargetBrick(sim.ballX, sim.bricks);
          let aimOffset = sim.botAimOffset;
          if (targetBrick) {
            const bx = targetBrick.x + targetBrick.w * 0.5;
            const dir = Math.sign(bx - sim.ballX) || (sim.ballX < sim.w * 0.5 ? 1 : -1);
            // Hit opposite edge of paddle to aim bounce horizontally toward targetBrick
            aimOffset = -dir * Math.min(0.58, Math.max(0.22, Math.abs(bx - sim.ballX) / (sim.w * 0.5)));
          }
          const desiredPaddleX = sim.ballX + aimOffset * halfPaddle;
          const botSpeed = 540;
          const diff = desiredPaddleX - sim.paddleX;
          sim.paddleX += Math.sign(diff) * Math.min(Math.abs(diff), botSpeed * dt);

          // Tactical auto-laser when ball is taking long on scattered remaining bricks
          if (sim.idleTimeNoHit > 1.35 && sim.laserCooldown <= 0 && targetBrick) {
            fireWingLasers();
          }
        } else {
          if (sim.keys.left) sim.paddleX -= 440 * dt;
          if (sim.keys.right) sim.paddleX += 440 * dt;
          if (sim.targetPaddleX !== null) {
            const diff = sim.targetPaddleX - sim.paddleX;
            sim.paddleX += diff * Math.min(1, dt * 18);
          }
        }
        sim.paddleX = Math.min(Math.max(minPX, sim.paddleX), maxPX);

        if (statusRef.current === 'playing') {
          sim.idleTimeNoHit += dt;

          // Update wing laser bolts
          for (let li = sim.lasers.length - 1; li >= 0; li--) {
            const bolt = sim.lasers[li];
            bolt.y += bolt.vy * dt;
            if (bolt.y < -12) {
              sim.lasers.splice(li, 1);
              continue;
            }
            let laserHit = false;
            for (const b of sim.bricks) {
              if (b.hp <= 0) continue;
              if (
                bolt.x >= b.x - 2 &&
                bolt.x <= b.x + b.w + 2 &&
                bolt.y <= b.y + b.h &&
                bolt.y >= b.y - 4
              ) {
                registerBrickDamage(b, false);
                laserHit = true;
                break;
              }
            }
            if (laserHit) {
              sim.lasers.splice(li, 1);
            }
          }

          if (sim.docked) {
            sim.ballX = sim.paddleX;
            sim.ballY = paddleY - sim.ballR - 2;
          } else {
            sim.ballX += sim.ballVx * dt;
            sim.ballY += sim.ballVy * dt;

            // Left / Right walls
            if (sim.ballX - sim.ballR < 8) {
              sim.ballX = 8 + sim.ballR;
              sim.ballVx = Math.abs(sim.ballVx);
            } else if (sim.ballX + sim.ballR > sim.w - 8) {
              sim.ballX = sim.w - 8 - sim.ballR;
              sim.ballVx = -Math.abs(sim.ballVx);
            }

            // Ceiling
            if (sim.ballY - sim.ballR < 6) {
              sim.ballY = 6 + sim.ballR;
              sim.ballVy = Math.abs(sim.ballVy);
              // Anti-vertical loop safeguard
              if (Math.abs(sim.ballVx) < 75) {
                const target = pickTargetBrick(sim.ballX, sim.bricks);
                const dir = target ? Math.sign(target.x - sim.ballX) || 1 : 1;
                sim.ballVx = dir * 135;
              }
            }

            // Paddle collision with anti-straight-up safeguard
            if (
              sim.ballVy > 0 &&
              sim.ballY + sim.ballR >= paddleY &&
              sim.ballY - sim.ballR <= paddleY + sim.paddleH &&
              sim.ballX >= sim.paddleX - halfPaddle - 6 &&
              sim.ballX <= sim.paddleX + halfPaddle + 6
            ) {
              let normOffset = Math.max(
                -1,
                Math.min(1, (sim.ballX - sim.paddleX) / halfPaddle)
              );
              // Never bounce purely vertically at normOffset ≈ 0
              if (Math.abs(normOffset) < 0.22) {
                const target = pickTargetBrick(sim.ballX, sim.bricks);
                const biasDir = target
                  ? Math.sign(target.x + target.w * 0.5 - sim.ballX) || 1
                  : sim.ballX < sim.w * 0.5
                    ? 1
                    : -1;
                normOffset = biasDir * 0.28;
                sim.botAimOffset = -biasDir * (0.28 + Math.random() * 0.24);
              }
              const speed = Math.min(460, Math.max(330, Math.hypot(sim.ballVx, sim.ballVy) * 1.015));
              const angle = normOffset * (Math.PI * 0.37);
              sim.ballVx = Math.sin(angle) * speed;
              sim.ballVy = -Math.cos(angle) * speed;
              sim.ballY = paddleY - sim.ballR - 1;
              if (sfxRef.current) {
                companionAudio.playSfx('boop', true);
              }
            }

            // Brick collision check
            let hitBrick: ArcadeBrick | null = null;
            for (const b of sim.bricks) {
              if (b.hp <= 0) continue;
              const closestX = Math.max(b.x, Math.min(sim.ballX, b.x + b.w));
              const closestY = Math.max(b.y, Math.min(sim.ballY, b.y + b.h));
              const dx = sim.ballX - closestX;
              const dy = sim.ballY - closestY;
              if (dx * dx + dy * dy <= sim.ballR * sim.ballR) {
                hitBrick = b;
                if (Math.abs(dx) > Math.abs(dy)) {
                  sim.ballVx = -sim.ballVx;
                } else {
                  sim.ballVy = -sim.ballVy;
                }
                break;
              }
            }

            if (hitBrick) {
              registerBrickDamage(hitBrick, true);
            }

            // Force homing course-correction if trapped bouncing in empty gap > 4s
            if (sim.idleTimeNoHit > 4.0) {
              const target = pickTargetBrick(sim.ballX, sim.bricks);
              if (target) {
                const tx = target.x + target.w * 0.5 - sim.ballX;
                const ty = target.y + target.h * 0.5 - sim.ballY;
                const mag = Math.hypot(tx, ty) || 1;
                const spd = 380;
                sim.ballVx = (tx / mag) * spd;
                sim.ballVy = (ty / mag) * spd;
              }
              sim.idleTimeNoHit = 2.0;
            }

            if (sim.ballY - sim.ballR > sim.h + 12) {
              sim.docked = true;
              sim.combo = 0;
              sim.ballX = sim.paddleX;
              sim.ballY = paddleY - sim.ballR - 2;
              setHud((prev) => ({ ...prev, combo: 0 }));
            }
          }
        }

        for (let i = sim.sparks.length - 1; i >= 0; i--) {
          const sp = sim.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt * 2.6;
          if (sp.life <= 0) sim.sparks.splice(i, 1);
        }
        for (const b of sim.bricks) {
          if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt * 5);
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, sim.w, sim.h);

        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.04)' : 'rgba(14,14,17,0.05)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < sim.w; gx += 32) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, sim.h);
          ctx.stroke();
        }

        for (const b of sim.bricks) {
          if (b.hp <= 0) continue;
          const color = b.hitFlash > 0.2 ? '#FFFFFF' : colors[b.cell.level];
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(b.x, b.y, b.w, b.h, 2.5);
          ctx.fill();

          if (b.hp > 1) {
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }

        // Draw wing laser bolts
        for (const bolt of sim.lasers) {
          ctx.fillStyle = bolt.color;
          ctx.fillRect(bolt.x - 1.5, bolt.y, 3, 12);
        }

        for (const sp of sim.sparks) {
          ctx.globalAlpha = Math.max(0, sp.life);
          ctx.fillStyle = sp.color;
          ctx.fillRect(sp.x - 1.5, sp.y - 1.5, 3, 3);
        }
        ctx.globalAlpha = 1;

        const px = sim.paddleX - halfPaddle;
        const grad = ctx.createLinearGradient(px, paddleY, px + sim.paddleW, paddleY);
        grad.addColorStop(0, '#7C5CFF');
        grad.addColorStop(0.5, '#38BDF8');
        grad.addColorStop(1, '#FF3B8B');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(px, paddleY, sim.paddleW, sim.paddleH, 6);
        ctx.fill();
        ctx.strokeStyle = dark ? '#FFFFFF' : '#0E0E11';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Wing cannons accent tips on paddle
        ctx.fillStyle = '#B8FF3B';
        ctx.fillRect(px + 6, paddleY - 3, 4, 3);
        ctx.fillStyle = '#FF3B8B';
        ctx.fillRect(px + sim.paddleW - 10, paddleY - 3, 4, 3);

        ctx.save();
        ctx.shadowColor = '#B8FF3B';
        ctx.shadowBlur = 10;
        ctx.fillStyle = '#B8FF3B';
        ctx.beginPath();
        ctx.arc(sim.ballX, sim.ballY, sim.ballR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0E0E11';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(stepAndDraw);
    };

    rafId = requestAnimationFrame(stepAndDraw);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [fireWingLasers, layoutBricks, onHoverCell, reduceMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (autoBot) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    simRef.current.targetPaddleX = e.clientX - rect.left;
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={launchOrFire}
            className="px-2.5 py-1 rounded-full border border-[var(--border-ink)] bg-[#B8FF3B] text-[#0E0E11] font-black inline-flex items-center gap-1 cursor-pointer hover:brightness-95 active:scale-95 transition-transform"
          >
            <Play size={10} className="fill-current" />
            <span>{hud.status === 'cleared' ? 'PLAY AGAIN' : hud.status === 'ready' ? 'LAUNCH' : 'FIRE'}</span>
          </button>

          <button
            type="button"
            onClick={toggleBot}
            className={`px-2.5 py-1 rounded-full border inline-flex items-center gap-1 cursor-pointer transition-colors ${
              autoBot
                ? 'bg-[var(--accent)] text-white border-[var(--border-ink)] font-bold'
                : 'bg-[var(--surface-2)] text-[var(--ink-muted)] border-[var(--border-subtle)] hover:text-[var(--ink)]'
            }`}
            title="Toggle Smart Aiming Bot"
          >
            <Bot size={11} />
            <span>BOT {autoBot ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer"
            title="Rebuild commit bricks"
          >
            <RotateCcw size={10} />
            <span>RESET</span>
          </button>

          <button
            type="button"
            onClick={() => setSfxEnabled((s) => !s)}
            className="p-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-2)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
            title={sfxEnabled ? 'Mute arcade SFX' : 'Enable arcade SFX'}
            aria-label={sfxEnabled ? 'Mute arcade SFX' : 'Enable arcade SFX'}
          >
            {sfxEnabled ? <Volume2 size={11} /> : <VolumeX size={11} />}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[var(--ink)] font-bold">
          <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-subtle)] tabular-nums">
            {hud.score.toLocaleString()} PTS
          </span>
          <span className="px-2 py-0.5 rounded bg-[var(--surface-2)] border border-[var(--border-subtle)] tabular-nums text-[var(--ink-muted)]">
            {hud.cleared}/{hud.totalBricks} BRICKS
          </span>
          {hud.combo > 1 && (
            <span className="px-2 py-0.5 rounded bg-[#FF3B8B] text-white inline-flex items-center gap-0.5 font-black tabular-nums">
              <Zap size={10} /> x{hud.combo}
            </span>
          )}
        </div>
      </div>

      <div
        ref={wrapperRef}
        className="relative w-full h-[250px] sm:h-[290px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)]/60 overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onClick={launchOrFire}
          className="block w-full h-full cursor-crosshair touch-none"
          aria-label="Commit Breaker Mini-Arcade built from GitHub contribution cells"
        />

        {hud.status === 'ready' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center">
            <span className="px-3 py-1 rounded-full bg-[var(--surface)]/90 border border-[var(--border-ink)] font-mono text-[10px] font-bold text-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]">
              Click to LAUNCH / FIRE lasers · Drag / ← → to steer
            </span>
          </div>
        )}

        {hud.status === 'cleared' && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-[var(--surface)]/65 backdrop-blur-xs">
            <span className="px-4 py-1.5 rounded-full bg-[#B8FF3B] text-[#0E0E11] border-2 border-[#0E0E11] font-mono text-xs font-black shadow-[3px_3px_0_#0E0E11]">
              ALL {hud.totalBricks} COMMIT DAYS CLEARED · {hud.score} PTS!
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
