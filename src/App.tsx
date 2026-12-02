import { ReactFlowProvider } from '@xyflow/react';
import Canvas from './components/Canvas';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import { useShortcuts } from './hooks/useShortcuts';

function Shell() {
  useShortcuts();
  return (
    <div className="lf-app">
      <Header />
      <div className="lf-body">
        <Sidebar />
        <Canvas />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Shell />
    </ReactFlowProvider>
  );
}
