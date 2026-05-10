<template>
  <div class="task-area">
    <div class="section-header">
      <div class="section-title">玄令任务</div>
      <div style="display:flex;gap:8px">
        <button class="btn-ancient" @click="refresh" :disabled="loading">
          {{ loading ? '刷新中...' : '刷新' }}
        </button>
        <button class="btn-ancient" @click="store.showFloat('执笔书令 · 新任务已启')">执笔书令</button>
      </div>
    </div>

    <!-- 加载 -->
    <div v-if="loading && tasks.length === 0" style="text-align:center;padding:40px;color:var(--text-dim)">
      正在查询玄令...
    </div>

    <!-- Hermes 任务列表 -->
    <div v-if="tasks.length > 0" class="task-list">
      <div v-for="task in tasks" :key="task.id" class="task-item">
        <div class="task-status-icon" :class="statusMap[task.status]">
          {{ iconMap[task.status] }}
        </div>
        <div class="task-info">
          <div class="task-name">{{ task.name }}</div>
          <div class="task-desc">
            调度：{{ task.schedule }}
            <span v-if="task.lastRun"> · 上次执行：{{ task.lastRun }}</span>
          </div>
        </div>
        <div class="task-tag" :class="statusMap[task.status]">{{ labelMap[task.status] }}</div>
      </div>
    </div>

    <!-- 回退：静态数据 -->
    <div v-if="!loading && tasks.length === 0" class="task-list">
      <div v-for="task in store.tasks" :key="task.id" class="task-item">
        <div class="task-status-icon" :class="task.status">{{ iconMap[task.status] }}</div>
        <div class="task-info">
          <div class="task-name">{{ task.name }}</div>
          <div class="task-desc">{{ task.desc }}</div>
        </div>
        <div class="task-tag" :class="task.status">{{ labelMap[task.status] }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { fetchTasks, type HermesTask } from '@/composables/useHermes'

const store = useAppStore()
const loading = ref(false)
const tasks = ref<HermesTask[]>([])

const statusMap: Record<string, string> = { active: 'running', paused: 'pending', running: 'running', error: 'failed' }
const iconMap: Record<string, string> = { active: '◎', paused: '◇', running: '◎', error: '✕', pending: '◇', done: '✓', failed: '✕' }
const labelMap: Record<string, string> = { active: '活跃', paused: '已暂停', running: '执行中', error: '已失败', pending: '待执行', done: '已完成', failed: '已失败' }

onMounted(refresh)

async function refresh() {
  loading.value = true
  try {
    tasks.value = await fetchTasks()
  } catch {}
  loading.value = false
}
</script>
