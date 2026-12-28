'use client';

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'ap-theme';

export function getCurrentTheme(): ThemeMode {
  if (typeof document === 'undefined') return 'dark';
  return document.documentElement.classList.contains('light-theme') &&
    !document.documentElement.classList.contains('dark')
    ? 'light'
    : 'dark';
}

export function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isLight = theme === 'light';
  root.classList.toggle('light-theme', isLight);
  root.classList.toggle('dark', !isLight);
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage quota or private mode restrictions
  }
  window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme } }));
}

export function toggleThemeWithTransition(origin?: { x: number; y: number }): ThemeMode {
  const current = getCurrentTheme();
  const next: ThemeMode = current === 'dark' ? 'light' : 'dark';

  if (typeof document === 'undefined') return next;

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion) {
    applyThemeToDom(next);
    return next;
  }

  const x = origin?.x ?? window.innerWidth - 48;
  const y = origin?.y ?? 34;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(() => {
    applyThemeToDom(next);
  });

  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    })
    .catch(() => {
      // Theme DOM state was already applied inside the callback
    });

  return next;
}
