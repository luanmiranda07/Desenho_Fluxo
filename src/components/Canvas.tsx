import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  SelectionMode,
  useReactFlow,
  type Connection,
  type Edge,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react';
import { MousePointerClick, PenLine, Spline, Download } from 'lucide-react';
import { useCallback } from 'react';
import FlowEdgeView from '../edges/FlowEdgeView';
import { LIBRARY, isBlockKind } from '../library/library';
import type { BlockNode, FlowEdge } from '../library/types';
import BlockNodeView from '../nodes/BlockNodeView';
import { useFlow } from '../store/store';
import { ui } from '../theme/tokens';
import { DND_TYPE } from './Sidebar';
import SelectionToolbar from './SelectionToolbar';
import ZoomControls from './ZoomControls';

const nodeTypes: NodeTypes = { block: BlockNodeView };
const edgeTypes: EdgeTypes = { flow: FlowEdgeView };

const isValidConnection = (c: Connection | Edge) => c.source !== c.target;

export default function Canvas() {
  const nodes = useFlow((s) => s.nodes);
  const edges = useFlow((s) => s.edges);
  const onNodesChange = useFlow((s) => s.onNodesChange);
  const onEdgesChange = useFlow((s) => s.onEdgesChange);
  const onConnect = useFlow((s) => s.onConnect);
  const onReconnect = useFlow((s) => s.onReconnect);
  const snapshot = useFlow((s) => s.snapshot);
  const showMinimap = useFlow((s) => s.showMinimap);
  const rf = useReactFlow();

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const kind = e.dataTransfer.getData(DND_TYPE);
      if (!isBlockKind(kind)) return;
      const def = LIBRARY[kind];
      const p = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
      useFlow.getState().addBlock(kind, {
        x: Math.round((p.x - def.width / 2) / 10) * 10,
        y: Math.round((p.y - def.height / 2) / 10) * 10,
      });
    },
    [rf],
  );

  return (
    <div className="lf-canvas" onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }} onDrop={onDrop}>
      <ReactFlow<BlockNode, FlowEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onReconnect={onReconnect}
        onReconnectStart={() => undefined}
        isValidConnection={isValidConnection}
        connectionMode={ConnectionMode.Loose}
        connectionRadius={28}
        connectionLineType={ConnectionLineType.Step}
        connectionLineStyle={{ stroke: ui.teal, strokeWidth: 1.6, strokeDasharray: '5 4' }}
        defaultEdgeOptions={{ type: 'flow' }}
        snapToGrid
        snapGrid={[10, 10]}
        selectionOnDrag
        selectionMode={SelectionMode.Partial}
        panOnDrag={[1, 2]}
        panActivationKeyCode="Space"
        multiSelectionKeyCode={['Shift', 'Control', 'Meta']}
        deleteKeyCode={['Delete', 'Backspace']}
        onBeforeDelete={async () => {
          snapshot();
          return true;
        }}
        onNodeDragStart={() => snapshot()}
        onSelectionDragStart={() => snapshot()}
        onNodeDoubleClick={(_, node) => useFlow.getState().setEditingNode(node.id)}
        onEdgeDoubleClick={(_, edge) => useFlow.getState().setEditingEdge(edge.id)}
        onPaneContextMenu={(e) => e.preventDefault()}
        zoomOnDoubleClick={false}
        minZoom={0.1}
        maxZoom={3}
        defaultViewport={{ x: 80, y: 60, zoom: 1 }}
        proOptions={{ hideAttribution: true }}
        elevateEdgesOnSelect
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1.3} color={ui.grid} bgColor={ui.canvas} />
        {showMinimap && nodes.length > 0 && (
          <MiniMap<BlockNode>
            position="bottom-right"
            pannable
            zoomable
            nodeColor={(n) => LIBRARY[n.data.kind].swatch}
            nodeStrokeColor="#9AA0A6"
            nodeStrokeWidth={2}
            maskColor="rgba(16,20,25,0.06)"
            className="lf-minimap"
            ariaLabel="Minimapa"
          />
        )}
        <ZoomControls />
        <SelectionToolbar />
      </ReactFlow>

      {nodes.length === 0 && <EmptyState />}
      <Toasts />
    </div>
  );
}

function EmptyState() {
  const steps = [
    { icon: <MousePointerClick size={18} />, label: 'Arrastar' },
    { icon: <PenLine size={18} />, label: 'Escrever' },
    { icon: <Spline size={18} />, label: 'Conectar' },
    { icon: <Download size={18} />, label: 'Exportar' },
  ];
  return (
    <div className="lf-empty">
      <h3>Comece seu fluxograma</h3>
      <p>Arraste um bloco da biblioteca à esquerda para esta área.</p>
      <ol className="lf-empty__steps">
        {steps.map((s, i) => (
          <li key={s.label}>
            <span className="lf-empty__icon">{s.icon}</span>
            <span>{s.label}</span>
            {i < steps.length - 1 && <span className="lf-empty__arrow">→</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Toasts() {
  const toasts = useFlow((s) => s.toasts);
  return (
    <div className="lf-toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`lf-toast lf-toast--${t.tone}`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}
