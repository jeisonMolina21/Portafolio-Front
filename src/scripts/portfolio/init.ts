/**
 * @fileoverview Orquestador del ciclo de vida cliente para Astro 6 y ClientRouter.
 * Hidrata el store desde PostgreSQL embebido en build y dispara sincronización runtime.
 */

import { syncPortfolioFromApi } from './apiSync';
import { initCvViewer } from './cv';
import { copyText, qs, qsa } from './dom';
import { cleanupObservers, initMotion } from './motion';
import { initProjects } from './projects';
import { syncSegmentedOverlay } from './segmented';
import { initSheets, resetSheetsOnSwap } from './sheets';
import { getStore, loadBootstrapStore } from './store';
import { initTheme, restoreSavedTheme } from './theme';
import { clearPipelineTimers, initWorkbench } from './workbench';

let pageAbort: AbortController | null = null;
let lifecycleWired = false;

function mountPage(): void {
  if (pageAbort) pageAbort.abort();
  pageAbort = new AbortController();
  const { signal } = pageAbort;

  loadBootstrapStore();
  initTheme(signal);
  initMotion();
  initSheets(signal);
  initCvViewer(signal);
  initProjects(signal);
  initWorkbench(signal);

  qs<HTMLButtonElement>('#copy-email-btn')?.addEventListener(
    'click',
    () => {
      void copyText(getStore().site.email, 'Correo copiado');
    },
    { signal }
  );

  const syncAll = (): void => {
    qsa<HTMLElement>('.seg-control').forEach(syncSegmentedOverlay);
  };
  syncAll();
  window.addEventListener('resize', syncAll, { passive: true, signal });
  document.fonts?.ready.then(() => {
    if (!signal.aborted) syncAll();
  });

  // Sincronización no bloqueante con PostgreSQL para reflejar cambios sin reconstruir
  void syncPortfolioFromApi(signal);
}

function unmountPage(): void {
  clearPipelineTimers();
  cleanupObservers();
  resetSheetsOnSwap();
  if (pageAbort) {
    pageAbort.abort();
    pageAbort = null;
  }
}

export function bootstrapPortfolio(): void {
  if (lifecycleWired) return;
  lifecycleWired = true;

  document.addEventListener('astro:before-swap', unmountPage);
  document.addEventListener('astro:after-swap', restoreSavedTheme);
  document.addEventListener('astro:page-load', mountPage);
}

bootstrapPortfolio();
