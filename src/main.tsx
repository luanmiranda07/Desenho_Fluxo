import React from 'react';
import ReactDOM from 'react-dom/client';
import '@xyflow/react/dist/base.css';
// Fontes da marca embutidas no arquivo (funcionam offline)
import '@fontsource/bodoni-moda/latin-700.css';
import '@fontsource/montserrat/latin-500.css';
import './styles.css';
import App from './App';
import { useFlow } from './store/store';

// acesso ao estado apenas em desenvolvimento (testes)
if (import.meta.env.DEV) (window as unknown as { __lf: typeof useFlow }).__lf = useFlow;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
