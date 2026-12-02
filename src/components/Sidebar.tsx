import { useReactFlow } from '@xyflow/react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, LIBRARY_LIST } from '../library/library';
import { blockExtent, blockSvg } from '../library/shapes';
import type { BlockDef, BlockKind, Category } from '../library/types';
import { useFlow } from '../store/store';
import Logo from './Logo';

export const DND_TYPE = 'application/x-legal-flow-block';

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState<Record<Category, boolean>>({
    eventos: false,
    atividades: false,
    decisoes: false,
    anotacoes: false,
  });
  const rf = useReactFlow();

  const addAtCenter = (kind: BlockKind, def: BlockDef) => {
    const canvas = document.querySelector('.lf-canvas')?.getBoundingClientRect();
    if (!canvas) return;
    const center = rf.screenToFlowPosition({ x: canvas.left + canvas.width / 2, y: canvas.top + canvas.height / 2 });
    const jitter = (useFlow.getState().nodes.length % 5) * 20;
    useFlow.getState().addBlock(kind, {
      x: Math.round((center.x - def.width / 2 + jitter) / 10) * 10,
      y: Math.round((center.y - def.height / 2 + jitter) / 10) * 10,
    });
  };

  return (
    <aside className="lf-sidebar">
      <div className="lf-sidebar__head">
        <span className="lf-sidebar__title">Biblioteca</span>
        <span className="lf-sidebar__hint">Arraste para o canvas</span>
      </div>

      <div className="lf-sidebar__scroll">
        {CATEGORIES.map((cat) => {
          const items = LIBRARY_LIST.filter((d) => d.category === cat.id);
          const isCollapsed = collapsed[cat.id];
          return (
            <section key={cat.id} className="lf-cat">
              <button
                className="lf-cat__head"
                onClick={() => setCollapsed((c) => ({ ...c, [cat.id]: !c[cat.id] }))}
                aria-expanded={!isCollapsed}
              >
                <ChevronRight size={14} className={isCollapsed ? '' : 'is-open'} />
                <span>{cat.name}</span>
                <span className="lf-cat__count">{items.length}</span>
              </button>
              {!isCollapsed && (
                <div className="lf-cat__grid">
                  {items.map((def) => (
                    <LibraryItem key={def.kind} def={def} onAdd={() => addAtCenter(def.kind, def)} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="lf-sidebar__foot">
        <Logo size={18} />
        <span>Caíque Castro · Sociedade de Advocacia</span>
      </div>
    </aside>
  );
}

function LibraryItem({ def, onAdd }: { def: BlockDef; onAdd: () => void }) {
  // Prévia real do bloco, com a mesma renderização do canvas e da exportação
  const previewLabel = def.kind === 'textbox' ? 'SIGLAS…' : def.kind === 'text' ? 'Observação' : def.defaultLabel;
  const w = def.kind === 'textbox' ? 90 : def.kind === 'legend' ? def.width : def.width;
  const h = def.kind === 'textbox' ? 60 : def.height;
  const ext = blockExtent(def.kind, previewLabel, w, h);
  const pad = 6;
  const vb = `${ext.left - pad} ${ext.top - pad} ${ext.right - ext.left + pad * 2} ${ext.bottom - ext.top + pad * 2}`;

  return (
    <button
      className="lf-item"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DND_TYPE, def.kind);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onClick={onAdd}
      title={`${def.name} — ${def.description}\nArraste para o canvas ou clique para adicionar`}
    >
      <span className="lf-item__preview">
        <svg viewBox={vb} preserveAspectRatio="xMidYMid meet" dangerouslySetInnerHTML={{ __html: blockSvg(def.kind, previewLabel, w, h) }} />
      </span>
      <span className="lf-item__name">{def.name}</span>
    </button>
  );
}
