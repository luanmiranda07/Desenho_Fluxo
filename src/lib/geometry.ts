import { Position, getSmoothStepPath } from '@xyflow/react';
import { HANDLE_SIZE, edgeStyle } from '../theme/tokens';

export type Side = 'top' | 'right' | 'bottom' | 'left';

export const SIDE_TO_POSITION: Record<Side, Position> = {
  top: Position.Top,
  right: Position.Right,
  bottom: Position.Bottom,
  left: Position.Left,
};

export function toSide(handle: string | null | undefined, fallback: Side): Side {
  return handle === 'top' || handle === 'right' || handle === 'bottom' || handle === 'left' ? handle : fallback;
}

/** O React Flow entrega a borda externa do ponto de conexão; aqui movemos para a borda do bloco. */
export function insetFromHandle(x: number, y: number, position: Position) {
  const d = HANDLE_SIZE / 2;
  switch (position) {
    case Position.Top:
      return { x, y: y + d };
    case Position.Bottom:
      return { x, y: y - d };
    case Position.Left:
      return { x: x + d, y };
    case Position.Right:
      return { x: x - d, y };
  }
}

/** Ponto médio de um lado do bloco. */
export function sidePoint(x: number, y: number, w: number, h: number, side: Side) {
  switch (side) {
    case 'top':
      return { x: x + w / 2, y };
    case 'bottom':
      return { x: x + w / 2, y: y + h };
    case 'left':
      return { x, y: y + h / 2 };
    case 'right':
      return { x: x + w, y: y + h / 2 };
  }
}

/** Caminho ortogonal da seta + posição do rótulo + ponta da seta. */
export function orthogonalEdge(
  s: { x: number; y: number },
  sourcePosition: Position,
  t: { x: number; y: number },
  targetPosition: Position,
) {
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: s.x,
    sourceY: s.y,
    sourcePosition,
    targetX: t.x,
    targetY: t.y,
    targetPosition,
    borderRadius: edgeStyle.borderRadius,
    offset: edgeStyle.offset,
  });
  return { path, labelX, labelY, arrow: arrowHead(t, targetPosition) };
}

/** Ponta da seta (triângulo cheio) apontando para dentro do bloco de destino. */
export function arrowHead(t: { x: number; y: number }, targetPosition: Position): string {
  const L = edgeStyle.arrowLength;
  const W = edgeStyle.arrowHalfWidth;
  // direção de chegada: para dentro do bloco
  const dir =
    targetPosition === Position.Top
      ? { x: 0, y: 1 }
      : targetPosition === Position.Bottom
        ? { x: 0, y: -1 }
        : targetPosition === Position.Left
          ? { x: 1, y: 0 }
          : { x: -1, y: 0 };
  const bx = t.x - dir.x * L;
  const by = t.y - dir.y * L;
  const px = -dir.y;
  const py = dir.x;
  return `M${t.x} ${t.y} L${bx + px * W} ${by + py * W} L${bx - px * W} ${by - py * W} Z`;
}
