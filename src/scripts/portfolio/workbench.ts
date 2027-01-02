/**
 * @fileoverview Banco interactivo dinámico de workflows n8n y servicios del homeserver.
 * Soporta cualquier cantidad de registros devueltos por PostgreSQL (`GET /api/portfolio`),
 * resaltado de sintaxis libre de `innerHTML` y barra de progreso GPU `scaleX()`.
 */

import { copyText, prefersReducedMotion, qs, qsa, showToast } from './dom';
import { setSegmentedActive, syncSegmentedOverlay, wireSegmentedKeyboard } from './segmented';
import { getStore } from './store';

let currentAgentKey = '';
let pipelineTimers: number[] = [];

/**
 * Detiene cualquier simulación en curso y reinicia la barra de progreso GPU.
 */
export function clearPipelineTimers(): void {
  pipelineTimers.forEach((id) => window.clearTimeout(id));
  pipelineTimers = [];
  const fill = qs<HTMLElement>('.pipeline-progress-fill');
  if (fill) {
    fill.style.transitionDuration = '0ms';
    fill.style.transform = 'scaleX(0)';
  }
}

function createChevronSvg(): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  const poly = document.createElementNS(ns, 'polyline');
  poly.setAttribute('points', '9 18 15 12 9 6');
  svg.append(poly);
  return svg;
}

function appendValueToken(container: HTMLElement, text: string): void {
  const tokenRe = /("(?:[^"\\]|\\.)*"|\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(text)) !== null) {
    if (match.index > last) container.append(text.slice(last, match.index));
    const span = document.createElement('span');
    span.style.color = match[0].startsWith('"') ? 'var(--syn-str)' : 'var(--syn-num)';
    span.textContent = match[0];
    container.append(span);
    last = match.index + match[0].length;
  }
  if (last < text.length) container.append(text.slice(last));
}

function renderCode(container: HTMLElement, raw: string): void {
  container.textContent = '';
  const lines = raw.split('\n');
  lines.forEach((line, idx) => {
    const jsonKey = line.match(/^(\s*)"([^"]+)"(\s*:\s*)(.*)$/);
    const yamlKey = line.match(/^(\s*)([a-zA-Z0-9_-]+)(:\s*)(.*)$/);

    if (jsonKey) {
      const [, indent, key, colon, rest] = jsonKey;
      const span = document.createElement('span');
      span.style.color = 'var(--syn-key)';
      span.textContent = `"${key}"`;
      container.append(indent, span, colon);
      appendValueToken(container, rest);
    } else if (yamlKey) {
      const [, indent, key, colon, rest] = yamlKey;
      const span = document.createElement('span');
      span.style.color = 'var(--syn-key)';
      span.textContent = key;
      container.append(indent, span, colon);
      if (rest) appendValueToken(container, rest);
    } else {
      appendValueToken(container, line);
    }
    if (idx < lines.length - 1) container.append('\n');
  });
}

/**
 * Actualiza metadatos, nodos, métricas y payload del workflow seleccionado.
 */
export function switchAgent(agentKey: string, shouldScroll = false): void {
  const agents = getStore().agents;
  const spec = agents.find((a) => a.key === agentKey) || agents[0];
  if (!spec) return;
  currentAgentKey = spec.key;
  clearPipelineTimers();

  const control = qs<HTMLElement>('#agent-control');
  if (control) setSegmentedActive(control, spec.key, shouldScroll);

  const titleEl = qs<HTMLElement>('#agent-title');
  const sumEl = qs<HTMLElement>('#agent-summary');
  const metaCatEl = qs<HTMLElement>('#agent-category');
  const metaStatusEl = qs<HTMLElement>('#agent-status');
  const fileEl = qs<HTMLElement>('#agent-filename');
  const codeEl = qs<HTMLElement>('#agent-code');
  const statsEl = qs<HTMLElement>('#agent-stats');
  const nodesEl = qs<HTMLElement>('#pipeline-nodes');

  if (titleEl) titleEl.textContent = spec.title;
  if (sumEl) sumEl.textContent = spec.summary;
  if (metaCatEl) metaCatEl.textContent = spec.category;
  if (metaStatusEl) metaStatusEl.textContent = `Estado: ${spec.status}`;
  if (fileEl) fileEl.textContent = spec.filename;
  if (codeEl) renderCode(codeEl, spec.payload);

  if (statsEl) {
    statsEl.textContent = '';
    spec.stats.forEach((stat) => {
      const box = document.createElement('div');
      const label = document.createElement('span');
      label.className = 'w-stat-label';
      label.textContent = stat.label;
      const val = document.createElement('span');
      val.className = 'w-stat-value tabular';
      val.textContent = stat.value;
      box.append(label, val);
      statsEl.append(box);
    });
  }

  if (nodesEl) {
    nodesEl.textContent = '';
    spec.nodes.forEach((node, idx) => {
      const card = document.createElement('div');
      card.className = 'pipeline-node';
      card.dataset.step = String(idx);

      const stage = document.createElement('span');
      stage.className = 'pipeline-stage';
      stage.textContent = node.stage;
      const title = document.createElement('div');
      title.className = 'pipeline-title';
      title.textContent = node.title;
      const sub = document.createElement('div');
      sub.className = 'pipeline-sub';
      sub.textContent = node.sub;

      card.append(stage, title, sub);
      nodesEl.append(card);

      if (idx < spec.nodes.length - 1) {
        const arrow = document.createElement('div');
        arrow.className = 'pipeline-arrow';
        arrow.dataset.arrow = String(idx);
        arrow.setAttribute('aria-hidden', 'true');
        arrow.append(createChevronSvg());
        nodesEl.append(arrow);
      }
    });
  }
}

function simulatePipeline(): void {
  const agents = getStore().agents;
  const spec = agents.find((a) => a.key === currentAgentKey) || agents[0];
  if (!spec) return;
  clearPipelineTimers();

  const stepMs = prefersReducedMotion() ? 120 : 220;
  const totalMs = spec.nodes.length * stepMs;
  const fill = qs<HTMLElement>('.pipeline-progress-fill');

  if (fill && !prefersReducedMotion()) {
    void fill.offsetWidth;
    fill.style.transitionDuration = `${totalMs}ms`;
    fill.style.transform = 'scaleX(1)';
  }

  spec.nodes.forEach((_, idx) => {
    pipelineTimers.push(
      window.setTimeout(() => {
        const node = qs<HTMLElement>(`.pipeline-node[data-step="${idx}"]`);
        const arrow = qs<HTMLElement>(`.pipeline-arrow[data-arrow="${idx}"]`);
        node?.classList.add('is-active');
        arrow?.classList.add('is-active');
        pipelineTimers.push(
          window.setTimeout(() => {
            node?.classList.remove('is-active');
            arrow?.classList.remove('is-active');
          }, 420)
        );
      }, idx * stepMs)
    );
  });

  pipelineTimers.push(
    window.setTimeout(() => {
      if (fill) {
        fill.style.transitionDuration = '200ms';
        fill.style.transform = 'scaleX(0)';
      }
      showToast(`Recorrido completado (${spec.latency})`);
    }, totalMs + 100)
  );
}

/**
 * Reconstruye las pestañas de `#agent-control` con todos los workflows activos en PostgreSQL.
 */
export function refreshWorkbenchFromStore(signal: AbortSignal): void {
  const agentControl = qs<HTMLElement>('#agent-control');
  const track = agentControl ? qs<HTMLElement>('.seg-track', agentControl) : null;
  const agents = getStore().agents;
  if (!agentControl || !track || !agents.length) return;

  const selected = agents.some((a) => a.key === currentAgentKey)
    ? currentAgentKey
    : agents[0].key;

  track.textContent = '';
  const pill = document.createElement('div');
  pill.className = 'seg-pill';
  pill.setAttribute('aria-hidden', 'true');
  track.append(pill);

  agents.forEach((agent) => {
    const active = agent.key === selected;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.role = 'tab';
    btn.className = 'seg-btn';
    btn.dataset.value = agent.key;
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
    btn.textContent = agent.tabLabel;
    btn.addEventListener('click', () => switchAgent(agent.key, true), { signal });
    track.append(btn);
  });

  switchAgent(selected, false);
  window.requestAnimationFrame(() => syncSegmentedOverlay(agentControl));
}

/**
 * Inicializa el workbench de arquitectura n8n y homeserver.
 */
export function initWorkbench(signal: AbortSignal): void {
  const agentControl = qs<HTMLElement>('#agent-control');
  if (!agentControl) return;

  qsa<HTMLButtonElement>('.seg-btn', agentControl).forEach((btn) => {
    btn.addEventListener(
      'click',
      () => {
        const key = btn.dataset.value;
        if (key) switchAgent(key, true);
      },
      { signal }
    );
  });
  wireSegmentedKeyboard(agentControl, (v) => switchAgent(v, true), signal);

  qs<HTMLButtonElement>('#simulate-btn')?.addEventListener('click', simulatePipeline, { signal });
  qs<HTMLButtonElement>('#copy-json-btn')?.addEventListener(
    'click',
    () => {
      const spec = getStore().agents.find((a) => a.key === currentAgentKey);
      if (spec) void copyText(spec.payload, 'Configuración copiada');
    },
    { signal }
  );

  const firstKey = getStore().agents[0]?.key || '';
  if (firstKey) switchAgent(firstKey, false);
}
