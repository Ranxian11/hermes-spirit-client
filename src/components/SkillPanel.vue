<template>
  <div class="skill-area">
    <div class="section-header">
      <div class="section-title">器灵技典</div>
      <button class="btn-ancient" @click="refresh" :disabled="loading">
        {{ loading ? '扫描中...' : '重新扫描' }}
      </button>
    </div>

    <!-- 加载 -->
    <div v-if="loading && skills.length === 0" style="text-align:center;padding:40px;color:var(--text-dim)">
      正在扫描器灵技典...
    </div>

    <!-- Hermes 技能列表 -->
    <div v-if="skills.length > 0" class="skill-grid">
      <div
        v-for="skill in skills"
        :key="skill.name"
        class="skill-card"
        :class="skill.enabled ? 'enabled' : 'disabled'"
        @click="onToggle(skill)"
      >
        <div class="skill-icon">{{ getIcon(skill.name) }}</div>
        <div class="skill-name">{{ skill.name }}</div>
        <div class="skill-status" :class="skill.enabled ? 'on' : 'off'">
          {{ skill.enabled ? '· 已启用 ·' : '· 未启用 ·' }}
        </div>
      </div>
    </div>

    <!-- 回退：静态技能 -->
    <div v-if="!loading && skills.length === 0" class="skill-grid">
      <div
        v-for="skill in store.skills"
        :key="skill.id"
        class="skill-card"
        :class="skill.enabled ? 'enabled' : 'disabled'"
        @click="store.toggleSkill(skill.id)"
      >
        <div class="skill-icon">{{ skill.icon }}</div>
        <div class="skill-name">{{ skill.name }}</div>
        <div class="skill-status" :class="skill.enabled ? 'on' : 'off'">
          {{ skill.enabled ? '· 已启用 ·' : '· 未启用 ·' }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { fetchSkills, toggleSkill as hermesToggleSkill, type HermesSkill } from '@/composables/useHermes'

const store = useAppStore()
const loading = ref(false)
const skills = ref<HermesSkill[]>([])

const iconMap: Record<string, string> = {
  browser: '🌐', terminal: '⌨', file: '📁', web: '🌐', code: '💻',
  memory: '🧠', image: '🎨', voice: '🎤', email: '📧', calendar: '📅',
  search: '🔍', github: '🐙', docker: '🐳', default: '✦',
}

function getIcon(name: string): string {
  const lower = name.toLowerCase()
  for (const [key, icon] of Object.entries(iconMap)) {
    if (lower.includes(key)) return icon
  }
  return iconMap.default
}

onMounted(refresh)

async function refresh() {
  loading.value = true
  try {
    skills.value = await fetchSkills()
  } catch {}
  loading.value = false
}

async function onToggle(skill: HermesSkill) {
  const newState = !skill.enabled
  const ok = await hermesToggleSkill(skill.name, newState)
  if (ok) {
    skill.enabled = newState
    store.showFloat(`${skill.name} · 技能已${newState ? '启用' : '禁用'}`)
  }
}
</script>
