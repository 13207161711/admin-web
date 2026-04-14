import { http, type ApiResponse } from './http'

export type MemberCardType = 'stored' | 'times'

export type MemberCard = {
  id: number
  name: string
  phone: string
  type: MemberCardType
  price: number
  balance?: number
  times?: number
  enabled: boolean
  note?: string
  createdAt: string
}

export type MemberCardCreate = {
  name: string
  phone: string
  type: MemberCardType
  price: number
  balance?: number
  times?: number
  enabled: boolean
  note?: string
}

export async function listMemberCards(params?: { name?: string; phone?: string; enabled?: boolean }) {
  const res = await http.get<ApiResponse<MemberCard[]>>('/api/member-cards', { params })
  if (res.data.code !== 0) throw new Error(res.data.message || '获取会员卡失败')
  return res.data.data
}

export async function createMemberCard(payload: MemberCardCreate) {
  const res = await http.post<ApiResponse<MemberCard>>('/api/member-cards', payload)
  if (res.data.code !== 0) throw new Error(res.data.message || '创建会员卡失败')
  return res.data.data
}

export async function updateMemberCard(id: number, payload: Partial<MemberCardCreate>) {
  const res = await http.put<ApiResponse<MemberCard>>(`/api/member-cards/${id}`, payload)
  if (res.data.code !== 0) throw new Error(res.data.message || '更新会员卡失败')
  return res.data.data
}

export async function deleteMemberCard(id: number) {
  const res = await http.delete<ApiResponse<boolean>>(`/api/member-cards/${id}`)
  if (res.data.code !== 0) throw new Error(res.data.message || '删除会员卡失败')
  return res.data.data
}

export async function deductMemberCard(id: number, payload: { amount?: number; times?: number }) {
  const res = await http.post<ApiResponse<MemberCard>>(`/api/member-cards/${id}/deduct`, payload)
  if (res.data.code !== 0) throw new Error(res.data.message || '扣款失败')
  return res.data.data
}

