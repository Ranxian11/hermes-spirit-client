<template>
  <!-- ═══ TOP BAR ═══ -->
  <div class="topbar">
    <div class="topbar-left">
      <div class="topbar-logo">
        <svg viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14" stroke="rgba(42,95,138,0.5)" stroke-width="0.8"/>
          <circle cx="16" cy="16" r="10" stroke="rgba(84,184,232,0.3)" stroke-width="0.5" stroke-dasharray="3 2"/>
          <path d="M16 4 L18 12 L16 10 L14 12 Z" fill="rgba(84,184,232,0.4)"/>
          <circle cx="16" cy="16" r="3" fill="rgba(42,95,138,0.4)"/>
          <circle cx="16" cy="16" r="1.5" fill="rgba(84,184,232,0.6)"/>
        </svg>
      </div>
      <div class="topbar-title">器灵 · 智能中枢</div>
    </div>
    <div class="topbar-right">
      <div class="status-indicator" :style="{ color: store.statusColor, borderColor: store.statusColor + '33' }">
        <div class="status-dot" :style="{ background: store.statusColor }"></div>
        <span>{{ store.statusText }}</span>
      </div>
      <div class="window-controls">
        <button class="window-btn" @click="api.window.minimize" title="最小化">─</button>
        <button class="window-btn" @click="api.window.maximize" title="最大化">□</button>
        <button class="window-btn close" @click="api.window.close" title="关闭">✕</button>
      </div>
    </div>
  </div>

  <!-- ═══ APP LAYOUT ═══ -->
  <div class="app-layout">
    <!-- LEFT SIDEBAR -->
    <div class="sidebar">
      <div class="sidebar-section-title">· 核心 ·</div>
      <button
        v-for="item in navItems.core"
        :key="item.id"
        class="nav-item"
        :class="{ active: store.activeModule === item.id }"
        @click="store.switchModule(item.id)"
      >
        <div class="nav-icon">{{ item.icon }}</div>
        <span>{{ item.label }}</span>
      </button>

      <div class="sidebar-section-title" style="margin-top:8px">· 扩展 ·</div>
      <button
        v-for="item in navItems.ext"
        :key="item.id"
        class="nav-item"
        :class="{ active: store.activeModule === item.id }"
        @click="store.switchModule(item.id)"
      >
        <div class="nav-icon">{{ item.icon }}</div>
        <span>{{ item.label }}</span>
      </button>

      <div class="sidebar-section-title" style="margin-top:8px">· 管理 ·</div>
      <button
        v-for="item in navItems.mgmt"
        :key="item.id"
        class="nav-item"
        :class="{ active: store.activeModule === item.id }"
        @click="store.switchModule(item.id)"
      >
        <div class="nav-icon">{{ item.icon }}</div>
        <span>{{ item.label }}</span>
      </button>
    </div>

    <!-- MAIN CONTENT -->
    <div class="main-content">
      <!-- Spirit Zone -->
      <SpiritZone :thinking="store.isThinking" />

      <!-- Chat -->
      <div class="module-panel" :class="{ active: store.activeModule === 'chat' }">
        <ChatPanel />
      </div>

      <!-- Task -->
      <div class="module-panel" :class="{ active: store.activeModule === 'task' }">
        <TaskPanel />
      </div>

      <!-- Model -->
      <div class="module-panel" :class="{ active: store.activeModule === 'model' }">
        <ModelPanel />
      </div>

      <!-- Channel -->
      <div class="module-panel" :class="{ active: store.activeModule === 'channel' }">
        <ChannelPanel />
      </div>

      <!-- Skill -->
      <div class="module-panel" :class="{ active: store.activeModule === 'skill' }">
        <SkillPanel />
      </div>

      <!-- Log -->
      <div class="module-panel" :class="{ active: store.activeModule === 'log' }">
        <LogPanel />
      </div>

      <!-- Token -->
      <div class="module-panel" :class="{ active: store.activeModule === 'token' }">
        <TokenPanel />
      </div>

      <!-- Agent -->
      <div class="module-panel" :class="{ active: store.activeModule === 'agent' }">
        <AgentPanel />
      </div>

      <!-- Terminal -->
      <div class="module-panel" :class="{ active: store.activeModule === 'terminal' }">
        <TerminalPanel />
      </div>
    </div>

    <!-- RIGHT SIDEBAR TOGGLE -->
    <div class="right-toggle" :class="{ shifted: store.rightSidebarOpen }" @click="store.toggleRightSidebar()">
      {{ store.rightSidebarOpen ? '▶' : '◀' }}
    </div>

    <!-- RIGHT SIDEBAR -->
    <div class="right-sidebar" :class="{ expanded: store.rightSidebarOpen }">
      <div class="right-sidebar-inner">
        <div class="data-section">
          <div class="data-section-title">灵 能 概 览</div>
          <div class="data-row">
            <div class="data-label">今日灵能</div>
            <div class="data-value highlight">62,480</div>
          </div>
          <div class="data-row">
            <div class="data-label">灵蕴剩余</div>
            <div class="data-value">37,520</div>
          </div>
        </div>
        <div class="data-section">
          <div class="data-section-title">当 前 状 态</div>
          <div class="data-row">
            <div class="data-label">连接频道</div>
            <div class="data-value">灵虚广场</div>
          </div>
          <div class="data-row">
            <div class="data-label">灵枢模型</div>
            <div class="data-value blue">灵枢·初阶</div>
          </div>
          <div class="data-row">
            <div class="data-label">在线仙僚</div>
            <div class="data-value">4 / 6</div>
          </div>
        </div>
        <div class="data-section">
          <div class="data-section-title">器 灵 信 息</div>
          <div class="data-row">
            <div class="data-label">器灵名号</div>
            <div class="data-value blue">玄灵</div>
          </div>
          <div class="data-row">
            <div class="data-label">修为境界</div>
            <div class="data-value highlight">化神中期</div>
          </div>
          <div class="data-row">
            <div class="data-label">灵识等级</div>
            <div class="data-value">Lv. 7</div>
          </div>
        </div>
        <div class="data-section">
          <div class="data-section-title">运 行 参 数</div>
          <div class="data-row">
            <div class="data-label">Hermes 状态</div>
            <div class="data-value highlight">{{ store.statusText }}</div>
          </div>
          <div class="data-row">
            <div class="data-label">灵力储备</div>
            <div class="data-value">87%</div>
          </div>
          <div class="data-row">
            <div class="data-label">运行时间</div>
            <div class="data-value">3h 24m</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- FLOAT MESSAGE -->
  <div v-if="store.floatMsg" class="float-msg">{{ store.floatMsg }}</div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import SpiritZone from '@/components/SpiritZone.vue'
import ChatPanel from '@/components/ChatPanel.vue'
import TaskPanel from '@/components/TaskPanel.vue'
import ModelPanel from '@/components/ModelPanel.vue'
import ChannelPanel from '@/components/ChannelPanel.vue'
import SkillPanel from '@/components/SkillPanel.vue'
import LogPanel from '@/components/LogPanel.vue'
import TokenPanel from '@/components/TokenPanel.vue'
import AgentPanel from '@/components/AgentPanel.vue'
import TerminalPanel from '@/components/TerminalPanel.vue'
import type { ModuleId } from '@/types'

const store = useAppStore()
const api = window.api

const navItems: { core: { id: ModuleId; icon: string; label: string }[]; ext: { id: ModuleId; icon: string; label: string }[]; mgmt: { id: ModuleId; icon: string; label: string }[] } = {
  core: [
    { id: 'chat', icon: '◈', label: '灵识对话' },
    { id: 'task', icon: '📜', label: '玄令任务' },
    { id: 'model', icon: '⬡', label: '灵枢模型' },
    { id: 'channel', icon: '〰', label: '传讯信道' },
  ],
  ext: [
    { id: 'skill', icon: '✦', label: '器灵技典' },
    { id: 'log', icon: '☰', label: '灵境日志' },
    { id: 'token', icon: '◉', label: '灵能消耗' },
  ],
  mgmt: [
    { id: 'agent', icon: '웃', label: '仙僚名录' },
    { id: 'terminal', icon: '⌨', label: '法诀终端' },
  ],
}

onMounted(async () => {
  // 检查 Hermes 状态
  try {
    const status = await api.hermes.status()
    store.hermesStatus = status
  } catch {}
})
</script>
