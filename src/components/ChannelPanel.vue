<template>
  <div class="channel-area">
    <div class="section-header">
      <div class="section-title">传讯信道</div>
      <div style="display:flex;gap:8px">
        <button class="btn-ancient" @click="refresh" :disabled="loading">
          {{ loading ? '扫描中...' : '重新扫描' }}
        </button>
        <button class="btn-ancient" @click="store.showFloat('启信道 · 灵脉开合中')">启信道</button>
      </div>
    </div>

    <!-- Hermes 信道 -->
    <div v-if="channels.length > 0">
      <div class="channel-section-title">已 连 接 信 道</div>
      <div
        v-for="ch in channels"
        :key="ch.id"
        class="channel-item"
        :class="{ active: ch.active }"
      >
        <div class="channel-dot"></div>
        <div class="channel-name">{{ ch.name }}</div>
        <div class="channel-rune">{{ platformIcon(ch.platform) }} {{ ch.platform }}</div>
      </div>
    </div>

    <!-- 回退：静态信道 -->
    <div v-if="!loading && channels.length === 0">
      <div class="channel-section-title">公 共 信 道</div>
      <div
        v-for="ch in publicChannels"
        :key="ch.id"
        class="channel-item"
        :class="{ active: ch.active }"
        @click="setActive(ch.id)"
      >
        <div class="channel-dot"></div>
        <div class="channel-name">{{ ch.name }}</div>
        <div class="channel-rune">≡ 公</div>
      </div>
      <div class="channel-section-title">私 有 信 道</div>
      <div
        v-for="ch in privateChannels"
        :key="ch.id"
        class="channel-item"
        :class="{ active: ch.active }"
        @click="setActive(ch.id)"
      >
        <div class="channel-dot"></div>
        <div class="channel-name">{{ ch.name }}</div>
        <div class="channel-rune">◆ 私</div>
      </div>
    </div>

    <div v-if="loading" style="text-align:center;padding:12px;color:var(--text-dim);font-size:12px">
      正在扫描灵脉信道...
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { fetchChannels, type HermesChannel } from '@/composables/useHermes'

const store = useAppStore()
const loading = ref(false)
const channels = ref<HermesChannel[]>([])

const publicChannels = computed(() => store.channels.filter(c => c.type === 'public'))
const privateChannels = computed(() => store.channels.filter(c => c.type === 'private'))

const platformIcons: Record<string, string> = {
  telegram: '✈', discord: '🎮', slack: '💬', whatsapp: '📱', signal: '🔒', webchat: '🌐',
}

function platformIcon(p: string): string {
  return platformIcons[p.toLowerCase()] || '📡'
}

onMounted(refresh)

async function refresh() {
  loading.value = true
  try {
    channels.value = await fetchChannels()
  } catch {}
  loading.value = false
}

function setActive(id: string) {
  store.channels.forEach(c => { c.active = c.id === id })
}
</script>
