import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'github-pages-root-bridge',
        transformIndexHtml: {
          order: 'pre' as const,
          handler(html: string): string {
            return html.replace(
              /<!-- GITHUB_PAGES_ROOT_START -->[\s\S]*?<!-- GITHUB_PAGES_ROOT_END -->/,
              '<script type="module" src="/src/main.tsx"></script>',
            );
          },
        },
      },
      {
        name: 'sync-github-pages-bundle',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const ghDir = path.resolve(__dirname, 'public/gh-pages');
          if (!fs.existsSync(distDir)) {
            return;
          }
          fs.mkdirSync(ghDir, {recursive: true});

          const distAssetsDir = path.join(distDir, 'assets');
          if (fs.existsSync(distAssetsDir)) {
            let copiedJs = false;
            let copiedCss = false;
            for (const entry of fs.readdirSync(distAssetsDir, {withFileTypes: true})) {
              if (!entry.isFile()) continue;
              const srcPath = path.join(distAssetsDir, entry.name);
              if (entry.name.endsWith('.js') && !copiedJs) {
                copiedJs = true;
                fs.copyFileSync(srcPath, path.join(ghDir, 'app.js'));
              } else if (entry.name.endsWith('.css') && !copiedCss) {
                copiedCss = true;
                fs.copyFileSync(srcPath, path.join(ghDir, 'app.css'));
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
