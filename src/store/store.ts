import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  reconnectEdge,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type XYPosition,
} from '@xyflow/react';
import { create } from 'zustand';
import { LIBRARY } from '../library/library';
import type { BlockKind, BlockNode, FlowEdge, FlowEdgeData } from '../library/types';

type Snapshot = { nodes: BlockNode[]; edges: FlowEdge[] };

export type AlignMode = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';

export type Toast = { id: number; message: string; tone: 'info' | 'error' };

const HISTORY_LIMIT = 150;
const AUTOSAVE_KEY = 'legal-flow:autosave:v1';
export const DEFAULT_TITLE = 'Novo fluxograma';

let idCounter = 0;
export function newId(prefix: string) {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}${idCounter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function nodeSize(n: BlockNode) {
  const def = LIBRARY[n.data.kind];
  return {
    w: n.width ?? n.measured?.width ?? def.width,
    h: n.height ?? n.measured?.height ?? def.height,
  };
}

const clean = (s: Snapshot): Snapshot => ({
  nodes: s.nodes.map(({ selected: _s, dragging: _d, ...n }) => ({ ...n })),
  edges: s.edges.map(({ selected: _s, ...e }) => ({ ...e })),
});

interface State {
  title: string;
  nodes: BlockNode[];
  edges: FlowEdge[];
  past: Snapshot[];
  future: Snapshot[];
  clipboard: Snapshot | null;
  pasteCount: number;
  editingNodeId: string | null;
  editingEdgeId: string | null;
  toasts: Toast[];
  showMinimap: boolean;

  setTitle: (title: string) => void;
  onNodesChange: (changes: NodeChange<BlockNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<FlowEdge>[]) => void;
  onConnect: (c: Connection) => void;
  onReconnect: (old: FlowEdge, c: Connection) => void;

  snapshot: () => void;
  undo: () => void;
  redo: () => void;

  addBlock: (kind: BlockKind, position: XYPosition) => void;
  setNodeLabel: (id: string, label: string) => void;
  setEdgeData: (id: string, data: Partial<FlowEdgeData>) => void;
  setEditingNode: (id: string | null) => void;
  setEditingEdge: (id: string | null) => void;

  selectAll: () => void;
  clearSelection: () => void;
  deleteSelected: () => void;
  copy: () => void;
  paste: () => void;
  duplicate: () => void;
  align: (mode: AlignMode) => void;
  distribute: (axis: 'horizontal' | 'vertical') => void;

  newDiagram: () => void;
  loadDiagram: (title: string, nodes: BlockNode[], edges: FlowEdge[]) => void;

  toast: (message: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  toggleMinimap: () => void;
}

function loadAutosave(): { title: string; nodes: BlockNode[]; edges: FlowEdge[] } | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) return null;
    const nodes = (parsed.nodes as BlockNode[]).filter((n) => n?.data?.kind && n.data.kind in LIBRARY);
    const ids = new Set(nodes.map((n) => n.id));
    const edges = (parsed.edges as FlowEdge[]).filter((e) => ids.has(e.source) && ids.has(e.target));
    return { title: typeof parsed.title === 'string' ? parsed.title : DEFAULT_TITLE, nodes, edges };
  } catch {
    return null;
  }
}

const initial = loadAutosave();

export const useFlow = create<State>((set, get) => ({
  title: initial?.title ?? DEFAULT_TITLE,
  nodes: initial?.nodes ?? [],
  edges: initial?.edges ?? [],
  past: [],
  future: [],
  clipboard: null,
  pasteCount: 0,
  editingNodeId: null,
  editingEdgeId: null,
  toasts: [],
  showMinimap: true,

  setTitle: (title) => set({ title }),

  onNodesChange: (changes) => set({ nodes: applyNodeChanges(changes, get().nodes) }),
  onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (c) => {
    if (c.source === c.target) return;
    get().snapshot();
    const edge: FlowEdge = {
      ...c,
      id: newId('e'),
      type: 'flow',
      data: { label: '', tone: 'neutral' },
    };
    set({ edges: addEdge(edge, get().edges) as FlowEdge[] });
  },

  onReconnect: (old, c) => {
    if (c.source === c.target) return;
    get().snapshot();
    set({ edges: reconnectEdge(old, c, get().edges, { shouldReplaceId: false }) as FlowEdge[] });
  },

  snapshot: () => {
    const { nodes, edges, past } = get();
    const next = [...past, clean({ nodes, edges })];
    if (next.length > HISTORY_LIMIT) next.shift();
    set({ past: next, future: [] });
  },

  undo: () => {
    const { past, future, nodes, edges } = get();
    const prev = past[past.length - 1];
    if (!prev) return;
    set({
      past: past.slice(0, -1),
      future: [clean({ nodes, edges }), ...future],
      nodes: prev.nodes,
      edges: prev.edges,
      editingNodeId: null,
      editingEdgeId: null,
    });
  },

  redo: () => {
    const { past, future, nodes, edges } = get();
    const next = future[0];
    if (!next) return;
    set({
      past: [...past, clean({ nodes, edges })],
      future: future.slice(1),
      nodes: next.nodes,
      edges: next.edges,
      editingNodeId: null,
      editingEdgeId: null,
    });
  },

  addBlock: (kind, position) => {
    const def = LIBRARY[kind];
    get().snapshot();
    const node: BlockNode = {
      id: newId('n'),
      type: 'block',
      position,
      width: def.width,
      height: def.height,
      data: { kind, label: def.defaultLabel },
      selected: true,
    };
    set({
      nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), node],
      edges: get().edges.map((e) => ({ ...e, selected: false })),
    });
  },

  setNodeLabel: (id, label) => {
    const node = get().nodes.find((n) => n.id === id);
    if (!node || node.data.label === label) return;
    get().snapshot();
    set({ nodes: get().nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, label } } : n)) });
  },

  setEdgeData: (id, data) => {
    const edge = get().edges.find((e) => e.id === id);
    if (!edge) return;
    const merged = { ...edge.data, ...data };
    if (merged.label === edge.data?.label && merged.tone === edge.data?.tone) return;
    get().snapshot();
    set({ edges: get().edges.map((e) => (e.id === id ? { ...e, data: merged } : e)) });
  },

  setEditingNode: (id) => set({ editingNodeId: id, editingEdgeId: null }),
  setEditingEdge: (id) => set({ editingEdgeId: id, editingNodeId: null }),

  selectAll: () =>
    set({
      nodes: get().nodes.map((n) => ({ ...n, selected: true })),
      edges: get().edges.map((e) => ({ ...e, selected: true })),
    }),

  clearSelection: () =>
    set({
      nodes: get().nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
      edges: get().edges.map((e) => (e.selected ? { ...e, selected: false } : e)),
    }),

  deleteSelected: () => {
    const { nodes, edges } = get();
    const removed = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
    const anyEdge = edges.some((e) => e.selected);
    if (removed.size === 0 && !anyEdge) return;
    get().snapshot();
    set({
      nodes: nodes.filter((n) => !removed.has(n.id)),
      edges: edges.filter((e) => !e.selected && !removed.has(e.source) && !removed.has(e.target)),
    });
  },

  copy: () => {
    const { nodes, edges } = get();
    const sel = nodes.filter((n) => n.selected);
    if (sel.length === 0) return;
    const ids = new Set(sel.map((n) => n.id));
    set({
      clipboard: clean({
        nodes: sel,
        edges: edges.filter((e) => ids.has(e.source) && ids.has(e.target)),
      }),
      pasteCount: 0,
    });
  },

  paste: () => {
    const { clipboard, pasteCount } = get();
    if (!clipboard || clipboard.nodes.length === 0) return;
    get().snapshot();
    const offset = 30 * (pasteCount + 1);
    const map = new Map<string, string>();
    const newNodes: BlockNode[] = clipboard.nodes.map((n) => {
      const id = newId('n');
      map.set(n.id, id);
      return {
        ...n,
        id,
        position: { x: n.position.x + offset, y: n.position.y + offset },
        data: { ...n.data },
        selected: true,
      };
    });
    const newEdges: FlowEdge[] = clipboard.edges.map((e) => ({
      ...e,
      id: newId('e'),
      source: map.get(e.source)!,
      target: map.get(e.target)!,
      data: { ...e.data },
      selected: false,
    }));
    set({
      nodes: [...get().nodes.map((n) => ({ ...n, selected: false })), ...newNodes],
      edges: [...get().edges.map((e) => ({ ...e, selected: false })), ...newEdges],
      pasteCount: pasteCount + 1,
    });
  },

  duplicate: () => {
    const keep = get().clipboard;
    const keepCount = get().pasteCount;
    get().copy();
    get().paste();
    set({ clipboard: keep, pasteCount: keepCount });
  },

  align: (mode) => {
    const sel = get().nodes.filter((n) => n.selected);
    if (sel.length < 2) return;
    get().snapshot();
    const boxes = sel.map((n) => ({ n, ...nodeSize(n) }));
    const minX = Math.min(...boxes.map((b) => b.n.position.x));
    const maxX = Math.max(...boxes.map((b) => b.n.position.x + b.w));
    const minY = Math.min(...boxes.map((b) => b.n.position.y));
    const maxY = Math.max(...boxes.map((b) => b.n.position.y + b.h));
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const pos = new Map<string, XYPosition>();
    for (const { n, w, h } of boxes) {
      let { x, y } = n.position;
      if (mode === 'left') x = minX;
      if (mode === 'center') x = midX - w / 2;
      if (mode === 'right') x = maxX - w;
      if (mode === 'top') y = minY;
      if (mode === 'middle') y = midY - h / 2;
      if (mode === 'bottom') y = maxY - h;
      pos.set(n.id, { x, y });
    }
    set({ nodes: get().nodes.map((n) => (pos.has(n.id) ? { ...n, position: pos.get(n.id)! } : n)) });
  },

  distribute: (axis) => {
    const sel = get().nodes.filter((n) => n.selected);
    if (sel.length < 3) return;
    get().snapshot();
    const items = sel
      .map((n) => {
        const { w, h } = nodeSize(n);
        return { n, w, h, c: axis === 'horizontal' ? n.position.x + w / 2 : n.position.y + h / 2 };
      })
      .sort((a, b) => a.c - b.c);
    const first = items[0].c;
    const step = (items[items.length - 1].c - first) / (items.length - 1);
    const pos = new Map<string, XYPosition>();
    items.forEach((it, i) => {
      const c = first + step * i;
      pos.set(
        it.n.id,
        axis === 'horizontal' ? { x: c - it.w / 2, y: it.n.position.y } : { x: it.n.position.x, y: c - it.h / 2 },
      );
    });
    set({ nodes: get().nodes.map((n) => (pos.has(n.id) ? { ...n, position: pos.get(n.id)! } : n)) });
  },

  newDiagram: () => {
    get().snapshot();
    set({ title: DEFAULT_TITLE, nodes: [], edges: [], editingNodeId: null, editingEdgeId: null });
  },

  loadDiagram: (title, nodes, edges) => {
    get().snapshot();
    set({ title, nodes, edges, editingNodeId: null, editingEdgeId: null });
  },

  toast: (message, tone = 'info') => {
    const id = Date.now() + Math.random();
    set({ toasts: [...get().toasts, { id, message, tone }] });
    setTimeout(() => get().dismissToast(id), 3200);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
  toggleMinimap: () => set({ showMinimap: !get().showMinimap }),
}));

// ── Autosave (rascunho local no navegador) ────────────────────────
let saveTimer: ReturnType<typeof setTimeout> | undefined;
useFlow.subscribe((state, prev) => {
  if (state.nodes === prev.nodes && state.edges === prev.edges && state.title === prev.title) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const { nodes, edges } = clean({ nodes: state.nodes, edges: state.edges });
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ title: state.title, nodes, edges }));
    } catch {
      /* armazenamento indisponível — ignora */
    }
  }, 500);
});
