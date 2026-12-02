import { useEffect } from 'react';
import { useFlow } from '../store/store';
import { useActions } from './useActions';

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return el.isContentEditable || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT';
}

export function useShortcuts() {
  const { fit, save, open } = useActions();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      // Salvar e abrir funcionam mesmo durante a digitação
      if (mod && key === 's') {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        save();
        return;
      }
      if (mod && key === 'o') {
        e.preventDefault();
        open();
        return;
      }
      if (isTyping(e.target)) return;

      const st = useFlow.getState();
      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        st.undo();
      } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
        e.preventDefault();
        st.redo();
      } else if (mod && key === 'c') {
        st.copy();
      } else if (mod && key === 'v') {
        e.preventDefault();
        st.paste();
      } else if (mod && key === 'd') {
        e.preventDefault();
        st.duplicate();
      } else if (mod && key === 'a') {
        e.preventDefault();
        st.selectAll();
      } else if (e.shiftKey && (e.code === 'Digit1' || key === '!')) {
        e.preventDefault();
        fit();
      } else if (key === 'escape') {
        st.clearSelection();
      } else if (key === 'f2') {
        const sel = st.nodes.filter((n) => n.selected);
        if (sel.length === 1) st.setEditingNode(sel[0].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fit, save, open]);
}
