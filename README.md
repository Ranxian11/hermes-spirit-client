# 器灵 · 智能中枢

Hermes Agent Windows PC 客户端，以「器灵」修仙风格 UI 包装 [Hermes Agent](https://github.com/NousResearch/hermes-agent)。

## 技术栈

| 层级 | 技术 |
|------|------|
| 客户端框架 | Electron 33 |
| UI 框架 | Vue 3 + TypeScript + Pinia |
| 样式 | 从原始 HTML 设计迁移的 CSS |
| Hermes 运行时 | 嵌入式 Python 3.11 + MinGit |
| 打包 | electron-builder + NSIS |

## 项目结构

```
hermes-spirit/
├── electron/              # Electron 主进程
│   ├── main.ts            # 窗口管理 + IPC
│   ├── hermes-manager.ts  # Hermes 生命周期管理
│   └── preload.ts         # 安全桥接
├── src/                   # Vue 3 渲染进程
│   ├── App.vue            # 根组件
│   ├── components/        # 器灵 UI 组件
│   ├── stores/            # Pinia 状态管理
│   └── assets/styles/     # 器灵主题 CSS
├── runtime/               # 嵌入式运行时（构建时生成）
│   ├── python/            # 嵌入式 Python 3.11
│   ├── git/               # MinGit for Windows
│   └── hermes-agent/      # Hermes Agent 源码
└── scripts/               # 构建脚本
```

## 开发

### 前置条件

- Node.js 22+
- npm

### 安装依赖

```bash
npm install
```

### 构建运行时（首次）

```powershell
# 在 Windows 上运行，下载 Python + Git + Hermes Agent 到 runtime/
powershell -ExecutionPolicy Bypass -File scripts/build-runtime.ps1
```

### 开发模式

```bash
npm run dev          # 启动 Vite dev server (UI 热更新)
npm run electron:dev # 启动 Electron + Vite
```

### 打包

```bash
npm run electron:build
```

输出：`release/hermes-spirit-setup-1.0.0.exe`

## 模块

| 模块 | 功能 | 对应 Hermes 命令 |
|------|------|------------------|
| 灵识对话 | AI 对话 | `hermes chat` |
| 玄令任务 | 任务管理 | `hermes cron` |
| 灵枢模型 | 模型切换 | `hermes model` |
| 传讯信道 | 消息网关 | `hermes gateway` |
| 器灵技典 | 技能管理 | `hermes skills` |
| 灵境日志 | 运行日志 | `hermes logs` |
| 灵能消耗 | Token 统计 | `hermes status` |
| 仙僚名录 | 用户管理 | - |
| 法诀终端 | 命令行 | `hermes exec` |

## 首次启动流程

1. 解压嵌入式 Python + Git
2. 创建虚拟环境 (`python -m venv`)
3. 安装 Hermes Agent (`pip install -e .[all]`)
4. 引导配置 API Key
5. 启动 Hermes Web Server

## 架构

```
┌────────────────────────────────────┐
│         Electron (器灵 UI)          │
│  ┌──────────────────────────────┐  │
│  │   Vue 3 + Pinia (渲染进程)   │  │
│  └────────────┬─────────────────┘  │
│               │ IPC                │
│  ┌────────────┴─────────────────┐  │
│  │   HermesManager (主进程)      │  │
│  │   - 管理 Python venv          │  │
│  │   - 启动/停止 Hermes          │  │
│  │   - CLI 子进程通信            │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
```
