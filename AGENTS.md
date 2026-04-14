# AGENTS.md

This file provides guidance for AI coding agents working with this codebase.

## Project Overview

这是一个名为「发美发」的美发店后台管理系统。项目采用 Vue 3 + TypeScript + Vite 技术栈，同时支持 Web 版本和 Electron 桌面版本。

当前已实现的功能包括：
- 用户登录（基于 Token 的认证）
- 会员卡管理（储值卡、次卡）
- 扣款功能（支持语音播报）

## Technology Stack

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| 语言 | TypeScript 5.x |
| 构建工具 | Vite 8.x |
| UI 组件库 | Element Plus 2.x |
| 路由 | Vue Router 4.x |
| 状态管理 | Pinia 3.x（已安装，待扩展使用） |
| HTTP 客户端 | Axios |
| 样式 | SCSS |
| 桌面端 | Electron 37.x |
| 包管理器 | pnpm |
| Mock 数据 | vite-plugin-mock + mockjs |

## Project Structure

```
admin-web/
├── src/
│   ├── api/               # API 接口模块
│   │   ├── auth.ts        # 认证相关接口
│   │   ├── http.ts        # Axios 配置和 Token 管理
│   │   └── memberCards.ts # 会员卡管理接口
│   ├── assets/            # 静态资源（图片等）
│   ├── components/        # 可复用组件
│   ├── router/            # 路由配置
│   │   └── index.ts       # 路由定义和导航守卫
│   ├── styles/            # 全局样式
│   │   └── global.scss    # 全局 SCSS 样式
│   ├── types/             # TypeScript 类型定义
│   │   └── desktop.d.ts   # Electron 桌面端类型扩展
│   ├── views/             # 页面级组件
│   │   ├── layout/        # 布局组件
│   │   │   └── Layout.vue # 侧边栏 + 顶部栏布局
│   │   ├── member-cards/  # 会员卡管理模块
│   │   │   └── MemberCards.vue
│   │   ├── Dashboard.vue  # 仪表盘首页
│   │   └── Login.vue      # 登录页面
│   ├── App.vue            # 根组件
│   └── main.ts            # 应用入口
├── electron/              # Electron 桌面端代码
│   ├── main.cjs           # 主进程入口
│   └── preload.cjs        # 预加载脚本
├── mock/                  # Mock API 接口
│   ├── auth.ts            # 认证 Mock 接口
│   ├── memberCards.ts     # 会员卡 Mock 接口
│   └── menu.ts            # 菜单 Mock 接口
├── public/                # 公共静态文件
├── dist/                  # Web 构建输出（Vite）
├── release/               # Electron 构建输出
├── index.html             # HTML 入口
├── vite.config.ts         # Vite 配置
├── package.json           # 项目配置和脚本
└── tsconfig*.json         # TypeScript 配置
```

## Build Commands

### Web 开发模式
```bash
pnpm dev
```
启动 Vite 开发服务器，默认地址 `http://localhost:5173`

### Web 生产构建
```bash
pnpm build
```
运行 TypeScript 类型检查并构建，输出到 `dist/` 目录

### 预览生产构建
```bash
pnpm preview
```
在本地预览生产构建结果

### 桌面端开发模式
```bash
pnpm dev:desktop
```
同时启动 Vite 开发服务器和 Electron，自动打开桌面窗口并开启 DevTools

### 桌面端打包（Windows）
```bash
pnpm pack:win
```
先执行 Web 构建，然后使用 electron-builder 打包 Windows 安装程序（NSIS），输出到 `release/` 目录

## Architecture Details

### 认证机制
- 基于 JWT Token 的认证
- Token 存储在 localStorage，键名为 `admin_token`
- Axios 请求拦截器自动添加 `Authorization: Bearer <token>` 请求头
- 路由导航守卫检查登录状态，未登录自动跳转登录页

### 路由结构
| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | 重定向到 `/dashboard` | 根路径自动跳转 |
| `/login` | Login.vue | 登录页（公开访问） |
| `/dashboard` | Dashboard.vue | 仪表盘首页（需登录） |
| `/member-cards` | MemberCards.vue | 会员卡管理（需登录） |

### API 规范
- 统一返回格式：`{ code: number, message: string, data: T }`
- `code === 0` 表示成功，非零表示失败
- HTTP 状态码统一 200，业务错误通过 `code` 字段区分

### 会员卡数据模型
```typescript
type MemberCard = {
  id: number
  name: string          // 卡名称
  phone: string         // 绑定的手机号
  type: 'stored' | 'times'  // 储值卡或次卡
  price: number         // 售价
  balance?: number      // 储值卡余额
  times?: number        // 次卡剩余次数
  enabled: boolean      // 启用状态
  note?: string         // 备注
  createdAt: string     // 创建时间 ISO 格式
}
```

## Development Conventions

### 代码风格
1. **Vue 组件**：使用 `<script setup lang="ts">` 语法
2. **样式**：使用 `scoped lang="scss"`，组件级样式隔离
3. **语言**：UI 显示使用中文，代码注释使用中文
4. **TypeScript**：启用严格模式，`strict: true`，检查未使用的变量和参数

### 命名规范
- 组件名：PascalCase（如 `MemberCards.vue`）
- 文件名：小写驼峰或短横线（如 `memberCards.ts`）
- API 函数：小写驼峰（如 `listMemberCards`）
- 类型名：PascalCase（如 `MemberCard`）

### Mock 接口开发
- Mock 文件放在 `mock/` 目录
- 使用 `vite-plugin-mock` 提供的 `MockMethod` 类型
- 统一使用 `ok()` 和 `fail()` 辅助函数构造响应
- 支持模拟网络延迟（`timeout` 字段，单位毫秒）

## Testing Strategy

当前项目**未配置**自动化测试。测试依赖：
- 手动测试登录流程
- Mock 接口验证业务逻辑
- 使用演示账号测试：`admin` / `123456`

如需添加测试，可考虑：
- Vitest（单元测试）
- Playwright（E2E 测试）

## Security Considerations

1. **Token 存储**：使用 localStorage，存在 XSS 风险，生产环境建议使用 httpOnly cookie
2. **Electron 安全**：
   - 启用 `contextIsolation: true`
   - 禁用 `nodeIntegration: false`
   - 使用预加载脚本（preload.cjs）进行主进程与渲染进程通信
3. **输入验证**：手机号使用正则 `/^1\d{10}$/` 验证
4. **演示账号**：当前使用硬编码账号（admin/123456），生产环境需移除

## Desktop (Electron) Architecture

### 主进程 (main.cjs)
- 创建主窗口，尺寸 1200x800，最小尺寸 1000x700
- 开发模式加载 `http://localhost:5173`
- 生产模式加载本地 `dist/index.html`
- 已预留 IPC 接口 `app:getVersion` 用于获取应用版本

### 预加载脚本 (preload.cjs)
- 通过 `contextBridge` 暴露 `window.desktop` API
- 当前仅暴露 `getVersion()` 方法

### 类型扩展
`src/types/desktop.d.ts` 扩展了全局 Window 接口：
```typescript
declare global {
  interface Window {
    desktop?: {
      getVersion: () => Promise<string>
    }
  }
}
```

## Environment Variables

项目暂未配置环境变量。如需添加，可在 Vite 中使用 `import.meta.env`：
- `.env` - 通用环境变量
- `.env.development` - 开发环境
- `.env.production` - 生产环境

## Deployment

### Web 部署
构建输出 `dist/` 目录为纯静态文件，可部署到任意静态托管服务：
- Nginx
- GitHub Pages
- Vercel / Netlify
- CDN

### 桌面端部署
执行 `pnpm pack:win` 生成 Windows 安装程序（`.exe`），位于 `release/` 目录。

## TODO / Future Enhancements

根据代码注释和当前实现，以下功能待开发：
- 预约管理模块
- 客户管理模块
- 员工管理模块
- 系统设置模块
- 订单管理模块
- 统计数据接入真实后端
- Pinia 状态管理扩展
- NProgress 路由进度条

## References

- [Vue 3 文档](https://vuejs.org/)
- [Element Plus 文档](https://element-plus.org/)
- [Vite 文档](https://vite.dev/)
- [Electron 文档](https://www.electronjs.org/)
