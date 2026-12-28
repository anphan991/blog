import type { GitHubContributionDay } from '@/lib/github';
import type { ThemeMode } from '@/lib/theme';

export type HeatmapViewMode = 'matrix' | 'skyline' | 'arcade';
export type HeatmapThemePreset = 'auto' | 'violet' | 'coral' | 'phosphor';

export type PaletteTuple = [string, string, string, string, string];

export const PRESET_SWATCHES: Record<
  Exclude<HeatmapThemePreset, 'auto'>,
  { label: string; colors: PaletteTuple }
> = {
  violet: {
    label: 'Violet Night',
    colors: ['#1B1924', '#3B3063', '#6D4AFF', '#A98EFF', '#E8DCFF'],
  },
  coral: {
    label: 'Studio Indigo/Rose',
    colors: ['#E9EAF2', '#C7D2FE', '#818CF8', '#4F46E5', '#FF3B8B'],
  },
  phosphor: {
    label: 'CRT Phosphor',
    colors: ['#121A16', '#164E32', '#16A34A', '#4ADE80', '#B8FF3B'],
  },
};

const AUTO_PALETTE_DARK: PaletteTuple = ['#1B1924', '#3B3063', '#6D4AFF', '#A98EFF', '#E8DCFF'];
const AUTO_PALETTE_LIGHT: PaletteTuple = ['#E9EAF2', '#C7D2FE', '#818CF8', '#4F46E5', '#FF3B8B'];

export function resolvePaletteTuple(
  preset: HeatmapThemePreset,
  siteTheme: ThemeMode
): PaletteTuple {
  if (preset === 'auto') {
    return siteTheme === 'dark' ? AUTO_PALETTE_DARK : AUTO_PALETTE_LIGHT;
  }
  return PRESET_SWATCHES[preset].colors;
}

const shadeCache = new Map<string, string>();

export function shadeHex(hex: string, factor: number): string {
  const key = `${hex}:${factor.toFixed(2)}`;
  const cached = shadeCache.get(key);
  if (cached) return cached;

  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;

  const r = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.min(255, Math.max(0, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));

  const out = `rgb(${r}, ${g}, ${b})`;
  shadeCache.set(key, out);
  return out;
}

export function findPeakDay(days: GitHubContributionDay[]): GitHubContributionDay | null {
  let peak: GitHubContributionDay | null = null;
  for (const day of days) {
    if (!peak || day.count > peak.count) {
      peak = day;
    }
  }
  return peak && peak.count > 0 ? peak : null;
}
