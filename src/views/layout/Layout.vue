<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { clearToken } from '../../api/http'
import { ElMessageBox } from 'element-plus'
import {
  DataBoard,
  CreditCard,
  List,
  Setting,
  Fold,
  Expand,
  SwitchButton,
} from '@element-plus/icons-vue'

type MenuItem = {
  index: string
  title: string
  icon?: unknown
}

const route = useRoute()
const router = useRouter()
const collapsed = ref(false)

const activeMenu = computed(() => route.path)

const menus: MenuItem[] = [
  { index: '/dashboard', title: '主页', icon: DataBoard },
  { index: '/member-cards', title: '会员卡管理', icon: CreditCard },
  { index: '/deduct-records', title: '扣款记录', icon: List },
  { index: '/settings', title: '系统设置', icon: Setting },
]

async function onLogout() {
  await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' })
  clearToken()
  await router.replace('/login')
}
</script>

<template>
  <el-container class="layout">
    <el-aside class="layout__aside" :width="collapsed ? '64px' : '220px'">
      <div class="brand" :class="{ 'brand--collapsed': collapsed }">
        <div class="brand__logo">发</div>
        <div v-if="!collapsed" class="brand__text">
          <div class="brand__name">发美发</div>
          <div class="brand__sub">后台管理</div>
        </div>
      </div>

      <el-menu
        :default-active="activeMenu"
        class="menu"
        :collapse="collapsed"
        router
      >
        <el-menu-item v-for="m in menus" :key="m.index" :index="m.index">
          <el-icon v-if="m.icon"><component :is="m.icon" /></el-icon>
          <span>{{ m.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="layout__header">
        <div class="header__left">
          <el-button text class="collapse-btn" @click="collapsed = !collapsed">
            <el-icon>
              <component :is="collapsed ? Expand : Fold" />
            </el-icon>
          </el-button>
          <div class="header__title">发美发后台</div>
        </div>

        <div class="header__right">
          <el-button text @click="onLogout">
            <el-icon><SwitchButton /></el-icon>
            退出
          </el-button>
        </div>
      </el-header>

      <el-main class="layout__main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped lang="scss">
.layout {
  min-height: 100vh;
  background: #f5f7fa;
}

.layout__aside {
  background: #0b1220;
  color: #e5e7eb;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}
.brand--collapsed {
  justify-content: center;
}
.brand__logo {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-weight: 900;
  background: linear-gradient(135deg, #6366f1, #ec4899);
}
.brand__name {
  font-weight: 800;
  letter-spacing: 0.4px;
}
.brand__sub {
  font-size: 12px;
  opacity: 0.75;
  margin-top: 2px;
}

.menu {
  border-right: 0;
  background: transparent;
}

:deep(.el-menu) {
  background: transparent;
}
:deep(.el-menu-item) {
  color: #e5e7eb;
}
:deep(.el-menu-item:hover) {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}
:deep(.el-menu-item.is-active) {
  background: rgba(99, 102, 241, 0.25);
  color: #fff;
}

.layout__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1px solid #e5e7eb;
}

.header__left {
  display: flex;
  align-items: center;
  gap: 10px;
}
.collapse-btn {
  font-size: 16px;
}
.header__title {
  font-weight: 700;
  color: #111827;
}
</style>

