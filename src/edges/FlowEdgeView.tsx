import { BaseEdge, EdgeLabelRenderer, type EdgeProps } from '@xyflow/react';
import { memo, useLayoutEffect, useRef } from 'react';
import { insetFromHandle, orthogonalEdge } from '../lib/geometry';
import type { FlowEdge } from '../library/types';
import { useFlow } from '../store/store';
import { edgeLabelColor, edgeStyle } from '../theme/tokens';

function FlowEdgeView(props: EdgeProps<FlowEdge>) {
  const { id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, selected } = props;
  const editing = useFlow((s) => s.editingEdgeId === id);

  const s = insetFromHandle(sourceX, sourceY, sourcePosition);
  const t = insetFromHandle(targetX, targetY, targetPosition);
  const { path, labelX, labelY, arrow } = orthogonalEdge(s, sourcePosition, t, targetPosition);

  const color = selected ? edgeStyle.selected : edgeStyle.stroke;
  const label = data?.label ?? '';
  const tone = data?.tone ?? 'neutral';

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        interactionWidth={18}
        style={{ stroke: color, strokeWidth: selected ? 1.8 : edgeStyle.strokeWidth, fill: 'none' }}
      />
      <path d={arrow} fill={color} stroke={color} strokeWidth={0.5} strokeLinejoin="round" />
      {(label || editing) && (
        <EdgeLabelRenderer>
          <div
            className={`lf-edge-label nodrag nopan${selected ? ' is-selected' : ''}`}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              color: edgeLabelColor[tone],
            }}
            onDoubleClick={() => useFlow.getState().setEditingEdge(id)}
          >
            {editing ? <EdgeLabelEditor id={id} value={label} /> : label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

function EdgeLabelEditor({ id, value }: { id: string; value: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  useLayoutEffect(() => {
    ref.current?.focus();
    ref.current?.select();
  }, []);

  const commit = (save: boolean) => {
    if (done.current) return;
    done.current = true;
    const st = useFlow.getState();
    if (save && ref.current) st.setEdgeData(id, { label: ref.current.value.trim() });
    st.setEditingEdge(null);
  };

  return (
    <input
      ref={ref}
      className="lf-edge-input nodrag nopan nokey"
      defaultValue={value}
      placeholder="Texto da seta"
      size={Math.max(10, value.length + 2)}
      onBlur={() => commit(true)}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Enter') commit(true);
        if (e.key === 'Escape') commit(false);
      }}
    />
  );
}

export default memo(FlowEdgeView);
