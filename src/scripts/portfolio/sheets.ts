/**
 * @fileoverview Gestión accesible de drawers/modales (sheets): focus trap real,
 * `inert` en el fondo, bloqueo de scroll robusto para iOS y drag-to-dismiss con
 * rubber-banding y proyección por velocidad.
 */

import { prefersReducedMotion, qs, qsa } from './dom';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), iframe, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

let lastFocused: HTMLElement | null = null;
let lockedScrollY = 0;
let activeSheet: HTMLElement | null = null;

/**
 * Alterna el atributo `inert` en los contenedores del fondo mientras hay un sheet abierto.
 * @param inert - `true` para bloquear interacción y foco fuera del modal.
 */
function setBackgroundInert(inert: boolean): void {
  const targets = qsa<HTMLElement>('header.site-header, main#contenido, footer.site-footer, nav.thumb-bar');
  targets.forEach((el) => {
    if (inert) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  });
}

/**
 * Bloquea el scroll del documento de forma segura en iOS Safari sin saltar la posición.
 */
function lockBodyScroll(): void {
  if (document.body.classList.contains('is-scroll-locked')) return;
  lockedScrollY = window.scrollY;
  document.body.style.top = `-${lockedScrollY}px`;
  document.body.classList.add('is-scroll-locked');
}

/**
 * Restaura el scroll exacto previo a la apertura del modal.
 */
function unlockBodyScroll(): void {
  if (!document.body.classList.contains('is-scroll-locked')) return;
  document.body.classList.remove('is-scroll-locked');
  document.body.style.top = '';
  window.scrollTo({ top: lockedScrollY, behavior: 'auto' });
}

/**
 * Abre un sheet modal moviendo el foco de manera segura e inertizando el fondo.
 * @param scrim - Contenedor `.sheet-scrim` del modal.
 */
export function openSheet(scrim: HTMLElement): void {
  lastFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  activeSheet = scrim;

  lockBodyScroll();
  setBackgroundInert(true);

  scrim.classList.remove('is-instant');
  scrim.classList.add('is-open');
  scrim.setAttribute('aria-hidden', 'false');

  window.setTimeout(() => {
    qs<HTMLElement>('[data-close-sheet]', scrim)?.focus({ preventScroll: true });
  }, prefersReducedMotion() ? 0 : 80);
}

/**
 * Cierra un sheet modal restaurando foco, inert y scroll.
 * @param scrim - Contenedor `.sheet-scrim` a cerrar.
 * @param instant - Si debe omitir la animación (usado solo bajo reduced motion o reset de ruta).
 */
export function closeSheet(scrim: HTMLElement, instant = false): void {
  const panel = qs<HTMLElement>('.sheet-panel', scrim);
  if (panel) {
    panel.style.transform = '';
    panel.classList.remove('is-dragging');
  }

  const shouldInstant = instant || prefersReducedMotion();
  scrim.classList.toggle('is-instant', shouldInstant);
  scrim.classList.remove('is-open');
  scrim.setAttribute('aria-hidden', 'true');
  activeSheet = null;

  setBackgroundInert(false);
  unlockBodyScroll();

  if (lastFocused && document.contains(lastFocused)) {
    lastFocused.focus({ preventScroll: true });
    lastFocused = null;
  } else if (document.activeElement instanceof HTMLElement && scrim.contains(document.activeElement)) {
    document.activeElement.blur();
  }
}

/**
 * Limpia el estado de bloqueo de scroll/inert antes de cambiar de página con Astro.
 */
export function resetSheetsOnSwap(): void {
  if (activeSheet) {
    closeSheet(activeSheet, true);
  } else {
    setBackgroundInert(false);
    unlockBodyScroll();
  }
}

/**
 * Aplica amortiguación elástica estilo Apple al arrastrar sobre el límite superior.
 */
function rubberband(overshoot: number, dimension: number, constant = 0.28): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/**
 * Habilita el cierre por arrastre 1:1 en móvil usando `pointer capture`.
 * @param scrim - Contenedor `.sheet-scrim`.
 * @param signal - `AbortSignal` para limpieza en navegación.
 */
function attachDragToDismiss(scrim: HTMLElement, signal: AbortSignal): void {
  const handle = qs<HTMLElement>('.sheet-drag-zone', scrim);
  const panel = qs<HTMLElement>('.sheet-panel', scrim);
  if (!handle || !panel) return;

  let pointerId: number | null = null;
  let startY = 0;
  let delta = 0;
  let samples: Array<{ y: number; t: number }> = [];

  handle.addEventListener(
    'pointerdown',
    (e: PointerEvent) => {
      if (pointerId !== null || window.innerWidth >= 768) return;
      pointerId = e.pointerId;
      startY = e.clientY;
      delta = 0;
      samples = [{ y: e.clientY, t: performance.now() }];
      handle.setPointerCapture(e.pointerId);
      panel.classList.add('is-dragging');
    },
    { signal }
  );

  handle.addEventListener(
    'pointermove',
    (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const raw = e.clientY - startY;
      delta = raw < 0 ? rubberband(raw, panel.offsetHeight || 500) : raw;
      panel.style.transform = `translateY(${delta}px)`;

      samples.push({ y: e.clientY, t: performance.now() });
      if (samples.length > 6) samples.shift();
    },
    { signal }
  );

  const end = (e: PointerEvent): void => {
    if (pointerId !== e.pointerId) return;
    pointerId = null;
    panel.classList.remove('is-dragging');

    let velocity = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = last.t - first.t;
      if (dt > 0) velocity = (last.y - first.y) / dt;
    }
    const projected = delta + velocity * 120;

    if (delta >= 100 || (velocity > 0.35 && delta > 24) || projected > 240) {
      panel.style.transform = '';
      closeSheet(scrim, false);
    } else {
      panel.style.transform = '';
    }
  };

  handle.addEventListener('pointerup', end, { signal });
  handle.addEventListener('pointercancel', end, { signal });
}

/**
 * Conecta cierres, drag-to-dismiss, tecla Escape con salida animada y trampa de foco.
 * @param signal - `AbortSignal` para limpiar listeners en transiciones Astro.
 */
export function initSheets(signal: AbortSignal): void {
  qsa<HTMLElement>('.sheet-scrim').forEach((scrim) => {
    attachDragToDismiss(scrim, signal);
    scrim.addEventListener(
      'click',
      (e) => {
        if (e.target === scrim) closeSheet(scrim, false);
      },
      { signal }
    );
    qsa<HTMLElement>('[data-close-sheet]', scrim).forEach((btn) => {
      btn.addEventListener('click', () => closeSheet(scrim, false), { signal });
    });
  });

  document.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      if (!activeSheet) return;

      if (e.key === 'Escape') {
        closeSheet(activeSheet, false);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = qsa<HTMLElement>(FOCUSABLE_SELECTOR, activeSheet).filter(
          (el) => el.offsetParent !== null
        );
        if (!focusables.length) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    { signal }
  );
}
