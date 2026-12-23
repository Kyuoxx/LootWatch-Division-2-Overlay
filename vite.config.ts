import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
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
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      proxy: {
        '/__proxy/prototrack': {
          target: 'https://prototrack.gg',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/__proxy\/prototrack/, ''),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept:
              'text/html,application/xhtml+xml,application/json,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            Referer: 'https://prototrack.gg/',
          },
        },
        '/__proxy/divgaming': {
          target: 'https://divgaming.com',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/__proxy\/divgaming/, ''),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept:
              'text/html,application/xhtml+xml,application/json,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            Referer: 'https://divgaming.com/',
          },
        },
        '/__proxy/rubenalamina': {
          target: 'https://rubenalamina.mx',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/__proxy\/rubenalamina/, ''),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept: 'application/json,text/html,text/plain,*/*',
            'Accept-Language': 'en-US,en;q=0.9',
            Referer: 'https://rubenalamina.mx/the-division-weekly-vendor-reset/',
          },
        },
        '/__proxy/steamapi': {
          target: 'https://api.steampowered.com',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/__proxy\/steamapi/, ''),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept: 'application/json,text/plain,*/*',
          },
        },
        '/__proxy/steam': {
          target: 'https://steamcommunity.com',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/__proxy\/steam/, ''),
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
            Accept: 'application/xml,text/xml,text/html,*/*',
            Referer: 'https://steamcommunity.com/app/2221490/allnews/',
          },
        },
      },
    },
  };
});
