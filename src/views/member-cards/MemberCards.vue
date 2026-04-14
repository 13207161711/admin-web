<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import {
  createMemberCard,
  deductMemberCard,
  deleteMemberCard,
  listMemberCards,
  updateMemberCard,
  type MemberCard,
  type MemberCardCreate,
} from '../../api/memberCards'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { exportToExcel } from '../../utils/export'
import { Download } from '@element-plus/icons-vue'

const loading = ref(false)
const list = ref<MemberCard[]>([])

const query = reactive<{ name: string; phone: string; enabled: '' | 'true' | 'false' }>({
  name: '',
  phone: '',
  enabled: '',
})

const enabledParam = computed(() => {
  if (query.enabled === 'true') return true
  if (query.enabled === 'false') return false
  return undefined
})

async function fetchList() {
  loading.value = true
  try {
    list.value = await listMemberCards({
      name: query.name || undefined,
      phone: query.phone || undefined,
      enabled: enabledParam.value,
    })
  } finally {
    loading.value = false
  }
}

function onReset() {
  query.name = ''
  query.phone = ''
  query.enabled = ''
  fetchList()
}

// 导出 Excel
function onExport() {
  if (list.value.length === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }
  
  const exportData = list.value.map(card => ({
    '卡号': card.id,
    '卡名称': card.name,
    '手机号': card.phone,
    '卡类型': card.type === 'stored' ? '储值卡' : '次卡',
    '售价（元）': card.price,
    '余额（元）': card.balance ?? '-',
    '剩余次数': card.times ?? '-',
    '状态': card.enabled ? '启用' : '禁用',
    '备注': card.note ?? '',
    '创建时间': new Date(card.createdAt).toLocaleString('zh-CN'),
  }))
  
  exportToExcel(exportData, '会员卡列表', '会员卡')
  ElMessage.success('导出成功')
}

fetchList()

const dialogOpen = ref(false)
const dialogMode = ref<'create' | 'edit'>('create')
const currentId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const deductOpen = ref(false)
const deductLoading = ref(false)
const deductRef = ref<FormInstance>()
const deductTarget = ref<MemberCard | null>(null)
const deductForm = reactive<{ amount?: number; times?: number }>({ amount: undefined, times: undefined })
const deductRules: FormRules<{ amount?: number; times?: number }> = {
  amount: [{ required: true, message: '请输入扣款金额', trigger: 'blur' }],
  times: [{ required: true, message: '请输入扣除次数', trigger: 'blur' }],
}

const form = reactive<MemberCardCreate>({
  name: '',
  phone: '',
  type: 'stored',
  price: 0,
  balance: undefined,
  times: undefined,
  enabled: true,
  note: '',
})

const phoneRule = (_: unknown, value: unknown, callback: (err?: Error) => void) => {
  const v = String(value ?? '').trim()
  if (!v) return callback(new Error('请输入手机号'))
  if (!/^1\d{10}$/.test(v)) return callback(new Error('请输入正确的手机号'))
  return callback()
}

const rules: FormRules<MemberCardCreate> = {
  name: [{ required: true, message: '请输入卡名称', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: phoneRule, trigger: 'blur' },
  ],
  type: [{ required: true, message: '请选择卡类型', trigger: 'change' }],
  price: [{ required: true, message: '请输入售价', trigger: 'blur' }],
}

function speak(text: string) {
  try {
    if (typeof window === 'undefined') return
    if (!('speechSynthesis' in window)) return
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'zh-CN'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(u)
  } catch {
    // ignore
  }
}

function resetForm() {
  form.name = ''
  form.phone = ''
  form.type = 'stored'
  form.price = 0
  form.balance = undefined
  form.times = undefined
  form.enabled = true
  form.note = ''
}

function openCreate() {
  dialogMode.value = 'create'
  currentId.value = null
  resetForm()
  dialogOpen.value = true
}

function openEdit(row: MemberCard) {
  dialogMode.value = 'edit'
  currentId.value = row.id
  form.name = row.name
  form.phone = row.phone
  form.type = row.type
  form.price = row.price
  form.balance = row.balance
  form.times = row.times
  form.enabled = row.enabled
  form.note = row.note ?? ''
  dialogOpen.value = true
}

const dialogTitle = computed(() => (dialogMode.value === 'create' ? '新增会员卡' : '编辑会员卡'))

function openDeduct(row: MemberCard) {
  deductTarget.value = row
  deductForm.amount = undefined
  deductForm.times = undefined
  deductOpen.value = true
}

async function onDeductSubmit() {
  if (!deductRef.value || !deductTarget.value) return
  const target = deductTarget.value
  await deductRef.value.validate(async (ok) => {
    if (!ok) return
    deductLoading.value = true
    try {
      const beforeBalance = target.balance ?? 0
      const beforeTimes = target.times ?? 0
      if (target.type === 'stored') {
        const amount = Number(deductForm.amount ?? 0)
        await deductMemberCard(target.id, { amount })
        const left = Math.max(0, beforeBalance - amount)
        speak(`扣款成功，${target.name} 扣款 ${amount} 元，剩余 ${left} 元`)
      } else {
        const t = Number(deductForm.times ?? 0)
        await deductMemberCard(target.id, { times: t })
        const left = Math.max(0, beforeTimes - t)
        speak(`扣款成功，${target.name} 扣除 ${t} 次，剩余 ${left} 次`)
      }
      ElMessage.success('扣款成功')
      deductOpen.value = false
      await fetchList()
    } catch (e) {
      ElMessage.error(e instanceof Error ? e.message : '扣款失败')
    } finally {
      deductLoading.value = false
    }
  })
}

async function onSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (ok) => {
    if (!ok) return
    try {
      if (form.type === 'stored') {
        form.times = undefined
        form.balance = Number(form.balance ?? form.price)
      } else {
        form.balance = undefined
        form.times = Number(form.times ?? 1)
      }

      if (dialogMode.value === 'create') {
        await createMemberCard(form)
        ElMessage.success('创建成功')
      } else if (currentId.value != null) {
        await updateMemberCard(currentId.value, form)
        ElMessage.success('保存成功')
      }

      dialogOpen.value = false
      await fetchList()
    } catch (e) {
      ElMessage.error(e instanceof Error ? e.message : '操作失败')
    }
  })
}

async function onDelete(row: MemberCard) {
  await ElMessageBox.confirm(`确定删除「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteMemberCard(row.id)
  ElMessage.success('已删除')
  await fetchList()
}

async function onToggle(row: MemberCard) {
  await updateMemberCard(row.id, { enabled: !row.enabled })
  ElMessage.success(row.enabled ? '已停用' : '已启用')
  await fetchList()
}

function formatType(t: MemberCard['type']) {
  return t === 'stored' ? '储值卡' : '次卡'
}

function formatCreatedAt(v: string) {
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return v
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
    2,
    '0',
  )}`
}
</script>

<template>
  <div class="page">
    <el-card class="toolbar">
      <div class="toolbar__row">
        <div class="toolbar__left">
          <el-input
            v-model="query.name"
            placeholder="卡名称"
            clearable
            style="width: 200px"
            @keyup.enter="fetchList"
          />
          <el-input
            v-model="query.phone"
            placeholder="手机号"
            clearable
            maxlength="11"
            style="width: 200px"
            @keyup.enter="fetchList"
          />
          <el-select v-model="query.enabled" placeholder="状态" clearable style="width: 160px">
            <el-option label="启用" value="true" />
            <el-option label="停用" value="false" />
          </el-select>
          <el-button @click="fetchList">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </div>
        <div class="toolbar__right">
          <el-button :icon="Download" @click="onExport">导出 Excel</el-button>
          <el-button type="primary" @click="openCreate">新增会员卡</el-button>
        </div>
      </div>
    </el-card>

    <el-card>
      <el-table :data="list" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="卡名称" min-width="220" />
        <el-table-column prop="phone" label="手机号" width="140" />
        <el-table-column label="类型" width="120">
          <template #default="{ row }">
            <el-tag type="info">{{ formatType(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="售价" width="120" />
        <el-table-column label="面额/次数" width="140">
          <template #default="{ row }">
            <span v-if="row.type === 'stored'">{{ row.balance ?? '-' }}</span>
            <span v-else>{{ row.times ?? '-' }} 次</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'warning'">{{ row.enabled ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="140">
          <template #default="{ row }">
            {{ formatCreatedAt(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="330" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="openEdit(row)">编辑</el-button>
            <el-button size="small" type="warning" plain @click="openDeduct(row)">扣款</el-button>
            <el-button size="small" type="primary" plain @click="onToggle(row)">
              {{ row.enabled ? '停用' : '启用' }}
            </el-button>
            <el-button size="small" type="danger" plain @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="deductOpen" title="扣款" width="460px">
      <el-form ref="deductRef" :model="deductForm" :rules="deductRules" label-width="90px">
        <el-form-item label="会员卡">
          <div class="deduct-summary">
            <div class="deduct-summary__name">{{ deductTarget?.name ?? '-' }}</div>
            <div class="deduct-summary__meta">
              <span>手机号：{{ deductTarget?.phone ?? '-' }}</span>
              <span>类型：{{ deductTarget ? formatType(deductTarget.type) : '-' }}</span>
            </div>
          </div>
        </el-form-item>

        <el-form-item v-if="deductTarget?.type === 'stored'" label="扣款金额" prop="amount">
          <el-input-number v-model="deductForm.amount" :min="1" :step="10" style="width: 100%" />
          <div class="deduct-hint">当前余额：{{ deductTarget?.balance ?? 0 }}</div>
        </el-form-item>

        <el-form-item v-else label="扣除次数" prop="times">
          <el-input-number v-model="deductForm.times" :min="1" :step="1" style="width: 100%" />
          <div class="deduct-hint">当前剩余：{{ deductTarget?.times ?? 0 }} 次</div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="deductOpen = false">取消</el-button>
        <el-button type="primary" :loading="deductLoading" @click="onDeductSubmit">确认扣款</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="dialogOpen" :title="dialogTitle" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="卡名称" prop="name">
          <el-input v-model="form.name" placeholder="例如：储值卡（通用）" />
        </el-form-item>

        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" placeholder="选填，用于绑定会员" maxlength="11" />
        </el-form-item>

        <el-form-item label="卡类型" prop="type">
          <el-radio-group v-model="form.type">
            <el-radio value="stored">储值卡</el-radio>
            <el-radio value="times">次卡</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item label="售价" prop="price">
          <el-input-number v-model="form.price" :min="1" :step="10" style="width: 100%" />
        </el-form-item>

        <el-form-item v-if="form.type === 'stored'" label="面额">
          <el-input-number v-model="form.balance" :min="1" :step="10" style="width: 100%" />
        </el-form-item>

        <el-form-item v-else label="次数">
          <el-input-number v-model="form.times" :min="1" :step="1" style="width: 100%" />
        </el-form-item>

        <el-form-item label="状态">
          <el-switch v-model="form.enabled" active-text="启用" inactive-text="停用" />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="form.note" type="textarea" :rows="3" placeholder="选填" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogOpen = false">取消</el-button>
        <el-button type="primary" @click="onSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: grid;
  gap: 12px;
}

.toolbar {
  :deep(.el-card__body) {
    padding: 14px;
  }
}

.toolbar__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.toolbar__left {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.deduct-summary {
  display: grid;
  gap: 4px;
  padding: 8px 10px;
  border-radius: 10px;
  background: #f9fafb;
  border: 1px solid #eef2f7;
  width: 100%;
}
.deduct-summary__name {
  font-weight: 800;
  color: #111827;
}
.deduct-summary__meta {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 12px;
  color: #6b7280;
}
.deduct-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
}
</style>

