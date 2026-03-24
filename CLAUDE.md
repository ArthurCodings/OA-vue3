# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## AI 能力配置

### MiniMax MCP 工具（强制使用）

所有涉及以下任务时，**必须**使用 MiniMax MCP 工具：

| 任务类型 | MCP 工具 | 说明 |
|---------|---------|------|
| **识图/图像理解** | `mcp__MiniMax__understand_image` | 分析图片内容、提取信息、描述界面 |
| **联网搜索** | `mcp__MiniMax__web_search` | 搜索最新信息、技术文档、解决方案 |
| **图片转文字（OCR）** | `mcp__MiniMax__understand_image` | 从截图、UI 中提取文字 |

**使用规则**：
- 用户发送截图/图片时 → 使用 `mcp__MiniMax__understand_image` 分析
- 需要搜索最新信息时 → 使用 `mcp__MiniMax__web_search`
- 禁止使用其他联网/识图工具（如 WebSearch 通用工具）

### Everything Claude Code Skills（强制检查）

**所有问题回答前**，必须检查是否有对应的 everything-claude-code skill：

1. **代码问题**：先调用 `Skill` 工具加载对应 skill（如 `everything-claude-code:coding-standards`、`everything-claude-code:frontend-patterns`）
2. **架构设计**：使用 `everything-claude-code:plan` 或 `everything-claude-code:backend-patterns`
3. **代码审查**：使用 `everything-claude-code:security-review`（安全相关）或 `everything-claude-code:coding-standards`
4. **测试相关**：使用 `everything-claude-code:tdd-workflow`
5. **Python/Go/Java**：分别使用对应语言的 coding-standards skill

**Skill 加载优先级**：
```
安全相关 → everything-claude-code:security-review
前端问题 → everything-claude-code:frontend-patterns
后端问题 → everything-claude-code:backend-patterns
通用编码 → everything-claude-code:coding-standards
测试相关 → everything-claude-code:tdd-workflow
Python    → everything-claude-code:python-patterns
Go        → everything-claude-code:golang-patterns
Java      → everything-claude-code:java-coding-standards
```

## 与用户交互原则

### 必须主动确认的情况

在执行以下操作前，**必须**先询问用户确认：

1. **涉及数据修改的操作**：
   - 删除文件、删除数据库记录
   - 批量修改代码
   - Git force push、reset

2. **涉及外部系统的操作**：
   - 调用外部 API
   - 部署到服务器
   - 修改环境配置

3. **涉及分支/提交的操作**：
   - 创建新分支
   - 合并分支
   - 创建 commit

4. **可能影响他人的操作**：
   - 修改公共组件
   - 修改 API 接口规范
   - 修改共享配置

### 建议确认的情况

以下情况建议主动询问，但可根据上下文判断是否需要：

1. 多方案选择时（如："你希望用 A 方案还是 B 方案？"）
2. 需求不明确时（先问清楚再动手）
3. 涉及用户体验/UI 变更时（最好有截图预览）

### 自动处理的情况

以下情况可直接执行，无需询问：

1. 单个文件的轻微修改（如修复拼写错误）
2. 代码格式化（lint:fix）
3. 查看代码、搜索文件
4. 调试用的 console.log（完成后提醒删除）

## 代码质量标准

### 基本要求

- **语法正确**：所有代码必须能通过 TypeScript 编译检查（`pnpm ts:check`）
- **类型安全**：优先使用显式类型，避免 `any`
- **命名规范**：使用有意义的英文命名，遵循项目已有的命名风格
- **代码整洁**：无死代码、无未使用的 import

### 代码审查清单（执行前自检）

- [ ] TypeScript 类型完整，无隐式 any
- [ ] 错误处理完善（try-catch、边界条件）
- [ ] 无硬编码（配置外置）
- [ ] 安全性检查（XSS、注入等）
- [ ] 符合项目已有代码风格

## 项目概述

芋道（RuoYi-Vue-Pro）Vue3 前端管理后台，基于 vue-element-plus-admin 二次开发。

- **技术栈**：Vue3 + TypeScript + Vite5 + Element Plus + Pinia + Vue Router4
- **包管理器**：pnpm（强制使用）
- **后端 API 前缀**：`/admin-api`（由 `VITE_API_URL` 配置）
- **后端地址**：默认 `http://localhost:48080`（由 `VITE_BASE_URL` 配置）

## 常用命令

```bash
# 安装依赖
pnpm install

# 本地开发（使用 .env.local）
pnpm dev

# 开发服务器（使用 .env.dev）
pnpm dev-server

# TypeScript 类型检查
pnpm ts:check

# 构建（按环境区分）
pnpm build          # 本地构建
pnpm build:test     # 测试环境
pnpm build:stage    # 预发布环境
pnpm build:prod     # 生产环境

# 代码检查与格式化
pnpm lint:eslint    # ESLint 检查并自动修复
pnpm lint:format    # Prettier 格式化
pnpm lint:style     # Stylelint 检查样式

# 清理
pnpm clean          # 删除 node_modules
pnpm clean:cache    # 删除 Vite 缓存
```

## 目录结构

```
src/
├── api/                    # API 接口定义（按后端模块划分）
│   ├── login/              # 登录认证
│   ├── system/             # 系统管理（用户、角色、菜单、部门等）
│   ├── bpm/                # 工作流（BPM）
│   ├── erp/                # ERP
│   ├── crm/                # CRM
│   ├── iot/                # 物联网
│   ├── ai/                 # AI 大模型
│   └── infra/              # 基础设施（文件、定时任务等）
├── views/                  # 页面视图（按后端模块组织）
│   ├── system/             # 系统管理模块
│   ├── bpm/                # 工作流模块
│   ├── erp/                # ERP 模块
│   └── ...
├── components/             # 通用组件
├── hooks/                  # 组合式函数（Vue Composition API）
├── router/                 # 路由配置
├── store/                  # Pinia 状态管理
│   └── modules/
│       ├── user.ts         # 用户状态（含 token 管理）
│       ├── permission.ts   # 权限/菜单路由
│       ├── dict.ts         # 字典缓存
│       └── tagsView.ts     # 多标签页状态
├── config/
│   └── axios/              # Axios 请求配置
│       ├── config.ts       # 超时、baseURL 等配置
│       ├── service.ts      # 请求/响应拦截器（含 token 刷新逻辑）
│       └── errorCode.ts    # 错误码映射
├── utils/                  # 工具函数
├── locales/               # 国际化语言包
├── App.vue
├── main.ts
└── permission.ts           # 路由守卫（含登录校验、动态路由加载）
```

## 架构要点

### 权限与路由

1. **动态路由**：登录后由后端返回菜单权限，前端根据权限动态生成路由
   - 入口：[permission.ts](src/permission.ts) 的 `router.beforeEach`
   - 路由生成：[store/modules/permission.ts](src/store/modules/permission.ts) 的 `generateRoutes()`
   - 缓存于 `wsCache`（WebStorage）

2. **Token 刷新机制**：
   - 访问令牌过期时自动刷新（[service.ts:154-196](src/config/axios/service.ts#L154-L196)）
   - 刷新期间请求队列等待，完成后重放
   - 白名单接口：`/login`、`/refresh-token`

3. **权限校验流程**：
   - 路由守卫检查 token 存在性
   - 无 token 重定向到登录页
   - 首次登录加载用户信息 + 菜单路由

### 请求封装

- Axios 实例通过 `service.ts` 统一封装
- 请求自动携带 `Authorization: Bearer {token}`
- 支持 `isToken: false` 跳过 token
- 支持 API 加密（`isEncrypt: true`）
- 响应自动解密（检测加密头）
- Blob/ArrayBuffer 响应（如 Excel 导出）直接返回

### 状态管理（Pinia）

- 使用传统写法（`defineStore` + `store` 分离）
- Store 访问方式：`useXxxStore(store)` → `useXxxStoreWithOut()`
- 持久化：部分 store 支持 `persist: true`（使用 pinia-plugin-persistedstate）

### 环境变量

| 文件 | 用途 |
|------|------|
| `.env` | 默认配置 |
| `.env.local` | 本地开发覆盖（不提交） |
| `.env.dev` | 开发服务器 |
| `.env.test` | 测试环境 |
| `.env.stage` | 预发布环境 |
| `.env.prod` | 生产环境 |

关键变量：
- `VITE_BASE_URL`：后端地址
- `VITE_API_URL`：API 前缀（默认 `/admin-api`）
- `VITE_DEV`：是否为开发模式

## 开发约定

### API 接口规范

```typescript
// src/api/模块名/功能名/index.ts
import request from '@/config/axios/service'
import type { ReqXXX, RespXXX } from './types'

// 获取列表
export const getXXXList = (params: ReqXXX) => {
  return request.get<RespXXX>({ url: '/xxx/page', params })
}

// 导出
export const exportXXX = async (params) => {
  return request.get({ url: '/xxx/export', params, responseType: 'blob' })
}
```

### 页面组件结构

```vue
<template>
  <!-- 搜索区域 -->
  <!-- 表格区域 -->
  <!-- 分页区域 -->
</template>

<script setup lang="ts">
// 引入 API
// 引入类型定义
// 定义响应式数据
// 定义方法
</script>
```

### 组件命名

- 业务组件：放在 `views/模块名/` 目录下
- 通用组件：放在 `components/` 目录下，使用 `ElPlus` 前缀避免冲突

## VS Code 推荐插件

| 插件 | 功能 |
|------|------|
| Vue - Official | Vue + TypeScript 支持 |
| UnoCSS | UnoCSS 支持 |
| Iconify IntelliSense | 图标预览 |
| i18n Ally | 国际化提示 |
| Stylelint | CSS 格式化 |
| Prettier | 代码格式化 |
| ESLint | 代码检查 |
| DotENV | env 文件高亮 |

## 注意事项

1. **后端需先启动**：前端开发需确保后端（48080 端口）已运行
2. **菜单权限**：新增页面需在「菜单管理」分配权限，否则普通用户无法访问
3. **字典数据**：部分下拉选项依赖字典（`dict_type` 表），需提前配置
4. **Element Plus 按需导入**：组件通过 `unplugin-vue-components` 自动导入，无需手动 import
5. **UnoCSS 原子样式**：优先使用 UnoCSS 类名，减少自定义 CSS

## 相关文档

- 后端上手：[ruoyi-vue-pro/若依-OA-上手清单.md](e:/Work/OA/ruoyi-vue-pro/若依-OA-上手清单.md)
- 父项目总览：[e:/Work/OA/CLAUDE.md](e:/Work/OA/CLAUDE.md)
