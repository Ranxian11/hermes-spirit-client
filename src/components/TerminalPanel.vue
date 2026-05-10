<template>
  <div class="terminal-area">
    <div style="padding:8px 24px 0;display:flex;justify-content:space-between;align-items:center">
      <div class="section-title" style="font-family:'Ma Shan Zheng',cursive;font-size:18px;color:var(--cyan);letter-spacing:3px">法诀终端</div>
      <div style="display:flex;gap:8px">
        <button class="btn-ancient" @click="clear">清诀</button>
        <button class="btn-ancient" @click="store.showFloat('断法 · 执行已终止')">断法</button>
      </div>
    </div>
    <div class="terminal-output" ref="outputEl">
      <div v-for="(line, i) in lines" :key="i" class="terminal-line">
        <span class="terminal-prefix">玄灵 ⚚</span>
        <span class="terminal-text" :class="line.cls">{{ line.text }}</span>
      </div>
      <div v-if="executing" class="terminal-line">
        <span class="terminal-prefix">玄灵 ⚚</span>
        <span class="terminal-text" style="color:var(--thinking)">施法中...</span>
      </div>
    </div>
    <div class="terminal-input-area">
      <span style="color:var(--jade-light);font-size:13px;user-select:none;flex-shrink:0">玄灵 ⚚</span>
      <input
        class="terminal-input"
        v-model="input"
        placeholder="输入法诀..."
        @keydown.enter="exec"
        :disabled="executing"
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'

const store = useAppStore()
const input = ref('')
const outputEl = ref<HTMLElement>()
const executing = ref(false)
const history = ref<string[]>([])
const historyIdx = ref(-1)

interface TermLine { text: string; cls: string }
const lines = ref<TermLine[]>([
  { text: '法诀终端已就绪，输入指令以施法', cls: 'output' },
  { text: '输入 help 查看可用法诀', cls: '' },
])

// 本地快捷命令
const localCommands: Record<string, string> = {
  help: [
    '可用法诀:',
    '  help          显示此帮助',
    '  status        系统状态概览',
    '  models        可用模型列表',
    '  channels      已连接信道',
    '  skills        已启用技能',
    '  whoami        当前身份信息',
    '  clear         清空终端',
    '─────────────────────────────',
    '  其他指令将直接发送至 Hermes 执行',
  ].join('\n'),
  whoami: '灵契身份：青云子 (#LY-0042) | 权限：管理员',
}

async function exec() {
  const cmd = input.value.trim()
  if (!cmd || executing.value) return

  // 记录历史
  history.value.unshift(cmd)
  if (history.value.length > 100) history.value.pop()
  historyIdx.value = -1

  lines.value.push({ text: cmd, cls: '' })
  input.value = ''

  // 清空
  if (cmd === 'clear') {
    lines.value = [{ text: '终端已清空', cls: 'output' }]
    return
  }

  // 本地命令
  const local = localCommands[cmd.toLowerCase()]
  if (local) {
    lines.value.push({ text: local, cls: 'output' })
    scrollToBottom()
    return
  }

  // 执行 Hermes 命令
  executing.value = true
  try {
    const output = await window.api.hermes.exec(cmd)
    if (output) {
      // 按行分割，保留格式
      const outputLines = output.split('\n')
      for (const line of outputLines) {
        lines.value.push({ text: line, cls: 'output' })
      }
    } else {
      lines.value.push({ text: '(无输出)', cls: 'output' })
    }
  } catch (e: any) {
    lines.value.push({ text: `错误：${e.message || '执行失败'}`, cls: 'error' })
  } finally {
    executing.value = false
    scrollToBottom()
  }
}

function clear() {
  lines.value = [{ text: '终端已清空', cls: 'output' }]
  store.showFloat('清诀 · 终端已清空')
}

function scrollToBottom() {
  nextTick(() => {
    if (outputEl.value) outputEl.value.scrollTop = outputEl.value.scrollHeight
  })
}
</script>
