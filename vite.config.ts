import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages project 사이트는 https://<user>.github.io/<repo>/ 경로로 서빙되므로
  // Actions 빌드에서만 base를 저장소 이름으로 지정한다.
  base: process.env.GITHUB_ACTIONS ? '/claude-mbti/' : '/',
  plugins: [react(), tailwindcss()],
})
