import type { Edge, Node } from '@xyflow/react';
import type { EdgeTone } from '../theme/tokens';

export type BlockKind =
  | 'event-start'
  | 'event-end'
  | 'event-forward'
  | 'event-escalation'
  | 'main'
  | 'task'
  | 'task-user'
  | 'proposal'
  | 'proposal-timer'
  | 'progress'
  | 'gateway-exclusive'
  | 'gateway-inclusive'
  | 'legend'
  | 'textbox'
  | 'text';

export type BlockData = {
  kind: BlockKind;
  label: string;
};

export type BlockNode = Node<BlockData, 'block'>;

export type FlowEdgeData = {
  label?: string;
  tone?: EdgeTone;
};

export type FlowEdge = Edge<FlowEdgeData, 'flow'>;

export type Category = 'eventos' | 'atividades' | 'decisoes' | 'anotacoes';

export type ShapeType = 'rect' | 'circle' | 'diamond' | 'legend' | 'textbox' | 'text';

export interface BlockDef {
  kind: BlockKind;
  name: string;
  description: string;
  category: Category;
  shape: ShapeType;
  width: number;
  height: number;
  minWidth: number;
  minHeight: number;
  defaultLabel: string;
  /** 'inside' = texto dentro do bloco; 'below' = texto abaixo (eventos e decisões); 'none' = sem texto editável */
  labelPosition: 'inside' | 'below' | 'none';
  keepAspect: boolean;
  uppercase: boolean;
  fontSize: number;
  /** Cor usada no minimapa e na prévia */
  swatch: string;
}

/** Documento salvo em JSON. */
export interface FlowDocument {
  app: 'legal-flow';
  version: 1;
  title: string;
  savedAt: string;
  nodes: Array<Pick<BlockNode, 'id' | 'type' | 'position' | 'width' | 'height' | 'data'>>;
  edges: Array<Pick<FlowEdge, 'id' | 'source' | 'target' | 'sourceHandle' | 'targetHandle' | 'type' | 'data'>>;
}
