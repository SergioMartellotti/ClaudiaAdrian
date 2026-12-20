import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Como los otros sitios: la versión publicada usa la carpeta /ClaudiaAdrian/ como base.
// Con dominio propio, cambiar a base: '/'.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/ClaudiaAdrian/' : '/',
  plugins: [react()],
}));
