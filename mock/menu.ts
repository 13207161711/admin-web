import type { MockMethod } from 'vite-plugin-mock'

function ok<T>(data: T) {
  return { code: 0, message: 'ok', data }
}

export default [
  {
    url: '/api/menu',
    method: 'get',
    timeout: 200,
    response: () =>
      ok([
        { name: 'Dashboard', path: '/dashboard', title: '仪表盘', icon: 'DataBoard' },
        { name: 'Appointments', path: '/appointments', title: '预约管理', icon: 'Calendar' },
        { name: 'Customers', path: '/customers', title: '客户管理', icon: 'User' },
        { name: 'Staff', path: '/staff', title: '员工管理', icon: 'Avatar' },
        { name: 'Settings', path: '/settings', title: '系统设置', icon: 'Setting' },
      ]),
  },
] as MockMethod[]

