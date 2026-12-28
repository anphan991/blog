'use client';

import React, { useEffect, useRef } from 'react';

interface DriftNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  colorIdx: number;
}

interface GlyphParticle {
  x: number;
  y: number;
  vy: number;
  vx: number;
  alpha: number;
  glyph: string;
  size: number;
  colorIdx: number;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const DARK_PALETTE = [
  '124, 92, 255',  // Electric Violet (#7C5CFF)
  '64, 140, 255',  // Cobalt Blue (#408CFF)
  '74, 222, 128',  // Phosphor Mint (#4ADE80)
  '255, 59, 139',  // Signal Magenta (#FF3B8B)
  '169, 142, 255', // Lavender (#A98EFF)
];

const LIGHT_PALETTE = [
  '79, 70, 229',   // Electric Blurple (#4F46E5)
  '37, 99, 235',   // Royal Blue (#2563EB)
  '255, 59, 139',  // Signal Magenta (#FF3B8B)
  '22, 163, 74',   // Studio Green (#16A34A)
  '124, 58, 237',  // Vivid Violet (#7C3AED)
];

const CHAOS_GLYPHS = ['0x4A', '✦', '//', '01', '>_', 'Σ', '#', '⚡', '::'];

export default function GraphPaperCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 1.8);
    let isLight =
      !document.documentElement.classList.contains('dark') ||
      document.documentElement.classList.contains('light-theme');

    const pointer = { x: width * 0.52, y: height * 0.36, active: false };
    let scrollY = window.scrollY;
    let animId = 0;
    let time = 0;

    let nodes: DriftNode[] = [];
    let glyphs: GlyphParticle[] = [];
    const trail: TrailPoint[] = [];
    const shockwaves: Shockwave[] = [];

    const seedScene = () => {
      const nodeCount = width < 768 ? 28 : 58;
      const glyphCount = width < 768 ? 12 : 24;

      nodes = Array.from({ length: nodeCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.4 + (i % 3) * 0.85,
        phase: Math.random() * Math.PI * 2,
        colorIdx: i % DARK_PALETTE.length,
      }));

      glyphs = Array.from({ length: glyphCount }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.18 - Math.random() * 0.28,
        alpha: 0.12 + (i % 4) * 0.05,
        glyph: CHAOS_GLYPHS[i % CHAOS_GLYPHS.length],
        size: 10 + (i % 3) * 2,
        colorIdx: i % DARK_PALETTE.length,
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 1.8);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (nodes.length === 0) seedScene();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isCoarse || prefersReduced) return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      trail.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (trail.length > 26) trail.shift();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReduced) return;
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;
      const color = palette[Math.floor(Math.random() * palette.length)];
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: width < 768 ? 150 : 240,
        alpha: 0.65,
        color,
      });

      // Spawn a small burst of cyber glyphs on click
      const burstCount = width < 768 ? 3 : 6;
      for (let i = 0; i < burstCount; i++) {
        const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.4;
        glyphs.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * (0.9 + Math.random() * 1.1),
          vy: Math.sin(angle) * (0.9 + Math.random() * 1.1) - 0.3,
          alpha: 0.55,
          glyph: CHAOS_GLYPHS[Math.floor(Math.random() * CHAOS_GLYPHS.length)],
          size: 11,
          colorIdx: Math.floor(Math.random() * palette.length),
        });
      }
      if (glyphs.length > 42) {
        glyphs = glyphs.slice(-42);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const syncTheme = () => {
      isLight =
        !document.documentElement.classList.contains('dark') ||
        document.documentElement.classList.contains('light-theme');
    };

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    const drawFrame = () => {
      time += 0.014;
      const palette = isLight ? LIGHT_PALETTE : DARK_PALETTE;

      // 1. Base Backdrop
      ctx.fillStyle = isLight ? '#f6f7fb' : '#08090f';
      ctx.fillRect(0, 0, width, height);

      // 2. Ambient Drifting Volumetric Glows + Cursor Energy Nebula (no rigid grid squares!)
      const orbX = width * 0.72 + Math.sin(time * 0.6) * 45;
      const orbY = height * 0.25 + Math.cos(time * 0.45) * 35;

      const ambientGlow = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, width * 0.65);
      if (isLight) {
        ambientGlow.addColorStop(0, 'rgba(79, 70, 229, 0.11)');
        ambientGlow.addColorStop(0.5, 'rgba(255, 59, 139, 0.05)');
        ambientGlow.addColorStop(1, 'rgba(246, 247, 251, 0)');
      } else {
        ambientGlow.addColorStop(0, 'rgba(124, 92, 255, 0.18)');
        ambientGlow.addColorStop(0.45, 'rgba(64, 140, 255, 0.08)');
        ambientGlow.addColorStop(1, 'rgba(8, 9, 15, 0)');
      }
      ctx.fillStyle = ambientGlow;
      ctx.fillRect(0, 0, width, height);

      // Secondary corner plasma aura
      const secGlow = ctx.createRadialGradient(
        width * 0.16,
        height * 0.78,
        0,
        width * 0.16,
        height * 0.78,
        width * 0.55
      );
      secGlow.addColorStop(
        0,
        isLight ? 'rgba(37, 99, 235, 0.07)' : 'rgba(255, 59, 139, 0.08)'
      );
      secGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = secGlow;
      ctx.fillRect(0, 0, width, height);

      // Pointer Spotlight Cone
      if (pointer.active && !isCoarse && !prefersReduced) {
        const spot = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 260);
        spot.addColorStop(
          0,
          isLight ? 'rgba(79, 70, 229, 0.10)' : 'rgba(124, 92, 255, 0.18)'
        );
        spot.addColorStop(0.55, isLight ? 'rgba(37, 99, 235, 0.04)' : 'rgba(64, 140, 255, 0.06)');
        spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, width, height);
      }

      // 3. Drifting Flowing Vector Wave Ribbons (subtle organic energy arcs)
      ctx.lineWidth = 1;
      for (let w = 0; w < 3; w++) {
        ctx.beginPath();
        const baseY = height * (0.28 + w * 0.24) - ((scrollY * 0.06) % 120);
        ctx.strokeStyle = isLight
          ? `rgba(79, 70, 229, ${0.06 + w * 0.02})`
          : `rgba(124, 92, 255, ${0.08 + w * 0.025})`;
        for (let x = 0; x <= width; x += 36) {
          const yOffset =
            Math.sin(x * 0.0045 + time * (0.8 + w * 0.25) + w * 2) * (28 + w * 10);
          if (x === 0) ctx.moveTo(x, baseY + yOffset);
          else ctx.lineTo(x, baseY + yOffset);
        }
        ctx.stroke();
      }

      // 4. Constellation Particle Mesh + Pointer Magnetic Swirl
      const linkDist = width < 768 ? 115 : 150;
      const mouseDist = 175;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced) {
          // Harmonic curl drift
          n.x += n.vx + Math.sin(time + n.phase) * 0.16;
          n.y += n.vy + Math.cos(time * 0.85 + n.phase) * 0.16;

          // Subtle swirl/deflect around active pointer
          if (pointer.active && !isCoarse) {
            const dx = n.x - pointer.x;
            const dy = n.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < mouseDist && dist > 1) {
              const force = ((mouseDist - dist) / mouseDist) * 0.65;
              // tangential swirl + gentle outward float
              n.x += (dx / dist) * force * 0.7 - (dy / dist) * force * 0.6;
              n.y += (dy / dist) * force * 0.7 + (dx / dist) * force * 0.6;
            }
          }

          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Constellation Links
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * (isLight ? 0.22 : 0.34);
            ctx.strokeStyle = `rgba(${palette[a.colorIdx]}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Constellation Nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const rgb = palette[n.colorIdx];
        ctx.fillStyle = `rgba(${rgb}, ${isLight ? 0.65 : 0.85})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Drifting Chaos Glyphs
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = glyphs.length - 1; i >= 0; i--) {
        const g = glyphs[i];
        if (!prefersReduced) {
          g.x += g.vx;
          g.y += g.vy;
          if (g.alpha > 0.32) {
            g.alpha -= 0.008;
          }
          if (g.y < -24 || g.x < -30 || g.x > width + 30) {
            g.y = height + 20;
            g.x = Math.random() * width;
            g.alpha = 0.14 + (i % 4) * 0.04;
            g.vx = (Math.random() - 0.5) * 0.18;
            g.vy = -0.18 - Math.random() * 0.26;
          }
        }
        ctx.font = `700 ${g.size}px ui-monospace, SFMono-Regular, monospace`;
        ctx.fillStyle = `rgba(${palette[g.colorIdx]}, ${g.alpha.toFixed(3)})`;
        ctx.fillText(g.glyph, g.x, g.y);
      }

      // 6. Click Shockwave Rings
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 5.2;
        sw.alpha *= 0.94;
        if (sw.radius >= sw.maxRadius || sw.alpha < 0.02) {
          shockwaves.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${sw.color}, ${sw.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Smooth Cursor Energy Ribbon Trail + Orbital Reticle
      if (trail.length > 1 && !isCoarse && !prefersReduced) {
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.055;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          ctx.strokeStyle = isLight
            ? `rgba(79, 70, 229, ${(curr.life * 0.42).toFixed(3)})`
            : `rgba(124, 92, 255, ${(curr.life * 0.58).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, curr.life * 3.5);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
      }

      if (pointer.active && !isCoarse && !prefersReduced) {
        ctx.save();
        ctx.translate(pointer.x, pointer.y);
        ctx.rotate(time * 0.9);
        ctx.strokeStyle = isLight ? 'rgba(79, 70, 229, 0.35)' : 'rgba(74, 222, 128, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(animId);
      } else if (!prefersReduced) {
        cancelAnimationFrame(animId);
        animId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    if (prefersReduced) {
      drawFrame();
    } else {
      animId = requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
}
