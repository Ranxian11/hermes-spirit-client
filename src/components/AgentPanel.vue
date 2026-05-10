<template>
  <div class="agent-area">
    <div class="section-header">
      <div class="section-title">仙僚名录</div>
    </div>
    <div class="agent-list">
      <div v-for="agent in store.agents" :key="agent.id" class="agent-item">
        <div class="agent-status" :class="agent.online ? 'online' : 'offline'"></div>
        <div class="agent-info">
          <div class="agent-name">{{ agent.name }}</div>
          <div class="agent-id">灵契 ID：{{ agent.code }}</div>
        </div>
        <div class="agent-role" :class="agent.role">{{ agent.role === 'admin' ? '管理员' : '普通仙僚' }}</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAppStore } from '@/stores/app'
const store = useAppStore()
</script>
