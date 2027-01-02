/**
 * @fileoverview Gestión de tema claro/oscuro persistido en localStorage,
 * sincronizado con preferencia del sistema y meta `theme-color`.
 */

import { qs, qsa, showToast } from './dom';

const THEME_STORAGE_KEY = 'jm_portfolio_theme';
const THEME_COLORS = {
  dark: '#07080a',
  light: '#f6f7fa',
} as const;

/**
 * Aplica el tema activo al DOM y actualiza el botón y meta tags del navegador.
 * @param theme - Tema objetivo (`'dark'` o `'light'`).
 * @param persist - Si debe guardarse en `localStorage`.
 */
export function applyTheme(theme: 'dark' | 'light', persist = true): void {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }

  const toggle = qs<HTMLButtonElement>('#theme-toggle');
  if (toggle) {
    toggle.setAttribute(
      'aria-label',
      theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'
    );
    toggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
  }

  qsa<HTMLMetaElement>('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', THEME_COLORS[theme]);
  });

  if (persist) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Almacenamiento no disponible (navegación privada estricta)
    }
  }
}

/**
 * Restaura el tema guardado antes del pintado posterior a una transición Astro.
 */
export function restoreSavedTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    saved = null;
  }

  if (saved === 'light' || saved === 'dark') {
    applyTheme(saved, false);
  } else {
    const osLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(osLight ? 'light' : 'dark', false);
  }
}

/**
 * Inicializa el toggle de tema en la carga de página actual.
 * @param signal - `AbortSignal` para limpiar listeners en transiciones de ruta.
 */
export function initTheme(signal: AbortSignal): void {
  restoreSavedTheme();

  qs<HTMLButtonElement>('#theme-toggle')?.addEventListener(
    'click',
    () => {
      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const next = isLight ? 'dark' : 'light';
      applyTheme(next, true);
      showToast(next === 'light' ? 'Modo claro' : 'Modo oscuro');
    },
    { signal }
  );
}
