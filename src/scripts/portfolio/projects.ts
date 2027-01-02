/**
 * @fileoverview Cambio cancelable de capturas en tarjetas/casos de estudio y
 * filtrado fluido de proyectos con `document.startViewTransition()` y región `aria-live`.
 */

import type { ProjectCategory } from '../../data/portfolio';
import { prefersReducedMotion, qs, qsa } from './dom';
import { setSegmentedActive, wireSegmentedKeyboard } from './segmented';
import { getStore } from './store';

/** Temporizadores por imagen para evitar condiciones de carrera en clics rápidos. */
const swapTimers = new WeakMap<HTMLImageElement, number>();

/**
 * Intercambia de forma segura un `<picture>` usando solo `opacity` + `transform`.
 */
export function swapPicture(
  sourceEl: HTMLSourceElement | null,
  imgEl: HTMLImageElement | null,
  webp: string,
  fallback: string,
  alt: string,
  width: number,
  height: number
): void {
  if (!imgEl) return;

  const prevTimer = swapTimers.get(imgEl);
  if (prevTimer !== undefined) {
    window.clearTimeout(prevTimer);
    swapTimers.delete(imgEl);
  }

  const apply = (): void => {
    if (sourceEl) sourceEl.srcset = webp;
    imgEl.src = fallback;
    imgEl.alt = alt;
    imgEl.width = width;
    imgEl.height = height;
    imgEl.dataset.fallback = fallback;
    imgEl.classList.remove('is-swapping');
  };

  if (prefersReducedMotion()) {
    apply();
    return;
  }

  imgEl.classList.add('is-swapping');
  const timerId = window.setTimeout(() => {
    swapTimers.delete(imgEl);
    apply();
  }, 130);
  swapTimers.set(imgEl, timerId);
}

/**
 * Cambia la captura mostrada en una tarjeta o página de caso de estudio.
 */
function switchCardImage(projectId: number, imageIndex: number): void {
  const project = getStore().projects.find((p) => p.id === projectId);
  const image = project?.images[imageIndex];
  if (!project || !image) return;

  const control = qs<HTMLElement>(`[data-card-view-control="${projectId}"]`);
  if (control) setSegmentedActive(control, String(imageIndex), false);

  const source = qs<HTMLSourceElement>(`[data-card-webp="${projectId}"]`);
  const img = qs<HTMLImageElement>(`[data-card-img="${projectId}"]`);
  const wrap = img?.closest<HTMLElement>('.story-media-wrap, .case-hero-media');
  if (wrap) {
    wrap.classList.toggle('story-media-wrap--light', image.surface === 'light' && wrap.classList.contains('story-media-wrap'));
    wrap.classList.toggle('case-hero-media--light', image.surface === 'light' && wrap.classList.contains('case-hero-media'));
  }

  swapPicture(source, img, image.webp, image.fallback, image.alt, image.width, image.height);
}

/**
 * Filtra el catálogo de proyectos con `View Transition` progresivo y anuncio accesible.
 */
function filterProjects(category: ProjectCategory, animate = true): void {
  const control = qs<HTMLElement>('#project-filter-control');
  const grid = qs<HTMLElement>('#editorial-grid');
  const statusEl = qs<HTMLElement>('#filter-status');
  if (control) setSegmentedActive(control, category, animate);

  const applyFilter = (): void => {
    if (grid) grid.classList.toggle('is-filtered', category !== 'all');
    let visibleCount = 0;
    qsa<HTMLElement>('[data-project-card]').forEach((card) => {
      const hidden = category !== 'all' && card.dataset.category !== category;
      card.hidden = hidden;
      if (!hidden) visibleCount += 1;
    });
    if (statusEl) {
      statusEl.textContent =
        visibleCount === 1
          ? 'Mostrando 1 proyecto.'
          : `Mostrando ${visibleCount} proyectos.`;
    }
  };

  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (animate && typeof doc.startViewTransition === 'function' && !prefersReducedMotion()) {
    doc.startViewTransition(applyFilter);
  } else {
    applyFilter();
  }
}

/**
 * Inicializa switchers de vistas, filtros de catálogo y fallbacks de imágenes.
 * @param signal - `AbortSignal` para limpiar listeners en transiciones Astro.
 */
export function initProjects(signal: AbortSignal): void {
  qsa<HTMLElement>('[data-card-view-control]').forEach((control) => {
    const projectId = Number(control.dataset.cardViewControl);
    qsa<HTMLButtonElement>('.seg-btn', control).forEach((btn) => {
      btn.addEventListener('click', () => switchCardImage(projectId, Number(btn.dataset.value)), {
        signal,
      });
    });
    wireSegmentedKeyboard(control, (v) => switchCardImage(projectId, Number(v)), signal);
  });

  const filterControl = qs<HTMLElement>('#project-filter-control');
  if (filterControl) {
    qsa<HTMLButtonElement>('.seg-btn', filterControl).forEach((btn) => {
      btn.addEventListener(
        'click',
        () => {
          const cat = btn.dataset.value as ProjectCategory | undefined;
          if (cat) filterProjects(cat, true);
        },
        { signal }
      );
    });
    wireSegmentedKeyboard(filterControl, (v) => filterProjects(v as ProjectCategory, true), signal);
    // Sin View Transition en montaje inicial para evitar destello oscuro al cargar /proyectos
    filterProjects('all', false);
  }

  qsa<HTMLImageElement>('img[data-fallback]').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        const fb = img.dataset.fallback;
        if (fb && !img.src.endsWith(fb)) img.src = fb;
      },
      { signal }
    );
  });
}
