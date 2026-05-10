<template>
  <div class="model-area">
    <div class="section-header">
      <div class="section-title">灵枢模型</div>
      <button class="btn-ancient" @click="refresh" :disabled="loading">
        {{ loading ? '感应中...' : '重新感应' }}
      </button>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading && hermesModels.length === 0" style="text-align:center;padding:40px;color:var(--text-dim)">
      正在感应可用灵枢...
    </div>

    <!-- Hermes 模型列表 -->
    <div v-if="hermesModels.length > 0" class="model-grid">
      <div
        v-for="model in hermesModels"
        :key="model.id"
        class="model-card"
        :class="{ selected: model.selected }"
        @click="onSelect(model)"
      >
        <div class="model-name">{{ model.name }}</div>
        <div class="model-rune">提供者：{{ model.provider }}</div>
        <div class="model-desc">{{ model.selected ? '当前激活中' : '点击切换至此灵枢' }}</div>
      </div>
    </div>

    <!-- 回退：内置模型列表 -->
    <div v-if="!loading && hermesModels.length === 0" class="model-grid">
      <div
        v-for="model in store.models"
        :key="model.id"
        class="model-card"
        :class="{ selected: model.selected }"
        @click="store.selectModel(model.id)"
      >
        <div class="model-name">{{ model.name }}</div>
        <div class="model-rune">{{ model.rune }}</div>
        <div class="model-desc">{{ model.desc }}</div>
      </div>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" style="text-align:center;padding:12px;color:var(--cinnabar);font-size:12px">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { fetchModels, selectModel as hermesSelectModel, type HermesModel } from '@/composables/useHermes'

const store = useAppStore()
const loading = ref(false)
const error = ref('')
const hermesModels = ref<HermesModel[]>([])

onMounted(refresh)

async function refresh() {
  loading.value = true
  error.value = ''
  try {
    const models = await fetchModels()
    hermesModels.value = models
  } catch (e: any) {
    error.value = `感应失败：${e.message}`
  } finally {
    loading.value = false
  }
}

async function onSelect(model: HermesModel) {
  if (model.selected) return
  loading.value = true
  error.value = ''
  try {
    const ok = await hermesSelectModel(model.name)
    if (ok) {
      hermesModels.value.forEach(m => { m.selected = m.id === model.id })
      store.showFloat(`灵枢已切换 · ${model.name}`)
    } else {
      error.value = '切换失败，请重试'
    }
  } catch (e: any) {
    error.value = `切换失败：${e.message}`
  } finally {
    loading.value = false
  }
}
</script>
