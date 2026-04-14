import type { MockMethod } from 'vite-plugin-mock'

function ok<T>(data: T) {
  return { code: 0, message: 'ok', data }
}

function fail(message: string, code = 1) {
  return { code, message, data: null }
}

export default [
  {
    url: '/api/auth/login',
    method: 'post',
    timeout: 500,
    response: ({ body }: { body?: { username?: string; password?: string } }) => {
      const username = body?.username?.trim() ?? ''
      const password = body?.password ?? ''

      if (!username || !password) return fail('账号或密码不能为空')

      // 演示账号：admin / 123456
      if (!(username === 'admin' && password === '123456')) return fail('账号或密码错误')

      return ok({
        token: 'mock-token-admin',
        user: {
          id: 1,
          username: 'admin',
          name: '管理员',
          roles: ['admin'],
        },
      })
    },
  },
  {
    url: '/api/auth/me',
    method: 'get',
    timeout: 200,
    response: ({ headers }: { headers?: Record<string, string | undefined> }) => {
      const auth = headers?.authorization ?? headers?.Authorization ?? ''
      if (!String(auth).includes('mock-token-admin')) return fail('未登录', 401)

      return ok({
        id: 1,
        username: 'admin',
        name: '管理员',
        roles: ['admin'],
      })
    },
  },
] as MockMethod[]

