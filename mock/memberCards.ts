import type { MockMethod } from 'vite-plugin-mock'

type MemberCard = {
  id: number
  name: string
  phone: string
  type: 'stored' | 'times'
  price: number
  balance?: number
  times?: number
  enabled: boolean
  note?: string
  createdAt: string
}

type DeductRecord = {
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

function ok<T>(data: T) {
  return { code: 0, message: 'ok', data }
}

function fail(message: string, code = 1) {
  return { code, message, data: null }
}

let seq = 3
let recordSeq = 0
let cards: MemberCard[] = [
  {
    id: 1,
    name: '储值卡（通用）',
    phone: '13800138000',
    type: 'stored',
    price: 1000,
    balance: 1000,
    enabled: true,
    note: '可用于所有项目抵扣',
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  },
  {
    id: 2,
    name: '次卡（洗剪吹 10 次）',
    phone: '13900139000',
    type: 'times',
    price: 699,
    times: 10,
    enabled: true,
    note: '适用于洗剪吹项目',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3,
    name: '体验卡',
    phone: '13700137000',
    type: 'times',
    price: 99,
    times: 1,
    enabled: false,
    note: '新客体验',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
]

function pickQuery(url: string) {
  const u = new URL(url, 'http://localhost')
  return Object.fromEntries(u.searchParams.entries())
}

export default [
  {
    url: '/api/member-cards',
    method: 'get',
    timeout: 250,
    response: ({ url }: { url: string }) => {
      const q = pickQuery(url)
      const name = (q.name ?? '').trim()
      const phone = (q.phone ?? '').trim()
      const enabled = q.enabled

      let list = cards.slice()
      if (name) list = list.filter((c) => c.name.includes(name))
      if (phone) list = list.filter((c) => c.phone.includes(phone))
      if (enabled === 'true') list = list.filter((c) => c.enabled)
      if (enabled === 'false') list = list.filter((c) => !c.enabled)

      list.sort((a, b) => b.id - a.id)
      return ok(list)
    },
  },
  {
    url: '/api/member-cards',
    method: 'post',
    timeout: 300,
    response: ({ body }: { body?: Partial<MemberCard> }) => {
      const name = (body?.name ?? '').trim()
      const phone = (body?.phone ?? '').trim()
      const type = body?.type
      const price = Number(body?.price ?? 0)
      const enabled = Boolean(body?.enabled ?? true)

      if (!name) return fail('请输入卡名称')
      if (!phone) return fail('请输入手机号')
      if (!/^1\d{10}$/.test(phone)) return fail('请输入正确的手机号')
      if (type !== 'stored' && type !== 'times') return fail('请选择卡类型')
      if (!Number.isFinite(price) || price <= 0) return fail('请输入正确的售价')

      const next: MemberCard = {
        id: ++seq,
        name,
        phone,
        type,
        price,
        enabled,
        balance: type === 'stored' ? Number(body?.balance ?? price) : undefined,
        times: type === 'times' ? Number(body?.times ?? 1) : undefined,
        note: (body?.note ?? '').trim() || undefined,
        createdAt: new Date().toISOString(),
      }

      cards.push(next)
      return ok(next)
    },
  },
  {
    url: '/api/member-cards/:id',
    method: 'put',
    timeout: 300,
    response: ({ query, body }: { query?: { id?: string }; body?: Partial<MemberCard> }) => {
      const id = Number(query?.id)
      const idx = cards.findIndex((c) => c.id === id)
      if (idx < 0) return fail('未找到会员卡', 404)

      const prev = cards[idx]
      const name = (body?.name ?? prev.name).trim()
      const phone = (body?.phone ?? prev.phone ?? '').trim()
      const type = (body?.type ?? prev.type) as MemberCard['type']
      const price = Number(body?.price ?? prev.price)
      const enabled = typeof body?.enabled === 'boolean' ? body.enabled : prev.enabled

      if (!name) return fail('请输入卡名称')
      if (!phone) return fail('请输入手机号')
      if (!/^1\d{10}$/.test(phone)) return fail('请输入正确的手机号')
      if (type !== 'stored' && type !== 'times') return fail('请选择卡类型')
      if (!Number.isFinite(price) || price <= 0) return fail('请输入正确的售价')

      const next: MemberCard = {
        ...prev,
        name,
        phone,
        type,
        price,
        enabled,
        balance: type === 'stored' ? Number(body?.balance ?? prev.balance ?? price) : undefined,
        times: type === 'times' ? Number(body?.times ?? prev.times ?? 1) : undefined,
        note: (body?.note ?? prev.note ?? '').trim() || undefined,
      }

      cards[idx] = next
      return ok(next)
    },
  },
  {
    url: '/api/member-cards/:id',
    method: 'delete',
    timeout: 250,
    response: ({ query }: { query?: { id?: string } }) => {
      const id = Number(query?.id)
      const before = cards.length
      cards = cards.filter((c) => c.id !== id)
      if (cards.length === before) return fail('未找到会员卡', 404)
      return ok(true)
    },
  },
  // 扣款记录存储
  {
    url: '/api/member-cards/:id/deduct',
    method: 'post',
    timeout: 350,
    response: ({
      query,
      body,
    }: {
      query?: { id?: string }
      body?: { amount?: number; times?: number; remark?: string }
    }) => {
      const id = Number(query?.id)
      const idx = cards.findIndex((c) => c.id === id)
      if (idx < 0) return fail('未找到会员卡', 404)

      const prev = cards[idx]

      if (prev.type === 'stored') {
        const amount = Number(body?.amount ?? 0)
        if (!Number.isFinite(amount) || amount <= 0) return fail('请输入正确的扣款金额')
        const balance = Number(prev.balance ?? 0)
        if (amount > balance) return fail('扣款金额不能大于余额')
        const next = { ...prev, balance: balance - amount }
        cards[idx] = next
        
        // 记录扣款历史
        const record: DeductRecord = {
          id: ++recordSeq,
          cardId: prev.id,
          cardName: prev.name,
          phone: prev.phone,
          type: 'stored',
          amount,
          beforeBalance: balance,
          afterBalance: next.balance,
          remark: body?.remark,
          createdAt: new Date().toISOString(),
        }
        deductRecords.unshift(record)
        
        return ok(next)
      }

      const t = Number(body?.times ?? 0)
      if (!Number.isFinite(t) || t <= 0) return fail('请输入正确的扣除次数')
      const left = Number(prev.times ?? 0)
      if (t > left) return fail('扣除次数不能大于剩余次数')
      const next = { ...prev, times: left - t }
      cards[idx] = next
      
      // 记录扣款历史
      const record: DeductRecord = {
        id: ++recordSeq,
        cardId: prev.id,
        cardName: prev.name,
        phone: prev.phone,
        type: 'times',
        times: t,
        beforeTimes: left,
        afterTimes: next.times,
        remark: body?.remark,
        createdAt: new Date().toISOString(),
      }
      deductRecords.unshift(record)
      
      return ok(next)
    },
  },
  // 仪表盘统计数据
  {
    url: '/api/dashboard/stats',
    method: 'get',
    timeout: 200,
    response: () => {
      // 计算今日新增（按创建日期判断）
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const todayNewCards = cards.filter((c) => {
        const createdAt = new Date(c.createdAt)
        return createdAt >= today
      }).length

      // 总会员卡数
      const totalCards = cards.length

      // 在售（启用）卡种数
      const enabledCards = cards.filter((c) => c.enabled).length

      return ok({
        todayNewCards,
        totalCards,
        enabledCards,
      })
    },
  },
  // 扣款记录列表
  {
    url: '/api/deduct-records',
    method: 'get',
    timeout: 250,
    response: ({ url }: { url: string }) => {
      const u = new URL(url, 'http://localhost')
      const cardId = u.searchParams.get('cardId')
      const phone = (u.searchParams.get('phone') ?? '').trim()
      const startDate = u.searchParams.get('startDate')
      const endDate = u.searchParams.get('endDate')
      const page = Number(u.searchParams.get('page') ?? '1')
      const pageSize = Number(u.searchParams.get('pageSize') ?? '20')

      let list = deductRecords.slice()
      
      if (cardId) {
        list = list.filter((r) => r.cardId === Number(cardId))
      }
      if (phone) {
        list = list.filter((r) => r.phone.includes(phone))
      }
      if (startDate) {
        const start = new Date(startDate)
        list = list.filter((r) => new Date(r.createdAt) >= start)
      }
      if (endDate) {
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        list = list.filter((r) => new Date(r.createdAt) <= end)
      }

      const total = list.length
      const start = (page - 1) * pageSize
      const end = start + pageSize
      list = list.slice(start, end)

      return ok({ list, total })
    },
  },
  // 扣款记录统计
  {
    url: '/api/deduct-records/stats',
    method: 'get',
    timeout: 200,
    response: () => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      const todayRecords = deductRecords.filter((r) => {
        const createdAt = new Date(r.createdAt)
        return createdAt >= today
      })
      
      const todayCount = todayRecords.length
      const todayAmount = todayRecords.reduce((sum, r) => sum + (r.amount ?? 0), 0)
      const totalCount = deductRecords.length

      return ok({ todayCount, todayAmount, totalCount })
    },
  },
] as MockMethod[]

// 扣款记录存储
let deductRecords: DeductRecord[] = []

