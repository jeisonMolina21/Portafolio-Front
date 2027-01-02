/**
 * @fileoverview Almacén cliente reactivo ligero hidratado desde `#portfolio-bootstrap`
 * (renderizado desde PostgreSQL o respaldo en build) y actualizado en vivo por `apiSync.ts`.
 */

import type { PortfolioBundle } from '../../services/portfolioApi';
import { buildEmptyBundle } from '../../services/portfolioApi';

let currentBundle: PortfolioBundle | null = null;

/**
 * Lee el payload JSON embebido por `PortfolioLayout.astro` una sola vez por carga de página.
 */
export function loadBootstrapStore(): PortfolioBundle {
  const el = document.getElementById('portfolio-bootstrap');
  if (el?.textContent) {
    try {
      currentBundle = JSON.parse(el.textContent) as PortfolioBundle;
      return currentBundle;
    } catch {
      // Sin datos quemados: devuelve estructura vacía con solo nombre y contacto
    }
  }
  currentBundle = buildEmptyBundle();
  return currentBundle;
}

/**
 * Devuelve el bundle de datos activo del portafolio.
 */
export function getStore(): PortfolioBundle {
  return currentBundle ?? loadBootstrapStore();
}

/**
 * Sustituye el bundle activo tras recibir datos frescos desde `GET /api/portfolio`.
 */
export function setStore(next: PortfolioBundle): void {
  currentBundle = next;
}
