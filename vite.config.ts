import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { viteMockServe } from 'vite-plugin-mock'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 桌面端模式使用相对路径，Web 模式使用绝对路径
  const isDesktop = mode === 'desktop'
  
  return {
    base: isDesktop ? './' : '/',
    plugins: [
      vue(),
      viteMockServe({
        mockPath: 'mock',
        enable: true,
      }),
    ],
  }
})
