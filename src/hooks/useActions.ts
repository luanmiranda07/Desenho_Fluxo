import { useReactFlow } from '@xyflow/react';
import { useCallback, useMemo } from 'react';
import { exportPdf, exportPng, exportSvg, parseDocument, pickJsonFile, saveJson } from '../export/exporters';
import { useFlow } from '../store/store';

/** Ações de arquivo e visualização compartilhadas pelo cabeçalho e pelos atalhos. */
export function useActions() {
  const rf = useReactFlow();

  const fit = useCallback(() => {
    rf.fitView({ padding: 0.15, duration: 300, maxZoom: 1.2 });
  }, [rf]);

  const save = useCallback(() => {
    const { nodes, edges, title, toast } = useFlow.getState();
    saveJson(nodes, edges, title);
    toast('Desenho salvo em arquivo JSON.');
  }, []);

  const open = useCallback(async () => {
    const text = await pickJsonFile();
    if (text == null) return;
    const st = useFlow.getState();
    try {
      const doc = parseDocument(text);
      st.loadDiagram(doc.title, doc.nodes, doc.edges);
      st.toast(`"${doc.title}" aberto.`);
      setTimeout(() => rf.fitView({ padding: 0.15, duration: 300, maxZoom: 1.2 }), 60);
    } catch (err) {
      st.toast(err instanceof Error ? err.message : 'Não foi possível abrir o arquivo.', 'error');
    }
  }, [rf]);

  const doExport = useCallback(async (format: 'pdf' | 'png' | 'svg') => {
    const { nodes, edges, title, toast } = useFlow.getState();
    if (nodes.length === 0) {
      toast('Adicione blocos antes de exportar.', 'error');
      return;
    }
    try {
      if (format === 'svg') exportSvg(nodes, edges, title);
      if (format === 'png') await exportPng(nodes, edges, title);
      if (format === 'pdf') await exportPdf(nodes, edges, title);
      toast(`Exportado em ${format.toUpperCase()}.`);
    } catch (err) {
      console.error(err);
      toast('Falha ao exportar o desenho.', 'error');
    }
  }, []);

  return useMemo(() => ({ fit, save, open, doExport }), [fit, save, open, doExport]);
}
