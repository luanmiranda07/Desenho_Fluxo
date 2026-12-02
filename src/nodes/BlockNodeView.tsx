import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { LIBRARY } from '../library/library';
import { BELOW_LABEL_WIDTH, INSIDE_PADDING, shapeSvg } from '../library/shapes';
import type { BlockNode } from '../library/types';
import { useFlow } from '../store/store';
import { blockFont, ui } from '../theme/tokens';

const SIDES: Array<{ id: string; position: Position }> = [
  { id: 'top', position: Position.Top },
  { id: 'right', position: Position.Right },
  { id: 'bottom', position: Position.Bottom },
  { id: 'left', position: Position.Left },
];

function BlockNodeView({ id, data, selected, width, height }: NodeProps<BlockNode>) {
  const def = LIBRARY[data.kind];
  const w = width ?? def.width;
  const h = height ?? def.height;
  const editing = useFlow((s) => s.editingNodeId === id);
  const snapshot = useFlow((s) => s.snapshot);

  const svg = shapeSvg(data.kind, w, h);
  const multiline = def.shape === 'textbox' || def.shape === 'text';

  const labelStyle: React.CSSProperties = {
    fontFamily: blockFont.family,
    fontSize: def.fontSize,
    lineHeight: blockFont.lineHeight,
    color: blockFont.color,
    textTransform: def.uppercase ? 'uppercase' : 'none',
  };

  return (
    <div className={`lf-node lf-node--${def.shape}${selected ? ' is-selected' : ''}`} style={{ width: w, height: h }}>
      <NodeResizer
        isVisible={selected && !editing && def.kind !== 'legend'}
        minWidth={def.minWidth}
        minHeight={def.minHeight}
        keepAspectRatio={def.keepAspect}
        color={ui.gold}
        handleClassName="lf-resize-handle"
        lineClassName="lf-resize-line"
        onResizeStart={snapshot}
      />

      <svg className="lf-node__shape" width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="visible"
        dangerouslySetInnerHTML={{ __html: svg }} />

      {def.labelPosition === 'inside' && (
        <div
          className={`lf-node__label${multiline ? ' is-multiline' : ''}`}
          style={{ ...labelStyle, padding: def.shape === 'text' ? 2 : INSIDE_PADDING }}
        >
          {editing ? (
            <LabelEditor id={id} value={data.label} multiline={multiline} />
          ) : (
            <span>{data.label}</span>
          )}
        </div>
      )}

      {def.labelPosition === 'below' && (editing || data.label) && (
        <div className="lf-node__below" style={{ ...labelStyle, width: BELOW_LABEL_WIDTH, left: w / 2 - BELOW_LABEL_WIDTH / 2 }}>
          {editing ? <LabelEditor id={id} value={data.label} multiline={false} /> : <span>{data.label}</span>}
        </div>
      )}

      {SIDES.map((s) => (
        <Handle key={s.id} id={s.id} type="source" position={s.position} className="lf-handle" />
      ))}
    </div>
  );
}

function LabelEditor({ id, value, multiline }: { id: string; value: string; multiline: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const setNodeLabel = useFlow((s) => s.setNodeLabel);
  const setEditingNode = useFlow((s) => s.setEditingNode);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerText = value;
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = (save: boolean) => {
    if (done.current) return;
    done.current = true;
    if (save && ref.current) {
      const text = ref.current.innerText.replace(/ /g, ' ').replace(/\n+$/, '');
      setNodeLabel(id, text);
    }
    setEditingNode(null);
  };

  useEffect(() => {
    done.current = false;
    return () => void (done.current = true);
  }, []);

  return (
    <div
      ref={ref}
      className="lf-editor nodrag nopan nowheel nokey"
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      onBlur={() => commit(true)}
      onMouseDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          commit(false);
        } else if (e.key === 'Enter' && (multiline ? e.ctrlKey || e.metaKey : !e.shiftKey)) {
          e.preventDefault();
          commit(true);
        }
      }}
    />
  );
}

export default memo(BlockNodeView);
