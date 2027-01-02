/**
 * @fileoverview Control segmentado con indicador `clip-path` anclado dentro de `.seg-track`
 * para mantener alineación exacta incluso durante scroll horizontal en móvil.
 */

import { prefersReducedMotion, qs, qsa } from './dom';

/**
 * Recalcula la región `clip-path` de la píldora activa relativa a `.seg-track`.
 * @param control - Contenedor `.seg-control`.
 */
export function syncSegmentedOverlay(control: HTMLElement): void {
  const pill = qs<HTMLElement>('.seg-pill', control);
  const track = qs<HTMLElement>('.seg-track', control);
  const activeBtn = qs<HTMLButtonElement>('.seg-btn[aria-selected="true"]', control);
  if (!pill || !track || !activeBtn) return;

  // Como .seg-pill comparte contenedor con los botones (.seg-track), offsetLeft es exacto
  const left = Math.max(0, activeBtn.offsetLeft);
  const right = Math.max(0, track.offsetWidth - (left + activeBtn.offsetWidth));
  pill.style.clipPath = `inset(0 ${right}px 0 ${left}px round 999px)`;
}

/**
 * Marca el tab seleccionado y desplaza suavemente el botón si está fuera de vista.
 * @param control - Contenedor `.seg-control`.
 * @param value - Valor `data-value` del botón a activar.
 * @param scrollIntoView - Si debe centrar el botón en controles con overflow horizontal.
 */
export function setSegmentedActive(
  control: HTMLElement,
  value: string,
  scrollIntoView = false
): void {
  qsa<HTMLButtonElement>('.seg-btn', control).forEach((btn) => {
    const active = btn.dataset.value === value;
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
    if (active && scrollIntoView) {
      // Desplaza solo el contenedor horizontal sin alterar el scroll vertical de la página
      const targetLeft = activeBtnScrollLeft(control, btn);
      control.scrollTo({
        left: targetLeft,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  });
  syncSegmentedOverlay(control);
}

/**
 * Calcula el offset horizontal mínimo para mostrar un tab dentro de `.seg-control`.
 */
function activeBtnScrollLeft(control: HTMLElement, btn: HTMLButtonElement): number {
  const btnLeft = btn.offsetLeft;
  const btnRight = btnLeft + btn.offsetWidth;
  const viewLeft = control.scrollLeft;
  const viewRight = viewLeft + control.clientWidth;
  if (btnLeft < viewLeft) return Math.max(0, btnLeft - 8);
  if (btnRight > viewRight) return Math.max(0, btnRight - control.clientWidth + 8);
  return viewLeft;
}

/**
 * Habilita navegación por teclado estándar ARIA (`ArrowLeft`, `ArrowRight`, `Home`, `End`)
 * exclusivamente en tablists reales que no abren modales inesperadamente.
 * @param control - Contenedor `.seg-control` con `role="tablist"`.
 * @param onSelect - Callback invocado con el nuevo valor seleccionado.
 * @param signal - `AbortSignal` para limpieza en navegación Astro.
 */
export function wireSegmentedKeyboard(
  control: HTMLElement,
  onSelect: (value: string) => void,
  signal: AbortSignal
): void {
  control.addEventListener(
    'keydown',
    (e: KeyboardEvent) => {
      const buttons = qsa<HTMLButtonElement>('.seg-btn', control);
      const idx = buttons.findIndex((b) => b.getAttribute('aria-selected') === 'true');
      if (idx === -1) return;

      let next = -1;
      if (e.key === 'ArrowRight') next = (idx + 1) % buttons.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + buttons.length) % buttons.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = buttons.length - 1;

      if (next !== -1) {
        e.preventDefault();
        buttons[next].focus();
        const val = buttons[next].dataset.value;
        if (val) onSelect(val);
      }
    },
    { signal }
  );
}
