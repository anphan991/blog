'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  Box,
  ExternalLink,
  Gamepad2,
  Grid3X3,
  RefreshCw,
} from 'lucide-react';
import { getCurrentTheme, type ThemeMode } from '@/lib/theme';
import {
  buildFallbackGitHubActivity,
  type GitHubActivityPayload,
  type GitHubContributionDay,
} from '@/lib/github';
import { triggerAura } from '@/lib/aura';
import { companionAudio } from '@/lib/companionAudio';
import {
  type HeatmapThemePreset,
  type HeatmapViewMode,
  PRESET_SWATCHES,
  findPeakDay,
  resolvePaletteTuple,
} from '@/components/heatmap/heatmapTypes';
import SkylineWaveCanvas from '@/components/heatmap/SkylineWaveCanvas';
import CommitArcadeCanvas from '@/components/heatmap/CommitArcadeCanvas';

interface LabHeatmapProps {
  initialData?: GitHubActivityPayload;
}

const VIEW_MODES: {
  id: HeatmapViewMode;
  label: string;
  Icon: React.ComponentType<{ size?: number }>;
}[] = [
  { id: 'matrix', label: '2D', Icon: Grid3X3 },
  { id: 'skyline', label: '3D', Icon: Box },
  { id: 'arcade', label: 'Arcade', Icon: Gamepad2 },
];

const PALETTE_DOTS: {
  id: HeatmapThemePreset;
  label: string;
  swatch: string;
}[] = [
  { id: 'auto', label: 'Auto Theme', swatch: 'linear-gradient(135deg, #6D4AFF 50%, #FF3B8B 50%)' },
  { id: 'violet', label: 'Violet Night', swatch: '#6D4AFF' },
  { id: 'coral', label: 'Studio Indigo/Rose', swatch: '#FF3B8B' },
  { id: 'phosphor', label: 'CRT Phosphor', swatch: '#4ADE80' },
];

export default function LabHeatmap({ initialData }: LabHeatmapProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const fallbackData = useMemo(() => buildFallbackGitHubActivity('anphan991'), []);
  const [activity, setActivity] = useState<GitHubActivityPayload>(initialData ?? fallbackData);
  const [viewMode, setViewMode] = useState<HeatmapViewMode>('matrix');
  const [preset, setPreset] = useState<HeatmapThemePreset>('auto');
  const [hoveredCell, setHoveredCell] = useState<GitHubContributionDay | null>(null);
  const [siteTheme, setSiteTheme] = useState<ThemeMode>('dark');
  const [syncing, setSyncing] = useState(false);

  // Discrete 2D click-shockwave state (rings 0..8, then clears cleanly)
  const [rippleOrigin, setRippleOrigin] = useState<{
    weekIdx: number;
    dayIdx: number;
    radius: number;
  } | null>(null);
  const rippleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const sync = () => setSiteTheme(getCurrentTheme());
    const raf = requestAnimationFrame(sync);
    window.addEventListener('theme-change', sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('theme-change', sync);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (rippleTimerRef.current) {
        window.clearInterval(rippleTimerRef.current);
      }
    };
  }, []);

  // Client-side background sync if initial SSR data was missing or fallback
  useEffect(() => {
    if (initialData?.source === 'github-live') return;
    let active = true;
    fetch('/api/github-contributions')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: GitHubActivityPayload | null) => {
        if (active && payload && payload.days?.length) {
          setActivity(payload);
        }
      })
      .catch(() => {
        // retain fallback silently
      });
    return () => {
      active = false;
    };
  }, [initialData?.source]);

  const handleManualSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/github-contributions', { cache: 'no-store' });
      if (res.ok) {
        const payload = (await res.json()) as GitHubActivityPayload;
        if (payload?.days?.length) {
          setActivity(payload);
          triggerAura(
            45,
            `Synced ${payload.totalContributions} GitHub commits (@${payload.username})`,
            '📡'
          );
        }
      }
    } catch {
      // keep existing grid
    } finally {
      setSyncing(false);
    }
  };

  const handleMatrixCellClick = (cell: GitHubContributionDay) => {
    setHoveredCell(cell);
    companionAudio.playSfx('boop', true);
    if (reduceMotion) return;

    if (rippleTimerRef.current) {
      window.clearInterval(rippleTimerRef.current);
    }
    let step = 0.5;
    setRippleOrigin({ weekIdx: cell.weekIdx, dayIdx: cell.dayIdx, radius: step });
    rippleTimerRef.current = window.setInterval(() => {
      step += 1.4;
      if (step > 8.5) {
        if (rippleTimerRef.current) window.clearInterval(rippleTimerRef.current);
        rippleTimerRef.current = null;
        setRippleOrigin(null);
      } else {
        setRippleOrigin({ weekIdx: cell.weekIdx, dayIdx: cell.dayIdx, radius: step });
      }
    }, 36);
  };

  const activePalette = useMemo(
    () => resolvePaletteTuple(preset, siteTheme),
    [preset, siteTheme]
  );

  const peakDay = useMemo(() => findPeakDay(activity.days), [activity.days]);

  const getCellStyle = (level: 0 | 1 | 2 | 3 | 4): React.CSSProperties => {
    if (preset === 'auto') {
      return { backgroundColor: `var(--hm-${level})` };
    }
    return { backgroundColor: PRESET_SWATCHES[preset].colors[level] };
  };

  const activeThemeHint =
    preset === 'auto'
      ? siteTheme === 'dark'
        ? 'Violet'
        : 'Indigo/Rose'
      : PRESET_SWATCHES[preset].label;

  return (
    <div className="studio-card p-5 sm:p-7 space-y-5">
      {/* Header + View Mode Switcher + Compact Swatches */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs tracking-wider text-[var(--accent)] font-bold">
            <Activity size={14} />
            <span>Github</span>
          </div>

          <div className="font-sans text-sm sm:text-base text-[var(--ink)] font-semibold flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span>
              <span className="font-mono font-black text-xl sm:text-2xl mr-1.5 tabular-nums">
                {activity.totalContributions.toLocaleString()}
              </span>
              <span className="text-[var(--ink-muted)] font-normal">
                contributions in the last year
              </span>
            </span>

            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--ink-muted)]">
              · {activity.activeDays} active days · {activity.longestStreak}d max streak
            </span>
          </div>
        </div>

        {/* Controls: View Mode Switcher + Palette Dots + Sync */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
          {/* Segmented View Mode Switcher */}
          <div
            role="tablist"
            aria-label="Heatmap View Mode"
            className="inline-flex items-center p-0.5 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-2)]"
          >
            {VIEW_MODES.map(({ id, label, Icon }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    setViewMode(id);
                    setHoveredCell(null);
                  }}
                  className={`relative px-2.5 py-1 rounded-md inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    active
                      ? 'text-white font-bold'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="heatmap-view-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[var(--accent)] z-0"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    <Icon size={11} />
                    <span>{label}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Palette Swatch Dots */}
          <div
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-2)]"
            aria-label="Palette theme selector"
          >
            {PALETTE_DOTS.map((dot) => {
              const active = preset === dot.id;
              return (
                <button
                  key={dot.id}
                  type="button"
                  onClick={() => setPreset(dot.id)}
                  title={dot.label}
                  aria-label={`Theme: ${dot.label}`}
                  aria-pressed={active}
                  style={{ background: dot.swatch }}
                  className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                    active
                      ? 'ring-2 ring-[var(--ink)] ring-offset-1 ring-offset-[var(--surface-2)] scale-110'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing}
            className="studio-btn px-2.5 py-1 bg-[var(--surface-2)] text-[var(--ink)] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            title="Sync latest contributions from GitHub"
          >
            <RefreshCw size={11} className={syncing ? 'animate-spin' : ''} />
            <span>{syncing ? 'SYNCING' : 'SYNC'}</span>
          </button>

          <a
            href={`https://github.com/${activity.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="studio-btn px-2 py-1 bg-[var(--surface-2)] text-[var(--ink)] inline-flex items-center gap-1"
            title={`Open github.com/${activity.username}`}
            aria-label={`Open github.com/${activity.username}`}
          >
            <ExternalLink size={11} />
          </a>
        </div>
      </div>

      {/* Active Visualization Viewport */}
      {viewMode === 'matrix' && (
        <div className="relative overflow-x-auto pb-1 scrollbar-thin">
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              initial={{ x: '-100%', opacity: 0.55 }}
              whileInView={{ x: '600%', opacity: 0 }}
              viewport={{ once: false, amount: 0.06 }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-24 z-20 bg-gradient-to-r from-transparent via-[var(--accent-lime)]/40 to-transparent"
            />
          )}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0.45, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.06 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-rows-7 gap-[3px] sm:gap-[4px] w-full min-w-[700px]"
            style={{ gridAutoColumns: 'minmax(0, 1fr)' }}
            onMouseLeave={() => setHoveredCell(null)}
          >
            {activity.days.map((cell) => {
              const isHovered = hoveredCell?.key === cell.key;
              const isPeak = peakDay?.key === cell.key;
              let isRippling = false;
              if (rippleOrigin) {
                const dist = Math.hypot(
                  (cell.weekIdx - rippleOrigin.weekIdx) * 0.85,
                  cell.dayIdx - rippleOrigin.dayIdx
                );
                isRippling = Math.abs(dist - rippleOrigin.radius) < 1.35;
              }
              return (
                <button
                  key={cell.key}
                  type="button"
                  onMouseEnter={() => setHoveredCell(cell)}
                  onFocus={() => setHoveredCell(cell)}
                  onClick={() => handleMatrixCellClick(cell)}
                  aria-label={cell.tooltip}
                  style={{
                    ...getCellStyle(cell.level),
                    gridColumnStart: cell.weekIdx + 1,
                    gridRowStart: cell.dayIdx + 1,
                  }}
                  className={`relative w-full aspect-square rounded-[3px] border transition-transform duration-150 cursor-pointer ${
                    isHovered || isRippling
                      ? 'scale-125 border-[var(--ink)] z-10 brightness-125'
                      : isPeak
                        ? 'border-[#FF3B8B] ring-1 ring-[#FF3B8B]/60'
                        : 'border-black/10 dark:border-white/10'
                  }`}
                />
              );
            })}
          </motion.div>
        </div>
      )}

      {viewMode === 'skyline' && (
        <SkylineWaveCanvas
          days={activity.days}
          palette={activePalette}
          isDark={siteTheme === 'dark'}
          reduceMotion={reduceMotion}
          hoveredCell={hoveredCell}
          onHoverCell={setHoveredCell}
        />
      )}

      {viewMode === 'arcade' && (
        <CommitArcadeCanvas
          days={activity.days}
          palette={activePalette}
          isDark={siteTheme === 'dark'}
          reduceMotion={reduceMotion}
          onHoverCell={setHoveredCell}
        />
      )}

      {/* Live Readout + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)] font-mono text-[11px]">
        <div className="text-[var(--ink-muted)] min-h-[20px]">
          {hoveredCell ? (
            <span>
              <strong className="text-[var(--ink)]">{hoveredCell.tooltip}</strong>
              <span className="text-[var(--accent)] font-bold ml-2">[{hoveredCell.date}]</span>
            </span>
          ) : (
            <span>
              <strong className="text-[var(--ink)]">github.com/{activity.username}</strong>
              {viewMode === 'matrix' && ' · Click any cell to ripple'}
              {viewMode === 'skyline' && ' · Cosmic 3D Skyline'}
              {viewMode === 'arcade' && ' · Break your commit matrix'}
              {' · '}
              <strong className="text-[var(--ink)]">{activeThemeHint}</strong>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-[var(--ink-muted)]">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              style={getCellStyle(lvl)}
              className="w-3 h-3 rounded-[2px] border border-black/10 dark:border-white/10 transition-colors duration-300"
            />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
