import { http, type ApiResponse } from './http'

export type DashboardStats = {
  todayNewCards: number
  totalCards: number
  enabledCards: number
}

export async function getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
  const res = await http.get<ApiResponse<DashboardStats>>('/api/dashboard/stats')
  return res.data
}
