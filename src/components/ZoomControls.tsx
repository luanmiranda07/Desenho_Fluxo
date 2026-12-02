import { Panel, useReactFlow, useViewport } from '@xyflow/react';
import { Focus, Map as MapIcon, Minus, Plus } from 'lucide-react';
import { useFlow } from '../store/store';

export default function ZoomControls() {
  const { zoom } = useViewport();
  const rf = useReactFlow();
  const showMinimap = useFlow((s) => s.showMinimap);

  return (
    <Panel position="bottom-left" className="lf-zoom">
      <button onClick={() => rf.zoomOut({ duration: 200 })} title="Diminuir zoom">
        <Minus size={16} />
      </button>
      <button className="lf-zoom__value" onClick={() => rf.zoomTo(1, { duration: 200 })} title="Zoom 100%">
        {Math.round(zoom * 100)}%
      </button>
      <button onClick={() => rf.zoomIn({ duration: 200 })} title="Aumentar zoom">
        <Plus size={16} />
      </button>
      <span className="lf-zoom__sep" />
      <button onClick={() => rf.fitView({ padding: 0.15, duration: 300, maxZoom: 1.2 })} title="Centralizar desenho (Shift+1)">
        <Focus size={16} />
      </button>
      <button
        className={showMinimap ? 'is-active' : ''}
        onClick={() => useFlow.getState().toggleMinimap()}
        title={showMinimap ? 'Ocultar minimapa' : 'Mostrar minimapa'}
      >
        <MapIcon size={16} />
      </button>
    </Panel>
  );
}
