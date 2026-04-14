<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Upload, DataAnalysis } from '@element-plus/icons-vue'

const version = ref('1.0.0')
const exporting = ref(false)
const importing = ref(false)
const fileInput = ref<HTMLInputElement>()

// 导出数据备份
async function onExportData() {
  exporting.value = true
  try {
    if (!window.desktop?.db) {
      // Web 模式：从 localStorage 导出
      const data = {
        cards: JSON.parse(localStorage.getItem('fameifa_member_cards') || '[]'),
        seq: parseInt(localStorage.getItem('fameifa_card_seq') || '0'),
        deductRecords: JSON.parse(localStorage.getItem('fameifa_deduct_records') || '[]'),
        deductSeq: parseInt(localStorage.getItem('fameifa_deduct_seq') || '0'),
        exportTime: new Date().toISOString(),
        version: '1.0.0',
      }
      downloadJson(data, `发美发数据备份_${new Date().toISOString().split('T')[0]}`)
    } else {
      // 桌面模式：从文件导出
      const data = await window.desktop.db.get()
      const exportData = {
        ...data,
        exportTime: new Date().toISOString(),
        version: '1.0.0',
      }
      downloadJson(exportData, `发美发数据备份_${new Date().toISOString().split('T')[0]}`)
    }
    ElMessage.success('数据备份成功')
  } catch (err) {
    console.error('导出失败:', err)
    ElMessage.error('数据备份失败')
  } finally {
    exporting.value = false
  }
}

// 下载 JSON 文件
function downloadJson(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

// 选择文件导入
function onSelectFile() {
  fileInput.value?.click()
}

// 导入数据
async function onImportData(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  // 确认导入
  try {
    await ElMessageBox.confirm(
      '导入数据将覆盖现有数据，请确保已备份重要数据。是否继续？',
      '警告',
      { type: 'warning', confirmButtonText: '确认导入' }
    )
  } catch {
    input.value = ''
    return
  }

  importing.value = true
  try {
    const content = await file.text()
    const data = JSON.parse(content)

    // 验证数据格式
    if (!data.cards || !Array.isArray(data.cards)) {
      throw new Error('数据格式错误：缺少会员卡数据')
    }

    if (!window.desktop?.db) {
      // Web 模式：导入到 localStorage
      localStorage.setItem('fameifa_member_cards', JSON.stringify(data.cards))
      localStorage.setItem('fameifa_card_seq', String(data.seq || 0))
      localStorage.setItem('fameifa_deduct_records', JSON.stringify(data.deductRecords || []))
      localStorage.setItem('fameifa_deduct_seq', String(data.deductSeq || 0))
    } else {
      // 桌面模式：导入到文件
      await window.desktop.db.set({
        cards: data.cards,
        seq: data.seq || 0,
        deductRecords: data.deductRecords || [],
        deductSeq: data.deductSeq || 0,
      })
    }

    ElMessage.success('数据导入成功，请刷新页面')
    
    // 询问是否刷新
    setTimeout(async () => {
      try {
        await ElMessageBox.confirm('数据已导入，是否立即刷新页面？', '提示', {
          confirmButtonText: '立即刷新',
          cancelButtonText: '稍后手动刷新',
        })
        location.reload()
      } catch {
        // 用户选择不刷新
      }
    }, 500)
  } catch (err) {
    console.error('导入失败:', err)
    ElMessage.error(err instanceof Error ? err.message : '数据导入失败')
  } finally {
    importing.value = false
    input.value = ''
  }
}

// 查看数据存储位置
function openDataPath() {
  if (window.desktop) {
    // 桌面版显示路径
    ElMessageBox.alert(
      '数据文件存储在以下位置：\n\nWindows:\n%APPDATA%\\发美发后台\\data\\database.json\n\n数据文件可直接复制备份，卸载前请导出备份。',
      '数据存储位置',
      { confirmButtonText: '知道了' }
    )
  } else {
    // Web 版提示
    ElMessageBox.alert(
      'Web 版本数据存储在浏览器 localStorage 中。\n\n建议定期导出备份，或切换到桌面版以获得更好的数据安全性。',
      '数据存储位置',
      { confirmButtonText: '知道了' }
    )
  }
}
</script>

<template>
  <div class="page">
    <div class="header">
      <div class="header__title">系统设置</div>
    </div>

    <el-row :gutter="16">
      <!-- 数据备份 -->
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <el-icon><DataAnalysis /></el-icon>
              <span>数据备份与恢复</span>
            </div>
          </template>

          <div class="setting-item">
            <div class="setting-item__info">
              <div class="setting-item__title">导出数据备份</div>
              <div class="setting-item__desc">
                将会员卡数据和扣款记录导出为 JSON 文件，用于备份或迁移
              </div>
            </div>
            <el-button :icon="Download" :loading="exporting" @click="onExportData">
              导出备份
            </el-button>
          </div>

          <el-divider />

          <div class="setting-item">
            <div class="setting-item__info">
              <div class="setting-item__title">导入数据备份</div>
              <div class="setting-item__desc">
                从 JSON 文件恢复数据，将覆盖现有数据，请先备份
              </div>
            </div>
            <el-button :icon="Upload" :loading="importing" @click="onSelectFile">
              导入备份
            </el-button>
            <input
              ref="fileInput"
              type="file"
              accept=".json"
              style="display: none"
              @change="onImportData"
            />
          </div>

          <el-divider />

          <div class="setting-item">
            <div class="setting-item__info">
              <div class="setting-item__title">数据存储位置</div>
              <div class="setting-item__desc">
                查看数据文件存储路径，便于手动备份
              </div>
            </div>
            <el-button text @click="openDataPath">查看位置</el-button>
          </div>
        </el-card>
      </el-col>

      <!-- 关于 -->
      <el-col :xs="24" :md="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>关于系统</span>
            </div>
          </template>

          <div class="about">
            <div class="about__logo">发</div>
            <div class="about__name">发美发后台管理系统</div>
            <div class="about__version">版本 {{ version }}</div>
            <div class="about__desc">
              专为美发店设计的会员卡管理系统，支持储值卡和次卡管理、
              扣款记录、数据导出等功能。
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped lang="scss">
.page {
  display: grid;
  gap: 16px;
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

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.setting-item__info {
  flex: 1;
}
.setting-item__title {
  font-weight: 600;
  color: #111827;
  margin-bottom: 4px;
}
.setting-item__desc {
  font-size: 13px;
  color: #6b7280;
  line-height: 1.5;
}

.about {
  text-align: center;
  padding: 24px;
}
.about__logo {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 900;
  color: white;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  margin: 0 auto 16px;
}
.about__name {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
  margin-bottom: 4px;
}
.about__version {
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 16px;
}
.about__desc {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.6;
  max-width: 400px;
  margin: 0 auto;
}
</style>
