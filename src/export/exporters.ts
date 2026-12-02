/**
 * Exportação: gera um SVG vetorial a partir do modelo do desenho (não é captura de tela),
 * contendo apenas o fluxograma — independente do zoom, do tamanho e da área visível.
 * PNG e PDF são derivados desse mesmo SVG.
 */
import { orthogonalEdge, sidePoint, SIDE_TO_POSITION, toSide } from '../lib/geometry';
import { LIBRARY, isBlockKind } from '../library/library';
import { blockExtent, blockSvg, esc } from '../library/shapes';
import type { BlockNode, FlowDocument, FlowEdge } from '../library/types';
import { DEFAULT_TITLE, nodeSize } from '../store/store';
import { blockFont, edgeLabelColor, edgeStyle } from '../theme/tokens';

const PADDING = 40;

export function slugify(title: string) {
  const base = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'fluxograma';
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

let labelCanvas: CanvasRenderingContext2D | null = null;
function textWidth(text: string, size: number) {
  labelCanvas ??= document.createElement('canvas').getContext('2d');
  if (!labelCanvas) return text.length * size * 0.6;
  labelCanvas.font = `bold ${size}px Arial, Helvetica, sans-serif`;
  return labelCanvas.measureText(text).width;
}

export interface BuiltSvg {
  svg: string;
  width: number;
  height: number;
}

export function buildSvg(nodes: BlockNode[], edges: FlowEdge[]): BuiltSvg | null {
  if (nodes.length === 0) return null;
  const byId = new Map(nodes.map((n) => [n.id, n]));

  // Limites do desenho
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    const { w, h } = nodeSize(n);
    const ext = blockExtent(n.data.kind, n.data.label, w, h);
    minX = Math.min(minX, n.position.x + ext.left);
    minY = Math.min(minY, n.position.y + ext.top);
    maxX = Math.max(maxX, n.position.x + ext.right);
    maxY = Math.max(maxY, n.position.y + ext.bottom);
  }

  // Setas
  const edgeParts: string[] = [];
  const labelParts: string[] = [];
  for (const e of edges) {
    const a = byId.get(e.source);
    const b = byId.get(e.target);
    if (!a || !b) continue;
    const as = nodeSize(a);
    const bs = nodeSize(b);
    const sSide = toSide(e.sourceHandle, 'bottom');
    const tSide = toSide(e.targetHandle, 'top');
    const s = sidePoint(a.position.x, a.position.y, as.w, as.h, sSide);
    const t = sidePoint(b.position.x, b.position.y, bs.w, bs.h, tSide);
    const { path, labelX, labelY, arrow } = orthogonalEdge(s, SIDE_TO_POSITION[sSide], t, SIDE_TO_POSITION[tSide]);
    edgeParts.push(
      `<path d="${path}" fill="none" stroke="${edgeStyle.stroke}" stroke-width="${edgeStyle.strokeWidth}" stroke-linejoin="round"/>`,
      `<path d="${arrow}" fill="${edgeStyle.stroke}" stroke="${edgeStyle.stroke}" stroke-width="0.5" stroke-linejoin="round"/>`,
    );
    // inclui todo o trajeto nos limites
    for (const m of path.matchAll(/(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g)) {
      const x = parseFloat(m[1]);
      const y = parseFloat(m[2]);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
    const label = (e.data?.label ?? '').trim().toUpperCase();
    if (label) {
      const size = 8.5;
      const tw = textWidth(label, size);
      const color = edgeLabelColor[e.data?.tone ?? 'neutral'];
      labelParts.push(
        `<rect x="${labelX - tw / 2 - 3}" y="${labelY - size * 0.75}" width="${tw + 6}" height="${size * 1.5}" rx="2" fill="#FFFFFF" fill-opacity="0.92"/>`,
        `<text x="${labelX}" y="${labelY + size * 0.35}" text-anchor="middle" font-family="${blockFont.family}" font-size="${size}" font-weight="bold" fill="${color}">${esc(label)}</text>`,
      );
      minX = Math.min(minX, labelX - tw / 2 - 4);
      maxX = Math.max(maxX, labelX + tw / 2 + 4);
    }
  }

  const blocks = nodes.map((n) => {
    const { w, h } = nodeSize(n);
    return `<g transform="translate(${n.position.x} ${n.position.y})">${blockSvg(n.data.kind, n.data.label, w, h)}</g>`;
  });

  const ox = minX - PADDING;
  const oy = minY - PADDING;
  const width = Math.ceil(maxX - minX + PADDING * 2);
  const height = Math.ceil(maxY - minY + PADDING * 2);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect x="0" y="0" width="${width}" height="${height}" fill="#FFFFFF"/>
<g transform="translate(${-ox} ${-oy})">
<g>${edgeParts.join('')}</g>
<g>${blocks.join('')}</g>
<g>${labelParts.join('')}</g>
</g>
</svg>`;
  return { svg, width, height };
}

export function exportSvg(nodes: BlockNode[], edges: FlowEdge[], title: string) {
  const built = buildSvg(nodes, edges);
  if (!built) return false;
  download(new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' }), `${slugify(title)}.svg`);
  return true;
}

export async function exportPng(nodes: BlockNode[], edges: FlowEdge[], title: string) {
  const built = buildSvg(nodes, edges);
  if (!built) return false;
  // alta resolução: até 4x, limitado ao tamanho máximo seguro de canvas
  const scale = Math.max(1, Math.min(4, 14000 / Math.max(built.width, built.height), Math.sqrt(120_000_000 / (built.width * built.height))));
  const img = new Image();
  const url = URL.createObjectURL(new Blob([built.svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Falha ao renderizar o desenho'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(built.width * scale);
    canvas.height = Math.round(built.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas indisponível');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
    if (!blob) throw new Error('Falha ao gerar PNG');
    download(blob, `${slugify(title)}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
  return true;
}

export async function exportPdf(nodes: BlockNode[], edges: FlowEdge[], title: string) {
  const built = buildSvg(nodes, edges);
  if (!built) return false;
  const [{ jsPDF }, { svg2pdf }] = await Promise.all([import('jspdf'), import('svg2pdf.js')]);

  // Página: A4 ou A3 (orientação conforme o desenho); fluxos muito grandes usam página sob medida.
  const pxToPt = 0.75;
  const landscape = built.width >= built.height;
  const margin = 28;
  const pages: Array<[number, number]> = [
    [841.89, 595.28],
    [1190.55, 841.89],
  ];
  let pageW = 0;
  let pageH = 0;
  let scale = 0;
  for (const [a, b] of pages) {
    const pw = landscape ? a : b;
    const ph = landscape ? b : a;
    const sc = Math.min((pw - margin * 2) / built.width, (ph - margin * 2) / built.height, pxToPt);
    if (sc >= 0.5) {
      pageW = pw;
      pageH = ph;
      scale = sc;
      break;
    }
  }
  if (!scale) {
    scale = pxToPt;
    pageW = built.width * scale + margin * 2;
    pageH = built.height * scale + margin * 2;
  }

  const doc = new jsPDF({ orientation: pageW >= pageH ? 'landscape' : 'portrait', unit: 'pt', format: [pageW, pageH] });
  doc.setProperties({ title: title || DEFAULT_TITLE, creator: 'Legal Flow — Caíque Castro' });

  const holder = document.createElement('div');
  holder.style.cssText = 'position:fixed;left:-99999px;top:0;';
  holder.innerHTML = built.svg;
  document.body.appendChild(holder);
  try {
    const el = holder.querySelector('svg') as SVGSVGElement;
    const w = built.width * scale;
    const h = built.height * scale;
    await svg2pdf(el, doc, { x: (pageW - w) / 2, y: (pageH - h) / 2, width: w, height: h });
  } finally {
    holder.remove();
  }
  doc.save(`${slugify(title)}.pdf`);
  return true;
}

// ── JSON editável ──────────────────────────────────────────────────

export function saveJson(nodes: BlockNode[], edges: FlowEdge[], title: string) {
  const doc: FlowDocument = {
    app: 'legal-flow',
    version: 1,
    title,
    savedAt: new Date().toISOString(),
    nodes: nodes.map((n) => ({
      id: n.id,
      type: 'block',
      position: { x: Math.round(n.position.x * 100) / 100, y: Math.round(n.position.y * 100) / 100 },
      width: nodeSize(n).w,
      height: nodeSize(n).h,
      data: { kind: n.data.kind, label: n.data.label },
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? null,
      targetHandle: e.targetHandle ?? null,
      type: 'flow',
      data: { label: e.data?.label ?? '', tone: e.data?.tone ?? 'neutral' },
    })),
  };
  download(new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' }), `${slugify(title)}.legalflow.json`);
}

export function parseDocument(text: string): { title: string; nodes: BlockNode[]; edges: FlowEdge[] } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('O arquivo não é um JSON válido.');
  }
  const doc = raw as Partial<FlowDocument>;
  if (!doc || doc.app !== 'legal-flow' || !Array.isArray(doc.nodes) || !Array.isArray(doc.edges)) {
    throw new Error('Este arquivo não é um desenho do Legal Flow.');
  }
  const nodes: BlockNode[] = [];
  for (const n of doc.nodes) {
    if (!n || typeof n.id !== 'string' || !isBlockKind(n.data?.kind)) continue;
    const def = LIBRARY[n.data.kind];
    const x = Number(n.position?.x);
    const y = Number(n.position?.y);
    nodes.push({
      id: n.id,
      type: 'block',
      position: { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 },
      width: Math.max(def.minWidth, Number(n.width) || def.width),
      height: Math.max(def.minHeight, Number(n.height) || def.height),
      data: { kind: n.data.kind, label: typeof n.data.label === 'string' ? n.data.label : '' },
    });
  }
  const ids = new Set(nodes.map((n) => n.id));
  const edges: FlowEdge[] = doc.edges
    .filter((e) => e && typeof e.id === 'string' && ids.has(e.source) && ids.has(e.target))
    .map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      sourceHandle: e.sourceHandle ?? 'bottom',
      targetHandle: e.targetHandle ?? 'top',
      type: 'flow',
      data: {
        label: typeof e.data?.label === 'string' ? e.data.label : '',
        tone: e.data?.tone === 'positive' || e.data?.tone === 'negative' ? e.data.tone : 'neutral',
      },
    }));
  return { title: typeof doc.title === 'string' && doc.title.trim() ? doc.title : DEFAULT_TITLE, nodes, edges };
}

export function pickJsonFile(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      resolve(file ? await file.text() : null);
    };
    input.click();
  });
}
