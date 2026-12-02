import { blockFont, palette } from '../theme/tokens';
import type { BlockDef, BlockKind, Category } from './types';

const ACT = { width: 100, height: 70, minWidth: 50, minHeight: 34 };
const EVT = { width: 36, height: 36, minWidth: 24, minHeight: 24 };
const GTW = { width: 44, height: 44, minWidth: 30, minHeight: 30 };

export const SIGLAS_TEXT = `SIGLA DOS AGENDAMENTOS:

PCA - CONTATO INICIAL
RCO - REUNIÃO COM CLIENTE ONLINE
RCP - REUNIÃO COM CLIENTE PRESENCIAL
CNN - CONTRATO C/ CLIENTE NOVOS NEGÓCIOS
TDIST - TRATAR DISTRATO
INSS - CLIENTES AFASTADOS/COM PERÍCIA MARCADA
RDDA - RECEBIMENTO DE DOCUMENTAÇÃO
PET - PETIÇÃO INICIAL
ABP - ACOMPANHAR BENEFÍCIO PREVIDENCIÁRIO

SIGLAS DE ANDAMENTOS:

CLIF - CLIENTE FECHADO
DDE - DATA DE ENTRADA
CLINF - CLIENTE NÃO FECHADO
IG - INSTAGRAM
IC - INDICAÇÃO CARTEIRA
IIG - INDICAÇÃO INTERNA GESTÃO
IID - INDICAÇÃO INTERNA DIRETORIA
TRPA - TRÁFEGO PAGO - META ADS
II - INDICAÇÃO INTERNA
SIT - SITE
FB - FACEBOOK
DIST - DISTRATO
PCAN - PASTA CANCELADA`;

export const LEGEND_ITEMS = [
  { label: 'EVENTO PRINCIPAL', ...palette.green },
  { label: 'TAREFA DO EVENTO', ...palette.blue },
  { label: 'PROPOSTA DE NOVO EVENTO', ...palette.orange },
  { label: 'ANDAMENTOS', ...palette.white },
];

const defs: BlockDef[] = [
  // ── Eventos ─────────────────────────────────────────────
  {
    kind: 'event-start', name: 'Início', description: 'Evento de início do fluxo',
    category: 'eventos', shape: 'circle', ...EVT, defaultLabel: 'PCA',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: palette.green.fill,
  },
  {
    kind: 'event-end', name: 'Fim', description: 'Encerramento do fluxo',
    category: 'eventos', shape: 'circle', ...EVT, defaultLabel: '',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: '#1A1A1A',
  },
  {
    kind: 'event-forward', name: 'Fim c/ encaminhamento', description: 'Encerra e encaminha para outro fluxo',
    category: 'eventos', shape: 'circle', ...EVT, defaultLabel: '',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: '#FFFFFF',
  },
  {
    kind: 'event-escalation', name: 'Avaliar não cumprimento', description: 'Evento intermediário de avaliação',
    category: 'eventos', shape: 'circle', ...EVT, width: 30, height: 30, defaultLabel: '',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: palette.blue.fill,
  },
  // ── Atividades ──────────────────────────────────────────
  {
    kind: 'main', name: 'Evento principal', description: 'PET, ABP, RDDA…',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'PET',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.green.fill,
  },
  {
    kind: 'task', name: 'Tarefa do evento', description: 'Tarefa a cumprir',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'CUMPRIR TAREFA',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.blue.fill,
  },
  {
    kind: 'task-user', name: 'Tarefa c/ responsável', description: 'Tarefa atribuída a um usuário',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'CUMPRIR TAREFA',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.blue.fill,
  },
  {
    kind: 'proposal', name: 'Proposta de novo evento', description: 'RCO, RCP, CNN, TDIST…',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'RCO',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.orange.fill,
  },
  {
    kind: 'proposal-timer', name: 'Proposta c/ agendamento', description: 'Proposta com prazo agendado',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'CNN',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.orange.fill,
  },
  {
    kind: 'progress', name: 'Andamento', description: 'CLINF, CLIF, DDE, IG…',
    category: 'atividades', shape: 'rect', ...ACT, defaultLabel: 'CLINF',
    labelPosition: 'inside', keepAspect: false, uppercase: true, fontSize: blockFont.size, swatch: palette.white.fill,
  },
  // ── Decisões ────────────────────────────────────────────
  {
    kind: 'gateway-exclusive', name: 'Decisão exclusiva', description: 'Apenas um caminho segue',
    category: 'decisoes', shape: 'diamond', ...GTW, defaultLabel: '',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: palette.gateway.fill,
  },
  {
    kind: 'gateway-inclusive', name: 'Decisão condicional', description: 'Segue conforme a condição',
    category: 'decisoes', shape: 'diamond', ...GTW, defaultLabel: '',
    labelPosition: 'below', keepAspect: true, uppercase: true, fontSize: blockFont.smallSize, swatch: palette.gateway.fill,
  },
  // ── Anotações ───────────────────────────────────────────
  {
    kind: 'legend', name: 'Legenda', description: 'Legenda padrão de cores',
    category: 'anotacoes', shape: 'legend', width: 200, height: 104, minWidth: 200, minHeight: 104, defaultLabel: 'LEGENDA',
    labelPosition: 'none', keepAspect: false, uppercase: true, fontSize: blockFont.smallSize, swatch: '#FFFFFF',
  },
  {
    kind: 'textbox', name: 'Quadro de siglas', description: 'Quadro com borda dupla',
    category: 'anotacoes', shape: 'textbox', width: 300, height: 440, minWidth: 80, minHeight: 40, defaultLabel: SIGLAS_TEXT,
    labelPosition: 'inside', keepAspect: false, uppercase: false, fontSize: blockFont.smallSize, swatch: '#FFFFFF',
  },
  {
    kind: 'text', name: 'Texto livre', description: 'Observação sem borda',
    category: 'anotacoes', shape: 'text', width: 160, height: 40, minWidth: 40, minHeight: 20, defaultLabel: 'Observação',
    labelPosition: 'inside', keepAspect: false, uppercase: false, fontSize: blockFont.size, swatch: '#FFFFFF',
  },
];

export const LIBRARY: Record<BlockKind, BlockDef> = Object.fromEntries(defs.map((d) => [d.kind, d])) as Record<
  BlockKind,
  BlockDef
>;

export const LIBRARY_LIST = defs;

export const CATEGORIES: Array<{ id: Category; name: string }> = [
  { id: 'eventos', name: 'Eventos' },
  { id: 'atividades', name: 'Atividades' },
  { id: 'decisoes', name: 'Decisões' },
  { id: 'anotacoes', name: 'Anotações' },
];

export function isBlockKind(value: unknown): value is BlockKind {
  return typeof value === 'string' && value in LIBRARY;
}
