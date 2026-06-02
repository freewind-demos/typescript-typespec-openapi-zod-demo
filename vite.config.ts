import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite 根目录指向 client 子目录
export default defineConfig({
  root: 'client',
  plugins: [react()],
  server: {
    // 前端 dev server 端口
    port: 5173,
    proxy: {
      // 把 /tasks 代理到 demo server，避免浏览器跨域
      '/tasks': 'http://127.0.0.1:3797',
    },
  },
})
