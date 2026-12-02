import { Panel } from '@xyflow/react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  CopyPlus,
  Trash2,
  Type,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useFlow } from '../store/store';
import type { EdgeTone } from '../theme/tokens';
import { edgeLabelColor } from '../theme/tokens';

export default function SelectionToolbar() {
  const selNodes = useFlow((s) => s.nodes.filter((n) => n.selected).length);
  const selEdgeCount = useFlow((s) => s.edges.filter((e) => e.selected).length);
  const firstEdgeId = useFlow((s) => s.edges.find((e) => e.selected)?.id ?? null);
  const tone = useFlow((s) => s.edges.find((e) => e.selected)?.data?.tone ?? 'neutral');
  const st = useFlow.getState;

  if (selNodes === 0 && selEdgeCount === 0) return null;

  const singleEdge = selNodes === 0 && selEdgeCount === 1 && firstEdgeId ? { id: firstEdgeId } : null;

  return (
    <Panel position="top-center" className="lf-seltool">
      {selNodes > 0 && (
        <span className="lf-seltool__count">
          {selNodes} {selNodes === 1 ? 'bloco' : 'blocos'}
        </span>
      )}

      {selNodes >= 2 && (
        <>
          <Btn title="Alinhar à esquerda" onClick={() => st().align('left')}><AlignStartVertical size={16} /></Btn>
          <Btn title="Centralizar horizontalmente" onClick={() => st().align('center')}><AlignCenterVertical size={16} /></Btn>
          <Btn title="Alinhar à direita" onClick={() => st().align('right')}><AlignEndVertical size={16} /></Btn>
          <span className="lf-seltool__sep" />
          <Btn title="Alinhar ao topo" onClick={() => st().align('top')}><AlignStartHorizontal size={16} /></Btn>
          <Btn title="Centralizar verticalmente" onClick={() => st().align('middle')}><AlignCenterHorizontal size={16} /></Btn>
          <Btn title="Alinhar à base" onClick={() => st().align('bottom')}><AlignEndHorizontal size={16} /></Btn>
          <span className="lf-seltool__sep" />
          <Btn title="Distribuir horizontalmente (3+ blocos)" disabled={selNodes < 3} onClick={() => st().distribute('horizontal')}><AlignHorizontalDistributeCenter size={16} /></Btn>
          <Btn title="Distribuir verticalmente (3+ blocos)" disabled={selNodes < 3} onClick={() => st().distribute('vertical')}><AlignVerticalDistributeCenter size={16} /></Btn>
          <span className="lf-seltool__sep" />
        </>
      )}

      {selNodes === 1 && (
        <Btn
          title="Editar texto (duplo clique ou F2)"
          onClick={() => {
            const n = st().nodes.find((x) => x.selected);
            if (n) st().setEditingNode(n.id);
          }}
        >
          <Type size={16} />
        </Btn>
      )}

      {singleEdge && (
        <>
          <span className="lf-seltool__count">Seta</span>
          <Btn title="Editar texto da seta (duplo clique)" onClick={() => st().setEditingEdge(singleEdge.id)}>
            <Type size={16} />
          </Btn>
          <span className="lf-seltool__sep" />
          <ToneBtn tone="neutral" active={tone === 'neutral'} label="Neutro" id={singleEdge.id} />
          <ToneBtn tone="positive" active={tone === 'positive'} label="Positivo" id={singleEdge.id} />
          <ToneBtn tone="negative" active={tone === 'negative'} label="Negativo" id={singleEdge.id} />
          <span className="lf-seltool__sep" />
        </>
      )}

      {selNodes > 0 && (
        <Btn title="Duplicar (Ctrl+D)" onClick={() => st().duplicate()}>
          <CopyPlus size={16} />
        </Btn>
      )}
      <Btn title="Excluir (Delete)" danger onClick={() => st().deleteSelected()}>
        <Trash2 size={16} />
      </Btn>
    </Panel>
  );
}

function Btn({ children, title, onClick, disabled, danger }: { children: ReactNode; title: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button className={`lf-seltool__btn${danger ? ' is-danger' : ''}`} title={title} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function ToneBtn({ tone, active, label, id }: { tone: EdgeTone; active: boolean; label: string; id: string }) {
  return (
    <button
      className={`lf-tone${active ? ' is-active' : ''}`}
      title={`Rótulo ${label.toLowerCase()}`}
      onClick={() => useFlow.getState().setEdgeData(id, { tone })}
    >
      <span className="lf-tone__dot" style={{ background: edgeLabelColor[tone] }} />
      {label}
    </button>
  );
}
