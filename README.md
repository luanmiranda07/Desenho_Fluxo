# Legal Flow — Editor Visual de Fluxogramas

Ferramenta interna do escritório **Caíque Castro Sociedade de Advocacia** para desenhar fluxogramas
no padrão visual oficial (referência: `referencia-fluxo.pdf`).

## Usar

- **Arquivo pronto:** `dist/index.html` — arquivo único, funciona offline com duplo clique (sem servidor).
- **Desenvolvimento:** `npm install` e depois `npm run dev` → http://localhost:5173
- **Gerar o arquivo único:** `npm run build` → `dist/index.html`

## Atalhos

| Ação | Atalho |
|---|---|
| Editar texto | Duplo clique ou F2 (Enter confirma · Esc cancela · Shift+Enter quebra linha) |
| Desfazer / Refazer | Ctrl+Z / Ctrl+Y |
| Copiar / Colar / Duplicar | Ctrl+C / Ctrl+V / Ctrl+D |
| Selecionar tudo | Ctrl+A |
| Excluir | Delete |
| Salvar / Abrir JSON | Ctrl+S / Ctrl+O |
| Centralizar desenho | Shift+1 |
| Mover o canvas | Espaço + arrastar, ou botão do meio/direito |
| Zoom | Roda do mouse |

## Onde ajustar o padrão visual

- Cores e fontes: `src/theme/tokens.ts`
- Blocos da biblioteca (nomes, tamanhos, textos padrão): `src/library/library.ts`
- Desenho de cada bloco (SVG, usado no canvas e na exportação): `src/library/shapes.ts`
- Logotipo: `src/assets/logo-caique-castro.webp`
