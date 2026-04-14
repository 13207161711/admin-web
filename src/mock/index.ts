// 桌面端纯前端 Mock（数据通过 IPC 存储到本地文件）
import Mock from 'mockjs'

function ok<T>(data: T) {
  return { code: 0, message: 'ok', data }
}

function fail(message: string, code = 1) {
  return { code, message, data: null }
}

// 用户数据
const users = [
  { username: 'admin', password: '123456', name: '管理员' }
]

// 会员卡类型
interface MemberCard {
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

// 扣款记录类型
interface DeductRecord {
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

// 内存中的数据
let cards: MemberCard[] = []
let seq = 0
let deductRecords: DeductRecord[] = []
let deductSeq = 0
let dataLoaded = false

// 从主进程加载数据
async function loadData() {
  if (dataLoaded) return
  
  try {
    if (window.desktop?.db) {
      const data = await window.desktop.db.get()
      cards = data.cards || []
      seq = data.seq || 0
      deductRecords = data.deductRecords || []
      deductSeq = data.deductSeq || 0
      console.log('[Mock] 从文件加载数据成功，会员卡数:', cards.length, '扣款记录数:', deductRecords.length)
    } else {
      console.warn('[Mock] 桌面存储不可用，使用空数据')
      cards = []
      seq = 0
      deductRecords = []
      deductSeq = 0
    }
  } catch (err) {
    console.error('[Mock] 加载数据失败:', err)
    cards = []
    seq = 0
    deductRecords = []
    deductSeq = 0
  }
  
  dataLoaded = true
}

// 保存数据到主进程（同步调用，不等待结果）
function saveData() {
  if (window.desktop?.db) {
    window.desktop.db.set({
      cards,
      seq,
      deductRecords,
      deductSeq,
    }).then(() => {
      console.log('[Mock] 数据已保存到文件')
    }).catch((err: any) => {
      console.error('[Mock] 保存数据失败:', err)
    })
  }
}

export async function setupMock() {
  // 先加载数据
  await loadData()

  // 登录
  Mock.mock(/\/api\/auth\/login$/, 'post', (options: any) => {
    const body = JSON.parse(options.body || '{}')
    const { username, password } = body
    const user = users.find(u => u.username === username && u.password === password)
    if (!user) return fail('用户名或密码错误')
    return ok({ token: 'mock-token-' + Date.now(), name: user.name })
  })

  // 获取当前用户
  Mock.mock(/\/api\/auth\/me$/, 'get', () => {
    return ok({ name: '管理员' })
  })

  // 会员卡列表
  Mock.mock(/\/api\/member-cards(\?.*)?$/, 'get', (options: any) => {
    const url = new URL(options.url, 'http://localhost')
    const name = (url.searchParams.get('name') ?? '').trim()
    const phone = (url.searchParams.get('phone') ?? '').trim()
    const enabled = url.searchParams.get('enabled')

    let list = cards.slice()
    if (name) list = list.filter((c) => c.name.includes(name))
    if (phone) list = list.filter((c) => c.phone.includes(phone))
    if (enabled === 'true') list = list.filter((c) => c.enabled)
    if (enabled === 'false') list = list.filter((c) => !c.enabled)

    list.sort((a, b) => b.id - a.id)
    return ok(list)
  })

  // 创建会员卡
  Mock.mock(/\/api\/member-cards$/, 'post', (options: any) => {
    const body = JSON.parse(options.body || '{}')
    const name = (body.name ?? '').trim()
    const phone = (body.phone ?? '').trim()
    const type = body.type
    const price = Number(body.price ?? 0)
    const enabled = Boolean(body.enabled ?? true)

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
      balance: type === 'stored' ? Number(body.balance ?? price) : undefined,
      times: type === 'times' ? Number(body.times ?? 1) : undefined,
      note: (body.note ?? '').trim() || undefined,
      createdAt: new Date().toISOString(),
    }

    cards.push(next)
    saveData()
    return ok(next)
  })

  // 更新会员卡
  Mock.mock(/\/api\/member-cards\/\d+$/, 'put', (options: any) => {
    const id = Number(options.url.match(/\/member-cards\/(\d+)$/)?.[1])
    const idx = cards.findIndex((c) => c.id === id)
    if (idx < 0) return fail('未找到会员卡', 404)

    const body = JSON.parse(options.body || '{}')
    const prev = cards[idx]
    const name = (body.name ?? prev.name).trim()
    const phone = (body.phone ?? prev.phone ?? '').trim()
    const type = (body.type ?? prev.type) as 'stored' | 'times'
    const price = Number(body.price ?? prev.price)
    const enabled = typeof body.enabled === 'boolean' ? body.enabled : prev.enabled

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
      balance: type === 'stored' ? Number(body.balance ?? prev.balance ?? price) : undefined,
      times: type === 'times' ? Number(body.times ?? prev.times ?? 1) : undefined,
      note: (body.note ?? prev.note ?? '').trim() || undefined,
    }

    cards[idx] = next
    saveData()
    return ok(next)
  })

  // 删除会员卡
  Mock.mock(/\/api\/member-cards\/\d+$/, 'delete', (options: any) => {
    const id = Number(options.url.match(/\/member-cards\/(\d+)$/)?.[1])
    const before = cards.length
    cards = cards.filter((c) => c.id !== id)
    if (cards.length === before) return fail('未找到会员卡', 404)
    
    saveData()
    return ok(true)
  })

  // 扣款
  Mock.mock(/\/api\/member-cards\/\d+\/deduct$/, 'post', (options: any) => {
    const id = Number(options.url.match(/\/member-cards\/(\d+)\/deduct$/)?.[1])
    const idx = cards.findIndex((c) => c.id === id)
    if (idx < 0) return fail('未找到会员卡', 404)

    const body = JSON.parse(options.body || '{}')
    const prev = cards[idx]

    if (prev.type === 'stored') {
      const amount = Number(body.amount ?? 0)
      if (!Number.isFinite(amount) || amount <= 0) return fail('请输入正确的扣款金额')
      const balance = Number(prev.balance ?? 0)
      if (amount > balance) return fail('扣款金额不能大于余额')
      const next: MemberCard = { ...prev, balance: balance - amount }
      cards[idx] = next
      
      // 记录扣款历史
      const record: DeductRecord = {
        id: ++deductSeq,
        cardId: prev.id,
        cardName: prev.name,
        phone: prev.phone,
        type: 'stored',
        amount,
        beforeBalance: balance,
        afterBalance: next.balance,
        remark: body.remark,
        createdAt: new Date().toISOString(),
      }
      deductRecords.unshift(record)
      
      saveData()
      return ok(next)
    }

    const t = Number(body.times ?? 0)
    if (!Number.isFinite(t) || t <= 0) return fail('请输入正确的扣除次数')
    const left = Number(prev.times ?? 0)
    if (t > left) return fail('扣除次数不能大于剩余次数')
    const next: MemberCard = { ...prev, times: left - t }
    cards[idx] = next
    
    // 记录扣款历史
    const record: DeductRecord = {
      id: ++deductSeq,
      cardId: prev.id,
      cardName: prev.name,
      phone: prev.phone,
      type: 'times',
      times: t,
      beforeTimes: left,
      afterTimes: next.times,
      remark: body.remark,
      createdAt: new Date().toISOString(),
    }
    deductRecords.unshift(record)
    
    saveData()
    return ok(next)
  })

  // 菜单
  Mock.mock(/\/api\/menu$/, 'get', () => {
    return ok([
      { name: '仪表盘', path: '/dashboard', icon: 'HomeFilled' },
      { name: '会员卡管理', path: '/member-cards', icon: 'CreditCard' },
      { name: '扣款记录', path: '/deduct-records', icon: 'List' },
      { name: '系统设置', path: '/settings', icon: 'Setting' },
    ])
  })

  // 仪表盘统计数据
  Mock.mock(/\/api\/dashboard\/stats$/, 'get', () => {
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
  })

  // 扣款记录列表
  Mock.mock(/\/api\/deduct-records(\?.*)?$/, 'get', (options: any) => {
    const url = new URL(options.url, 'http://localhost')
    const cardId = url.searchParams.get('cardId')
    const phone = (url.searchParams.get('phone') ?? '').trim()
    const startDate = url.searchParams.get('startDate')
    const endDate = url.searchParams.get('endDate')
    const page = Number(url.searchParams.get('page') ?? '1')
    const pageSize = Number(url.searchParams.get('pageSize') ?? '20')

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
  })

  // 扣款记录统计
  Mock.mock(/\/api\/deduct-records\/stats$/, 'get', () => {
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
  })

  console.log('[Mock] 桌面端 Mock 服务已启动（数据存储到本地文件）')
  console.log('[Mock] 当前会员卡数量:', cards.length)
  console.log('[Mock] 当前扣款记录数:', deductRecords.length)
}

// 导出清理函数（调试用）
export function clearData() {
  cards = []
  seq = 0
  deductRecords = []
  deductSeq = 0
  saveData()
  console.log('[Mock] 数据已清理')
}
