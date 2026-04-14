import { http, type ApiResponse } from './http'

export type DeductRecord = {
  id: number
  cardId: number
  cardName: string
  phone: string
  type: 'stored' | 'times'
  amount?: number
  times?: number
  beforeBalance?: number
  afterBalance?: number
  beforeTimes?: number
  afterTimes?: number
  remark?: string
  createdAt: string
}

export type DeductRecordQuery = {
  cardId?: number
  phone?: string
  startDate?: string
  endDate?: string
  page?: number
  pageSize?: number
}

export type DeductRecordListResult = {
  list: DeductRecord[]
  total: number
}

export async function listDeductRecords(
  query: DeductRecordQuery = {}
): Promise<ApiResponse<DeductRecordListResult>> {
  const params = new URLSearchParams()
  if (query.cardId) params.append('cardId', query.cardId.toString())
  if (query.phone) params.append('phone', query.phone)
  if (query.startDate) params.append('startDate', query.startDate)
  if (query.endDate) params.append('endDate', query.endDate)
  if (query.page) params.append('page', query.page.toString())
  if (query.pageSize) params.append('pageSize', query.pageSize.toString())

  const res = await http.get<ApiResponse<DeductRecordListResult>>(
    `/api/deduct-records?${params.toString()}`
  )
  return res.data
}

export async function getDeductRecordStats(): Promise<
  ApiResponse<{
    todayCount: number
    todayAmount: number
    totalCount: number
  }>
> {
  const res = await http.get<ApiResponse<{ todayCount: number; todayAmount: number; totalCount: number }>>(
    '/api/deduct-records/stats'
  )
  return res.data
}
