<template>
  <div class="token-area">
    <div class="section-header">
      <div class="section-title">灵能消耗</div>
      <button class="btn-ancient" @click="refresh" :disabled="loading">
        {{ loading ? '感应中...' : '重新感应' }}
      </button>
    </div>
    <div class="token-display">
      <div class="token-visual">
        <div class="token-fill" :style="{ width: usagePercent + '%' }"></div>
      </div>
      <div class="token-stats">
        <div class="token-stat">
          <div class="token-stat-value cyan">{{ formatNum(status?.tokens.used ?? fallbackUsed) }}</div>
          <div class="token-stat-label">今 日 用 量</div>
        </div>
        <div class="token-stat">
          <div class="token-stat-value blue">{{ status?.model ?? '灵枢·初阶' }}</div>
          <div class="token-stat-label">当 前 灵 枢</div>
        </div>
        <div class="token-stat">
          <div class="token-stat-value muted">{{ status?.version ?? 'v0.13.0' }}</div>
          <div class="token-stat-label">版 本 号</div>
        </div>
      </div>

      <!-- 详细信息 -->
      <div v-if="status" style="margin-top:30px;text-align:left;max-width:400px;margin-left:auto;margin-right:auto">
        <div class="data-row">
          <span class="data-label">网关状态</span>
          <span class="data-value" :class="status.gateway === 'running' ? 'highlight' : ''">{{ status.gateway }}</span>
        </div>
        <div class="data-row">
          <span class="data-label">运行时间</span>
          <span class="data-value">{{ status.uptime }}</span>
        </div>
        <div class="data-row">
          <span class="data-label">Token 配额</span>
          <span class="data-value">{{ formatNum(status.tokens.limit) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { fetchStatus, type HermesFullStatus } from '@/composables/useHermes'

const loading = ref(false)
const status = ref<HermesFullStatus | null>(null)
const fallbackUsed = 62480

const usagePercent = computed(() => {
  if (status.value && status.value.tokens.limit > 0) {
    return Math.min(100, (status.value.tokens.used / status.value.tokens.limit) * 100)
  }
  return 62
})

function formatNum(n: number): string {
  return n.toLocaleString('zh-CN')
}

onMounted(refresh)

async function refresh() {
  loading.value = true
  try {
    status.value = await fetchStatus()
  } catch {}
  loading.value = false
}
</script>
