<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { listDeductRecords, type DeductRecord } from '../../api/deductRecords'
import { exportToExcel } from '../../utils/export'
import { Download } from '@element-plus/icons-vue'

const loading = ref(false)
const list = ref<DeductRecord[]>([])
const total = ref(0)

const query = reactive({
  phone: '',
  startDate: '',
  endDate: '',
  page: 1,
  pageSize: 20,
})

const dateRange = computed({
  get: () => {
    if (query.startDate && query.endDate) {
      return [query.startDate, query.endDate]
    }
    return null
  },
  set: (val: string[] | null) => {
    if (val && val.length === 2) {
      query.startDate = val[0]
      query.endDate = val[1]
    } else {
      query.startDate = ''
      query.endDate = ''
    }
  },
})

async function fetchList() {
  loading.value = true
  try {
    const res = await listDeductRecords({
      phone: query.phone || undefined,
      startDate: query.startDate || undefined,
      endDate: query.endDate || undefined,
      page: query.page,
      pageSize: query.pageSize,
    })
    if (res.code === 0) {
      list.value = res.data.list
      total.value = res.data.total
    } else {
      ElMessage.error(res.message || '获取扣款记录失败')
    }
  } catch (e) {
    ElMessage.error('获取扣款记录失败')
  } finally {
    loading.value = false
  }
}

function onReset() {
  query.phone = ''
  query.startDate = ''
  query.endDate = ''
  dateRange.value = null
  query.page = 1
  fetchList()
}

// 导出 Excel
function onExport() {
  if (list.value.length === 0) {
    ElMessage.warning('没有数据可导出')
    return
  }
  
  const exportData = list.value.map(record => ({
    '记录ID': record.id,
    '会员卡ID': record.cardId,
    '卡名称': record.cardName,
    '手机号': record.phone,
    '卡类型': record.type === 'stored' ? '储值卡' : '次卡',
    '扣款金额（元）': record.amount ?? '-',
    '扣除次数': record.times ?? '-',
    '扣款前余额': record.beforeBalance ?? '-',
    '扣款后余额': record.afterBalance ?? '-',
    '扣款前次数': record.beforeTimes ?? '-',
    '扣款后次数': record.afterTimes ?? '-',
    '备注': record.remark ?? '',
    '扣款时间': new Date(record.createdAt).toLocaleString('zh-CN'),
  }))
  
  exportToExcel(exportData, '扣款记录', '扣款记录')
  ElMessage.success('导出成功')
}

function formatType(type: 'stored' | 'times') {
  return type === 'stored' ? '储值卡' : '次卡'
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

fetchList()
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="header__title">扣款记录</div>
      <el-button :icon="Download" @click="onExport">导出 Excel</el-button>
    </div>

    <el-card class="filter" shadow="never">
      <el-form inline>
        <el-form-item label="手机号">
          <el-input v-model="query.phone" placeholder="请输入手机号" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="fetchList">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" v-loading="loading">
      <el-table :data="list" stripe>
        <el-table-column type="index" label="#" width="60" />
        <el-table-column label="会员卡" min-width="150">
          <template #default="{ row }">
            <div class="card-info">
              <div class="card-info__name">{{ row.cardName }}</div>
              <div class="card-info__phone">{{ row.phone }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.type === 'stored' ? 'primary' : 'success'" size="small">
              {{ formatType(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="扣款内容" width="120">
          <template #default="{ row }">
            <span v-if="row.type === 'stored'" class="deduct-amount">-{{ row.amount }} 元</span>
            <span v-else class="deduct-times">-{{ row.times }} 次</span>
          </template>
        </el-table-column>
        <el-table-column label="变动前" width="100">
          <template #default="{ row }">
            <span v-if="row.type === 'stored'">{{ row.beforeBalance }} 元</span>
            <span v-else>{{ row.beforeTimes }} 次</span>
          </template>
        </el-table-column>
        <el-table-column label="变动后" width="100">
          <template #default="{ row }">
            <span v-if="row.type === 'stored'">{{ row.afterBalance }} 元</span>
            <span v-else>{{ row.afterTimes }} 次</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
        <el-table-column label="扣款时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next"
          @change="fetchList"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: grid;
  gap: 12px;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.header__title {
  font-size: 18px;
  font-weight: 800;
  color: #111827;
}

.filter {
  :deep(.el-card__body) {
    padding-bottom: 0;
  }
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.card-info__name {
  font-weight: 600;
  color: #111827;
}
.card-info__phone {
  font-size: 12px;
  color: #6b7280;
}

.deduct-amount {
  color: #ef4444;
  font-weight: 600;
}
.deduct-times {
  color: #f59e0b;
  font-weight: 600;
}

.pagination {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
