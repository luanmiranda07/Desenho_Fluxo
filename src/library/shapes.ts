/**
 * Desenho vetorial (SVG) de cada bloco.
 * As mesmas funções são usadas no canvas, nas prévias da biblioteca e na exportação,
 * garantindo que o que se vê é exatamente o que se exporta.
 */
import { blockFont, palette } from '../theme/tokens';
import { LEGEND_ITEMS, LIBRARY } from './library';
import type { BlockDef, BlockKind } from './types';

const SW = 1.25; // espessura padrão de borda

export function esc(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function rectPath(w: number, h: number, fill: string, stroke: string, radius = 7) {
  const r = Math.min(radius, w / 4, h / 4);
  const i = SW / 2;
  return `<rect x="${i}" y="${i}" width="${w - SW}" height="${h - SW}" rx="${r}" ry="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${SW}"/>`;
}

function userIcon(x: number, y: number) {
  const c = palette.gateway.mark;
  return `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
<circle cx="7" cy="5" r="3" fill="#FFFFFF"/>
<path d="M1.5 14.5c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5z" fill="#FFFFFF"/>
</g>`;
}

/** Selo de agendamento (evento de tempo acoplado ao bloco). */
function timerBadge(cx: number, cy: number) {
  const k = palette.ink;
  return `<g>
<circle cx="${cx}" cy="${cy}" r="9.5" fill="#FFFFFF" stroke="${k}" stroke-width="1" stroke-dasharray="2.2 1.6"/>
<circle cx="${cx}" cy="${cy}" r="7.2" fill="#FFFFFF" stroke="${k}" stroke-width="0.9"/>
<rect x="${cx - 4}" y="${cy - 3.4}" width="8" height="7.4" rx="1" fill="#FFFFFF" stroke="${k}" stroke-width="0.9"/>
<rect x="${cx - 4}" y="${cy - 3.4}" width="8" height="2.2" fill="${k}"/>
<line x1="${cx - 2}" y1="${cy - 4.8}" x2="${cx - 2}" y2="${cy - 2.6}" stroke="${k}" stroke-width="0.9"/>
<line x1="${cx + 2}" y1="${cy - 4.8}" x2="${cx + 2}" y2="${cy - 2.6}" stroke="${k}" stroke-width="0.9"/>
<line x1="${cx - 2.4}" y1="${cy + 1}" x2="${cx + 2.4}" y2="${cy + 1}" stroke="${k}" stroke-width="0.6"/>
<line x1="${cx - 2.4}" y1="${cy + 2.6}" x2="${cx + 2.4}" y2="${cy + 2.6}" stroke="${k}" stroke-width="0.6"/>
</g>`;
}

/** Forma do bloco, sem o texto editável. Coordenadas locais (0,0)–(w,h). */
export function shapeSvg(kind: BlockKind, w: number, h: number): string {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2;

  switch (kind) {
    case 'event-start':
      return `<circle cx="${cx}" cy="${cy}" r="${r - 1}" fill="${palette.green.fill}" stroke="${palette.green.stroke}" stroke-width="1.5"/>`;

    case 'event-end':
      return `<circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="3"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="${palette.ink}"/>`;

    case 'event-forward': {
      const s = r * 0.55;
      return `<circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="3"/>
<path d="M${cx} ${cy - s} L${cx + s * 0.75} ${cy + s * 0.8} L${cx} ${cy + s * 0.25} L${cx - s * 0.75} ${cy + s * 0.8} Z" fill="${palette.ink}"/>`;
    }

    case 'event-escalation': {
      const s = r * 0.5;
      const m = palette.gateway.mark;
      return `<circle cx="${cx}" cy="${cy}" r="${r - 0.8}" fill="${palette.blue.fill}" stroke="${palette.gateway.stroke}" stroke-width="1.3"/>
<circle cx="${cx}" cy="${cy}" r="${r - 3.6}" fill="${palette.blue.fill}" stroke="${palette.gateway.stroke}" stroke-width="1"/>
<path d="M${cx} ${cy - s} L${cx + s * 0.8} ${cy + s * 0.65} L${cx} ${cy + s * 0.2} L${cx - s * 0.8} ${cy + s * 0.65} Z" fill="${m}"/>`;
    }

    case 'gateway-exclusive':
    case 'gateway-inclusive': {
      const i = 1;
      const diamond = `<path d="M${cx} ${i} L${w - i} ${cy} L${cx} ${h - i} L${i} ${cy} Z" fill="${palette.gateway.fill}" stroke="${palette.gateway.stroke}" stroke-width="1.3" stroke-linejoin="round"/>`;
      const m = palette.gateway.mark;
      if (kind === 'gateway-exclusive') {
        const s = Math.min(w, h) * 0.17;
        return `${diamond}
<path d="M${cx - s} ${cy - s} L${cx + s} ${cy + s} M${cx + s} ${cy - s} L${cx - s} ${cy + s}" stroke="${m}" stroke-width="${Math.max(2.4, s * 0.55)}" stroke-linecap="round"/>`;
      }
      const s = Math.min(w, h) * 0.2;
      return `${diamond}
<circle cx="${cx}" cy="${cy}" r="${s}" fill="none" stroke="${m}" stroke-width="2"/>`;
    }

    case 'main':
      return rectPath(w, h, palette.green.fill, palette.green.stroke);
    case 'task':
      return rectPath(w, h, palette.blue.fill, palette.blue.stroke);
    case 'task-user':
      return rectPath(w, h, palette.blue.fill, palette.blue.stroke) + userIcon(5, 4);
    case 'proposal':
      return rectPath(w, h, palette.orange.fill, palette.orange.stroke);
    case 'proposal-timer':
      return rectPath(w, h, palette.orange.fill, palette.orange.stroke) + timerBadge(w - 2, 4);
    case 'progress':
      return rectPath(w, h, palette.white.fill, palette.white.stroke, 3);

    case 'legend':
    case 'textbox':
      return `<rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" fill="#FFFFFF" stroke="${palette.ink}" stroke-width="1.5"/>
<rect x="4" y="4" width="${w - 8}" height="${h - 8}" fill="none" stroke="${palette.ink}" stroke-width="0.8"/>`
        + (kind === 'legend' ? legendContent(w) : '');

    case 'text':
      return '';
  }
}

function legendContent(w: number): string {
  const f = blockFont.family;
  let out = `<text x="${w / 2}" y="21" text-anchor="middle" font-family="${f}" font-size="9.5" font-weight="bold" fill="${palette.ink}">LEGENDA</text>`;
  const x0 = 34;
  LEGEND_ITEMS.forEach((item, i) => {
    const y = 34 + i * 16;
    out += `<rect x="${x0}" y="${y}" width="11" height="11" rx="2" fill="${item.fill}" stroke="${item.stroke}" stroke-width="1"/>`;
    out += `<text x="${x0 + 18}" y="${y + 9}" font-family="${f}" font-size="9" fill="${palette.ink}">${esc(item.label)}</text>`;
  });
  return out;
}

// ── Texto ────────────────────────────────────────────────────────

let measureCtx: CanvasRenderingContext2D | null = null;
function measure(text: string, fontSize: number, bold = false): number {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  if (!measureCtx) return text.length * fontSize * 0.6;
  measureCtx.font = `${bold ? 'bold ' : ''}${fontSize}px Arial, Helvetica, sans-serif`;
  return measureCtx.measureText(text).width;
}

/** Quebra o texto em linhas que caibam na largura indicada (respeita quebras manuais). */
export function wrapText(text: string, fontSize: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    if (paragraph.trim() === '') {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = current ? `${current} ${word}` : word;
      if (measure(candidate, fontSize) <= maxWidth) {
        current = candidate;
        continue;
      }
      if (current) lines.push(current);
      // palavra maior que a largura: quebra por caractere
      if (measure(word, fontSize) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (measure(chunk + ch, fontSize) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else chunk += ch;
        }
        current = chunk;
      } else current = word;
    }
    lines.push(current);
  }
  return lines;
}

export const INSIDE_PADDING = 8;
export const BELOW_LABEL_WIDTH = 130;

export function displayLabel(def: BlockDef, label: string) {
  return def.uppercase ? label.toUpperCase() : label;
}

/** Texto do bloco como elementos <text>, em coordenadas locais. */
export function labelSvg(def: BlockDef, label: string, w: number, h: number): string {
  if (def.labelPosition === 'none' || !label.trim()) return '';
  const text = displayLabel(def, label);
  const fs = def.fontSize;
  const lh = fs * blockFont.lineHeight;
  const common = `font-family="${blockFont.family}" font-size="${fs}" fill="${blockFont.color}" text-anchor="middle"`;

  if (def.labelPosition === 'below') {
    const lines = wrapText(text, fs, BELOW_LABEL_WIDTH);
    return lines
      .map((ln, i) => `<text x="${w / 2}" y="${h + 4 + fs * 0.92 + i * lh}" ${common}>${esc(ln)}</text>`)
      .join('');
  }

  const pad = def.shape === 'text' ? 2 : INSIDE_PADDING;
  const lines = wrapText(text, fs, Math.max(10, w - pad * 2));
  const blockH = lines.length * lh;
  const top = h / 2 - blockH / 2;
  return lines
    .map((ln, i) => `<text x="${w / 2}" y="${top + i * lh + fs * 0.9}" ${common}>${esc(ln)}</text>`)
    .join('');
}

/** Bloco completo (forma + texto) — usado na exportação e nas prévias. */
export function blockSvg(kind: BlockKind, label: string, w: number, h: number): string {
  const def = LIBRARY[kind];
  return shapeSvg(kind, w, h) + labelSvg(def, label, w, h);
}

/** Área ocupada pelo bloco incluindo selos e texto externo (para cálculo dos limites de exportação). */
export function blockExtent(kind: BlockKind, label: string, w: number, h: number) {
  const def = LIBRARY[kind];
  let top = 0;
  let right = w;
  let left = 0;
  let bottom = h;
  if (kind === 'proposal-timer') {
    top = -7;
    right = w + 8;
  }
  if (def.labelPosition === 'below' && label.trim()) {
    const lines = wrapText(displayLabel(def, label), def.fontSize, BELOW_LABEL_WIDTH);
    bottom = h + 6 + lines.length * def.fontSize * blockFont.lineHeight;
    const lw = Math.max(...lines.map((l) => measure(l, def.fontSize)));
    left = Math.min(0, w / 2 - lw / 2);
    right = Math.max(right, w / 2 + lw / 2);
  }
  return { left, top, right, bottom };
}
