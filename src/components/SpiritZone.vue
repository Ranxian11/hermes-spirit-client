<template>
  <div class="spirit-zone" :class="{ thinking }">
    <div class="magic-circle-outer"></div>
    <div class="magic-circle"></div>
    <div class="spirit-figure">
      <div class="spirit-body"></div>
    </div>
    <div class="spirit-name">· 玄灵 ·</div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ thinking: boolean }>()
</script>
