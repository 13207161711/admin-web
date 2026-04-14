import { http, type ApiResponse, setToken } from './http'

export type LoginRequest = {
  username: string
  password: string
}

export type User = {
  id: number
  username: string
  name: string
  roles: string[]
}

export type LoginResponse = {
  token: string
  user: User
}

export async function login(payload: LoginRequest) {
  const res = await http.post<ApiResponse<LoginResponse>>('/api/auth/login', payload)
  if (res.data.code !== 0) throw new Error(res.data.message || '登录失败')
  setToken(res.data.data.token)
  return res.data.data
}

export async function getMe() {
  const res = await http.get<ApiResponse<User>>('/api/auth/me')
  if (res.data.code !== 0) throw new Error(res.data.message || '获取用户失败')
  return res.data.data
}

