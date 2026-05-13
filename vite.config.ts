import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiProxyTarget = 'http://localhost:8080'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  server: {
    proxy: {
      '/stages': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/filieres': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/etudiants': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/entreprises': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/encadrements-academiques': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/encadrants-entreprises': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/responsables-entreprises': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
      '/responsables-filieres': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
})
