import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Output is named main.cjs to match package.json "main".
    lib: {
      entry: { main: 'src/main/index.ts' },
      fileName: () => '[name].cjs',
      formats: ['cjs'],
    },
    rollupOptions: {
      external: ['sharp', 'heic-decode', 'ffmpeg-static'],
    },
  },
});
