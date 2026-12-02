import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// O build gera um único arquivo HTML (dist/index.html) que funciona offline,
// com duplo clique, sem servidor.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  server: { port: 5173 },
});
