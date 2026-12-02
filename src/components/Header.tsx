import {
  ChevronDown,
  Download,
  FileCode2,
  FileImage,
  FilePlus2,
  FileText,
  FolderOpen,
  Redo2,
  Save,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useActions } from '../hooks/useActions';
import { DEFAULT_TITLE, useFlow } from '../store/store';
import ConfirmDialog from './ConfirmDialog';
import Logo from './Logo';

export default function Header() {
  const title = useFlow((s) => s.title);
  const setTitle = useFlow((s) => s.setTitle);
  const canUndo = useFlow((s) => s.past.length > 0);
  const canRedo = useFlow((s) => s.future.length > 0);
  const hasNodes = useFlow((s) => s.nodes.length > 0);
  const { save, open, doExport } = useActions();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('mousedown', close);
      window.removeEventListener('keydown', esc);
    };
  }, [menuOpen]);

  const startNew = () => {
    if (hasNodes) setConfirmNew(true);
    else useFlow.getState().newDiagram();
  };

  return (
    <header className="lf-header">
      <div className="lf-brand">
        <Logo size={34} />
        <div className="lf-brand__text">
          <span className="lf-brand__name">Legal Flow</span>
          <span className="lf-brand__sub">Editor Visual de Fluxogramas</span>
        </div>
      </div>

      <div className="lf-title">
        <input
          className="lf-title__input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={(e) => !e.target.value.trim() && setTitle(DEFAULT_TITLE)}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          placeholder="Título do fluxograma"
          aria-label="Título do fluxograma"
          spellCheck={false}
        />
      </div>

      <div className="lf-actions">
        <button className="lf-btn" onClick={startNew} title="Novo desenho">
          <FilePlus2 size={16} />
          <span>Novo</span>
        </button>
        <button className="lf-btn" onClick={open} title="Abrir desenho (Ctrl+O)">
          <FolderOpen size={16} />
          <span>Abrir</span>
        </button>
        <button className="lf-btn" onClick={save} title="Salvar desenho em JSON (Ctrl+S)">
          <Save size={16} />
          <span>Salvar</span>
        </button>

        <div className="lf-sep" />

        <button className="lf-btn lf-btn--icon" onClick={() => useFlow.getState().undo()} disabled={!canUndo} title="Desfazer (Ctrl+Z)">
          <Undo2 size={17} />
        </button>
        <button className="lf-btn lf-btn--icon" onClick={() => useFlow.getState().redo()} disabled={!canRedo} title="Refazer (Ctrl+Y)">
          <Redo2 size={17} />
        </button>

        <div className="lf-sep" />

        <div className="lf-menu" ref={menuRef}>
          <button className="lf-btn lf-btn--primary" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}>
            <Download size={16} />
            <span>Exportar</span>
            <ChevronDown size={14} className={menuOpen ? 'is-rotated' : ''} />
          </button>
          {menuOpen && (
            <div className="lf-menu__panel" role="menu">
              <MenuItem icon={<FileText size={16} />} label="PDF" hint="Documento vetorial para impressão" onClick={() => { setMenuOpen(false); doExport('pdf'); }} />
              <MenuItem icon={<FileImage size={16} />} label="PNG" hint="Imagem em alta resolução" onClick={() => { setMenuOpen(false); doExport('png'); }} />
              <MenuItem icon={<FileCode2 size={16} />} label="SVG" hint="Vetor editável" onClick={() => { setMenuOpen(false); doExport('svg'); }} />
            </div>
          )}
        </div>
      </div>

      {confirmNew && (
        <ConfirmDialog
          title="Iniciar um novo desenho?"
          message="O desenho atual será limpo. Salve-o antes se quiser mantê-lo (você ainda poderá usar Desfazer)."
          confirmLabel="Novo desenho"
          onConfirm={() => {
            setConfirmNew(false);
            useFlow.getState().newDiagram();
          }}
          onCancel={() => setConfirmNew(false)}
        />
      )}
    </header>
  );
}

function MenuItem({ icon, label, hint, onClick }: { icon: React.ReactNode; label: string; hint: string; onClick: () => void }) {
  return (
    <button className="lf-menu__item" role="menuitem" onClick={onClick}>
      <span className="lf-menu__icon">{icon}</span>
      <span className="lf-menu__text">
        <strong>{label}</strong>
        <small>{hint}</small>
      </span>
    </button>
  );
}
