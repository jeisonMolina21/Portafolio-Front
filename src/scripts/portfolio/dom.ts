/**
 * @fileoverview Utilidades DOM compartidas, detección de movimiento reducido,
 * portapapeles y notificaciones toast no bloqueantes.
 */

let toastTimer: number | null = null;

/**
 * Selecciona el primer elemento que coincida con el selector CSS.
 * @param selector - Selector CSS válido.
 * @param root - Nodo raíz de búsqueda.
 * @returns Elemento encontrado o `null`.
 */
export function qs<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T | null {
  return root.querySelector<T>(selector);
}

/**
 * Selecciona todos los elementos que coincidan con el selector CSS como arreglo.
 * @param selector - Selector CSS válido.
 * @param root - Nodo raíz de búsqueda.
 * @returns Arreglo tipado de elementos.
 */
export function qsa<T extends Element = HTMLElement>(
  selector: string,
  root: ParentNode = document
): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}

/**
 * Indica si el usuario solicitó reducir movimiento en el sistema operativo.
 * @returns `true` si `prefers-reduced-motion: reduce` está activo.
 */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Muestra una notificación breve accesible (`role="status"`).
 * @param message - Texto plano a anunciar.
 */
export function showToast(message: string): void {
  const toast = qs<HTMLElement>('#toast');
  const label = qs<HTMLElement>('#toast-text');
  if (!toast || !label) return;

  label.textContent = message;
  toast.classList.add('is-visible');
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2400);
}

/**
 * Copia texto al portapapeles con fallback informativo si la API no está disponible.
 * @param text - Cadena exacta a copiar.
 * @param message - Mensaje de confirmación para el toast.
 */
export async function copyText(text: string, message: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
      return;
    } catch {
      // Silenciado intencionalmente: pasa a fallback manual en toast
    }
  }
  showToast(`Copia manual: ${text}`);
}
