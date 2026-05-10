<template>
  <div class="log-area">
    <div class="section-header">
      <div class="section-title">灵境日志</div>
      <div style="display:flex;gap:8px">
        <button class="btn-ancient" @click="refresh" :disabled="loading">
          {{ loading ? '刷新中...' : '刷新' }}
        </button>
        <button class="btn-ancient" @click="store.showFloat('清简 · 日志已清空')">清简</button>
        <button class="btn-ancient" @click="exportLogs">录卷</button>
      </div>
    </div>

    <!-- Hermes 日志 -->
    <div v-if="logs.length > 0">
      <div v-for="(log, i) in logs" :key="i" class="log-line">
        <span class="log-time">{{ log.time }}</span>
        <span class="log-level" :class="log.level">{{ levelLabel[log.level] || log.level }}</span>
        <span class="log-content">{{ log.content }}</span>
      </div>
    </div>

    <!-- 回退：静态日志 -->
    <div v-if="!loading && logs.length === 0">
      <div v-for="(log, i) in store.logs" :key="i" class="log-line">
        <span class="log-time">{{ log.time }}</span>
        <span class="log-level" :class="log.level">{{ levelLabel[log.level] }}</span>
        <span class="log-content">{{ log.content }}</span>
      </div>
    </div>

    <!-- 加载提示 -->
    <div v-if="loading" style="text-align:center;padding:12px;color:var(--text-dim);font-size:12px">
      正在读取灵境日志...
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { fetchLogs, type HermesLog } from '@/composables/useHermes'

const store = useAppStore()
const loading = ref(false)
const logs = ref<HermesLog[]>([])

const levelLabel: Record<string, string> = {
  info: '普通', hint: '提示', warn: '警告', error: '报错',
  debug: '调试', warning: '警告', critical: '严重',
}

onMounted(refresh)

async function refresh() {
  loading.value = true
  try {
    logs.value = await fetchLogs(100)
  } catch {}
  loading.value = false
}

function exportLogs() {
  const text = logs.value.map(l => `[${l.time}] [${l.level}] ${l.content}`).join('\n')
  const blob = new Blob([text], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `hermes-logs-${Date.now()}.txt`; a.click()
  URL.revokeObjectURL(url)
  store.showFloat('录卷 · 日志已导出')
}
</script>
