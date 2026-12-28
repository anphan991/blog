export interface GitHubContributionDay {
  key: string;
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  tooltip: string;
  weekIdx: number;
  dayIdx: number;
}

export interface GitHubActivityPayload {
  username: string;
  totalContributions: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  days: GitHubContributionDay[];
  source: 'github-live' | 'fallback';
  fetchedAt: string;
}

const GITHUB_USERNAME = 'anphan991';

function extractAttr(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return match ? match[1] : null;
}

function parseTooltipCount(tooltipText: string, level: 0 | 1 | 2 | 3 | 4): number {
  const numMatch = tooltipText.match(/^(\d+)\s+contribution/i);
  if (numMatch) {
    return parseInt(numMatch[1], 10);
  }
  if (/^no\s+contributions/i.test(tooltipText)) {
    return 0;
  }
  // Safe fallback if tooltip format varies
  const approx: Record<number, number> = { 0: 0, 1: 1, 2: 3, 3: 6, 4: 10 };
  return approx[level] ?? 0;
}

function computeStreaks(sortedDays: { count: number }[]): {
  currentStreak: number;
  longestStreak: number;
} {
  let longest = 0;
  let running = 0;
  for (const d of sortedDays) {
    if (d.count > 0) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 0;
    }
  }

  // Current streak counts backward from latest day (allowing today to have 0 commits if yesterday had commits)
  let current = 0;
  let idx = sortedDays.length - 1;
  if (idx >= 0 && sortedDays[idx].count === 0) {
    idx -= 1;
  }
  while (idx >= 0 && sortedDays[idx].count > 0) {
    current += 1;
    idx -= 1;
  }

  return { currentStreak: current, longestStreak: longest };
}

export function buildFallbackGitHubActivity(
  username = GITHUB_USERNAME
): GitHubActivityPayload {
  const days: GitHubContributionDay[] = [];
  const totalWeeks = 53;
  const totalDays = totalWeeks * 7;
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end.getTime() - (totalDays - 1) * 86400000);

  let seed = 9912026;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  let totalContributions = 0;
  let activeDays = 0;

  for (let w = 0; w < totalWeeks; w++) {
    for (let d = 0; d < 7; d++) {
      const idx = w * 7 + d;
      const dt = new Date(start.getTime() + idx * 86400000);
      const dateStr = dt.toISOString().slice(0, 10);
      const r = nextRand();
      const sprintBoost = w % 7 === 4 || w >= 46 ? 0.2 : 0;
      const score = r + sprintBoost;

      let level: 0 | 1 | 2 | 3 | 4 = 0;
      let count = 0;
      if (score > 0.94) {
        level = 4;
        count = 7 + Math.floor(r * 5);
      } else if (score > 0.78) {
        level = 3;
        count = 4 + Math.floor(r * 3);
      } else if (score > 0.58) {
        level = 2;
        count = 2 + Math.floor(r * 2);
      } else if (score > 0.42) {
        level = 1;
        count = 1;
      }

      if (count > 0) activeDays += 1;
      totalContributions += count;

      days.push({
        key: `${dateStr}-${w}-${d}`,
        date: dateStr,
        count,
        level,
        tooltip:
          count === 0
            ? `No contributions on ${dateStr}`
            : `${count} contribution${count === 1 ? '' : 's'} on ${dateStr}`,
        weekIdx: w,
        dayIdx: d,
      });
    }
  }

  const { currentStreak, longestStreak } = computeStreaks(days);

  return {
    username,
    totalContributions,
    activeDays,
    currentStreak,
    longestStreak,
    days,
    source: 'fallback',
    fetchedAt: new Date().toISOString(),
  };
}

export function parseGitHubContributionsHtml(
  html: string,
  username = GITHUB_USERNAME
): GitHubActivityPayload | null {
  const tooltipsById = new Map<string, string>();
  const tooltipRegex = /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi;
  let tipMatch: RegExpExecArray | null;
  while ((tipMatch = tooltipRegex.exec(html)) !== null) {
    const forId = extractAttr(tipMatch[1], 'for');
    const text = tipMatch[2].replace(/\s+/g, ' ').trim();
    if (forId && text) {
      tooltipsById.set(forId, text);
    }
  }

  const rawCells: Array<{
    date: string;
    level: 0 | 1 | 2 | 3 | 4;
    count: number;
    tooltip: string;
    colHint: number;
    rowHint: number;
  }> = [];

  const tdRegex = /<td\b[^>]*data-date="[^"]+"[^>]*>/gi;
  let tdMatch: RegExpExecArray | null;
  while ((tdMatch = tdRegex.exec(html)) !== null) {
    const tag = tdMatch[0];
    const date = extractAttr(tag, 'data-date');
    const levelStr = extractAttr(tag, 'data-level');
    const id = extractAttr(tag, 'id') ?? '';
    if (!date || levelStr === null) continue;

    const parsedLevel = Math.min(4, Math.max(0, parseInt(levelStr, 10) || 0)) as
      | 0
      | 1
      | 2
      | 3
      | 4;
    const tooltip =
      tooltipsById.get(id) ??
      (parsedLevel === 0 ? `No contributions on ${date}` : `Activity on ${date}`);
    const count = parseTooltipCount(tooltip, parsedLevel);

    // GitHub ids look like contribution-day-component-{row}-{col}
    const coordMatch = id.match(/contribution-day-component-(\d+)-(\d+)/i);
    const rowHint = coordMatch ? parseInt(coordMatch[1], 10) : 0;
    const colHint = coordMatch ? parseInt(coordMatch[2], 10) : 0;

    rawCells.push({
      date,
      level: parsedLevel,
      count,
      tooltip,
      colHint,
      rowHint,
    });
  }

  if (rawCells.length < 30) {
    return null;
  }

  // Sort chronologically by date so week columns always run left-to-right accurately
  rawCells.sort((a, b) => a.date.localeCompare(b.date));

  const firstDate = new Date(`${rawCells[0].date}T00:00:00Z`);
  const startDayOfWeek = firstDate.getUTCDay(); // 0=Sun..6=Sat

  const days: GitHubContributionDay[] = rawCells.map((cell, index) => {
    const dt = new Date(`${cell.date}T00:00:00Z`);
    const dayIdx = Number.isNaN(dt.getTime()) ? cell.rowHint % 7 : dt.getUTCDay();
    const weekIdx = Math.floor((index + startDayOfWeek) / 7);
    return {
      key: cell.date,
      date: cell.date,
      count: cell.count,
      level: cell.level,
      tooltip: cell.tooltip,
      weekIdx,
      dayIdx,
    };
  });

  const headerMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const sumCounts = days.reduce((acc, d) => acc + d.count, 0);
  const totalContributions = headerMatch
    ? parseInt(headerMatch[1].replace(/,/g, ''), 10) || sumCounts
    : sumCounts;

  const activeDays = days.filter((d) => d.count > 0 || d.level > 0).length;
  const { currentStreak, longestStreak } = computeStreaks(days);

  return {
    username,
    totalContributions,
    activeDays,
    currentStreak,
    longestStreak,
    days,
    source: 'github-live',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchGitHubContributions(
  username = GITHUB_USERNAME,
  options?: { fresh?: boolean }
): Promise<GitHubActivityPayload> {
  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: {
        'User-Agent': 'anphan991-blog-portfolio/1.0',
        Accept: 'text/html',
      },
      ...(options?.fresh ? { cache: 'no-store' as const } : { next: { revalidate: 1800 } }),
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      return buildFallbackGitHubActivity(username);
    }

    const html = await res.text();
    const parsed = parseGitHubContributionsHtml(html, username);
    return parsed ?? buildFallbackGitHubActivity(username);
  } catch {
    return buildFallbackGitHubActivity(username);
  }
}
