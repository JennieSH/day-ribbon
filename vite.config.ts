import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // 用相對路徑，部署到 GitHub Pages 的子路徑時不用改設定
  base: './',
  plugins: [
    react(),
    VitePWA({
      // 由使用者按更新，避免補記到一半被重新整理
      registerType: 'prompt',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'day-ribbon',
        short_name: 'day-ribbon',
        lang: 'zh-Hant',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#edf0f6',
        theme_color: '#edf0f6',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      },
    }),
  ],
})
