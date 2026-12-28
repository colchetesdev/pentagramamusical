import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// "build" gera o site normal; "build:unico" junta tudo em um index.html só.
export default defineConfig(({ mode }) => ({ base: './', plugins: [react(), ...(mode === 'unico' ? [viteSingleFile()] : [])] }));
