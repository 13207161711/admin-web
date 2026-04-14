<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getDashboardStats, type DashboardStats } from '../api/dashboard'
import { ElMessage } from 'element-plus'

const router = useRouter()

const stats = ref<DashboardStats>({
  todayNewCards: 0,
  totalCards: 0,
  enabledCards: 0,
})

const loading = ref(false)

async function loadStats() {
  loading.value = true
  try {
    const res = await getDashboardStats()
    if (res.code === 0) {
      stats.value = res.data
    } else {
      ElMessage.error(res.message || '获取统计数据失败')
    }
  } catch (err) {
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadStats()
})
</script>

<template>
  <div class="page">
    <div class="hero">
      <div class="hero__title">欢迎回来</div>
      <div class="hero__sub">先把"会员卡管理"做扎实，后续再逐步补齐其它模块。</div>
      <div class="hero__actions">
        <el-button type="primary" @click="router.push('/member-cards')">去管理会员卡</el-button>
      </div>
    </div>

    <el-row :gutter="12">
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="stat" v-loading="loading">
          <div class="stat__label">今日新增会员卡</div>
          <div class="stat__value">{{ stats.todayNewCards }}</div>
          <div class="stat__hint">今日新创建的会员卡数量</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="stat" v-loading="loading">
          <div class="stat__label">在售卡种</div>
          <div class="stat__value">{{ stats.enabledCards }}</div>
          <div class="stat__hint">当前启用的会员卡类型</div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="8">
        <el-card class="stat" v-loading="loading">
          <div class="stat__label">总会员数</div>
          <div class="stat__value">{{ stats.totalCards }}</div>
          <div class="stat__hint">系统中所有会员卡总数</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: grid;
  gap: 12px;
}

.hero {
  padding: 18px;
  border-radius: 14px;
  background:
    radial-gradient(900px 420px at 0% 0%, rgba(99, 102, 241, 0.18), transparent 60%),
    radial-gradient(900px 420px at 100% 0%, rgba(236, 72, 153, 0.14), transparent 60%),
    #ffffff;
  border: 1px solid #e5e7eb;
}
.hero__title {
  font-size: 20px;
  font-weight: 900;
  color: #111827;
}
.hero__sub {
  margin-top: 6px;
  color: #6b7280;
}
.hero__actions {
  margin-top: 12px;
}

.stat__label {
  font-size: 13px;
  color: #6b7280;
}
.stat__value {
  margin-top: 8px;
  font-size: 26px;
  font-weight: 900;
  color: #111827;
}
.stat__hint {
  margin-top: 6px;
  font-size: 12px;
  color: #9ca3af;
}
</style>
