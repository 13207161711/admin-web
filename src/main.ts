import { createApp } from 'vue'
import ElementPlus from 'element-plus'
// @ts-ignore
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import 'element-plus/dist/index.css'

import App from './App.vue'
import { router } from './router'

import './styles/global.scss'

async function init() {
  // 桌面端模式启用纯前端 Mock
  if (import.meta.env.MODE === 'desktop') {
    console.log('[App] Desktop mode detected, initializing mock...')
    try {
      const { setupMock } = await import('./mock')
      await setupMock()
      console.log('[App] Mock initialized')
    } catch (err) {
      console.error('[App] Failed to initialize mock:', err)
    }
  }

  const app = createApp(App)
  app.use(router)
  app.use(ElementPlus, { locale: zhCn })
  app.mount('#app')

  console.log('[App] App mounted, mode:', import.meta.env.MODE)
}

init()
