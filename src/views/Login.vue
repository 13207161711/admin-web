<script setup lang="ts">
import { reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { login } from '../api/auth'
import { useRoute, useRouter } from 'vue-router'

type LoginForm = {
  username: string
  password: string
}

const shopName = '发美发店'

const formRef = ref<FormInstance>()
const loading = ref(false)
const router = useRouter()
const route = useRoute()

const form = reactive<LoginForm>({
  username: '',
  password: '',
})

const rules: FormRules<LoginForm> = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
}

async function onSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (ok) => {
    if (!ok) return
    loading.value = true
    try {
      await login({ username: form.username, password: form.password })
      ElMessage.success('登录成功')
      const redirect = (route.query.redirect as string | undefined) ?? '/dashboard'
      await router.replace(redirect)
    } finally {
      loading.value = false
    }
  })
}
</script>

<template>
  <div class="login-page">
    <div class="decor-circle-1"></div>
    <div class="decor-circle-2"></div>
    <div class="login-card">
      <div class="brand">
        <div class="brand__title">{{ shopName }}</div>
        <div class="brand__sub">后台管理系统</div>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" status-icon>
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="账号" autocomplete="username" clearable />
        </el-form-item>

        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            placeholder="密码"
            autocomplete="current-password"
            show-password
            @keyup.enter="onSubmit"
          />
        </el-form-item>

        <el-button type="primary" :loading="loading" style="width: 100%" @click="onSubmit">
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  position: relative;
  overflow: hidden;
  /* 静态渐变背景，使用更少的颜色停止点 */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
}

/* 装饰性圆点 - 使用 transform 优化性能 */
.login-page::before,
.login-page::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  will-change: transform;
}

.login-page::before {
  width: 500px;
  height: 500px;
  background: rgba(255, 255, 255, 0.08);
  top: -150px;
  right: -150px;
}

.login-page::after {
  width: 350px;
  height: 350px;
  background: rgba(255, 255, 255, 0.05);
  bottom: -100px;
  left: -100px;
}

/* 简化的装饰元素 */
.login-page .decor-circle-1,
.login-page .decor-circle-2 {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  will-change: transform;
}

.login-page .decor-circle-1 {
  width: 200px;
  height: 200px;
  background: rgba(255, 255, 255, 0.06);
  top: 20%;
  left: 10%;
}

.login-page .decor-circle-2 {
  width: 150px;
  height: 150px;
  background: rgba(255, 255, 255, 0.04);
  bottom: 30%;
  right: 15%;
}

.login-card {
  width: min(420px, 100%);
  padding: 32px 32px 28px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.2),
    0 2px 8px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  position: relative;
  z-index: 1;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-2px);
  box-shadow: 
    0 12px 40px rgba(0, 0, 0, 0.25),
    0 4px 12px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
}

.brand {
  margin-bottom: 24px;
  text-align: center;
}
.brand__title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
.brand__sub {
  margin-top: 8px;
  font-size: 14px;
  color: #6b7280;
  letter-spacing: 0.5px;
}
</style>

