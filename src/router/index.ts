import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { getToken } from '../api/http'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/',
    name: 'Layout',
    component: () => import('../views/layout/Layout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '主页' },
      },
      {
        path: 'member-cards',
        name: 'MemberCards',
        component: () => import('../views/member-cards/MemberCards.vue'),
        meta: { title: '会员卡管理' },
      },
      {
        path: 'deduct-records',
        name: 'DeductRecords',
        component: () => import('../views/deduct-records/DeductRecords.vue'),
        meta: { title: '扣款记录' },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('../views/settings/Settings.vue'),
        meta: { title: '系统设置' },
      },
    ],
  },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to) => {
  const isPublic = Boolean((to.meta as { public?: boolean } | undefined)?.public)
  if (isPublic) return true

  const token = getToken()
  if (!token) return { path: '/login', query: { redirect: to.fullPath } }
  return true
})

router.afterEach((to) => {
  const title = (to.meta?.title as string | undefined) ?? '后台'
  document.title = `发美发 - ${title}`
})

