<template>
  <div class="chat-area" ref="chatArea">
    <div v-if="store.messages.length === 0" class="welcome-msg">
      <div class="welcome-title">灵识已启</div>
      <div class="welcome-sub">请向器灵传讯，以开启灵识对话</div>
    </div>
    <div v-for="msg in store.messages" :key="msg.id" class="chat-msg" :class="msg.role">
      <div class="msg-bubble">
        <div class="msg-sender">{{ msg.role === 'user' ? '青云子 · 传讯' : '玄灵 · 灵识回复' }}</div>
        <div class="msg-content" v-html="renderContent(msg.content)"></div>
        <div class="msg-time">{{ msg.time }}</div>
      </div>
    </div>
    <div v-if="store.isThinking" class="chat-msg spirit">
      <div class="msg-bubble">
        <div class="msg-sender">玄灵 · 灵识回复</div>
        <div style="color: var(--thinking)">灵识运转中<span class="thinking-dots">...</span></div>
      </div>
    </div>
  </div>
  <div class="chat-input-area">
    <div class="chat-input-wrapper">
      <textarea
        class="chat-input"
        v-model="input"
        rows="1"
        placeholder="在此刻写灵文..."
        @keydown.enter.exact.prevent="send"
        @input="autoResize"
        ref="inputEl"
        :disabled="store.isThinking"
      ></textarea>
      <button class="send-btn" @click="send" title="传讯印鉴" :disabled="store.isThinking">印</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, watch, onMounted } from 'vue'
import { useAppStore } from '@/stores/app'
import { chat, chatStream, ensureHermes } from '@/composables/useHermes'

const store = useAppStore()
const input = ref('')
const chatArea = ref<HTMLElement>()
const inputEl = ref<HTMLTextAreaElement>()
const useStream = ref(false) // 是否使用流式输出

onMounted(async () => {
  // 尝试启动 Hermes
  await ensureHermes()
})

async function send() {
  const text = input.value.trim()
  if (!text || store.isThinking) return

  store.addMessage('user', text)
  input.value = ''
  if (inputEl.value) inputEl.value.style.height = 'auto'

  await nextTick()
  scrollToBottom()

  if (useStream.value) {
    // 流式输出
    store.isThinking = true
    let fullContent = ''
    const msgId = Date.now().toString()
    const now = new Date()
    const time = formatTime(now)

    store.messages.push({ id: msgId, role: 'spirit', content: '', time })

    await chatStream(
      text,
      (token) => {
        fullContent += token
        const msg = store.messages.find(m => m.id === msgId)
        if (msg) msg.content = fullContent
        scrollToBottom()
      },
      () => {
        store.isThinking = false
      },
    )
  } else {
    // 非流式
    const reply = await chat(text)
    store.addMessage('spirit', reply)
  }

  await nextTick()
  scrollToBottom()
}

function scrollToBottom() {
  if (chatArea.value) {
    chatArea.value.scrollTop = chatArea.value.scrollHeight
  }
}

function autoResize(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = 'auto'
  el.style.height = Math.min(el.scrollHeight, 100) + 'px'
}

function formatTime(d: Date): string {
  return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`
}

function renderContent(text: string): string {
  // 简单 Markdown: 代码块、粗体、行内代码
  return text
    .replace(/```([\s\S]*?)```/g, '<pre style="background:rgba(42,95,138,0.1);padding:8px;border-radius:4px;margin:6px 0;overflow-x:auto;font-size:12px">$1</pre>')
    .replace(/`([^`]+)`/g, '<code style="background:rgba(42,95,138,0.15);padding:1px 4px;border-radius:2px;font-size:12px">$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>')
}

watch(() => store.messages.length, () => {
  nextTick(scrollToBottom)
})
</script>

<style scoped>
.thinking-dots {
  animation: dots 1.5s infinite;
}
@keyframes dots {
  0%, 20% { content: '.'; }
  40% { content: '..'; }
  60%, 100% { content: '...'; }
}
.msg-content { line-height: 1.8; }
.msg-content pre { white-space: pre-wrap; word-break: break-all; }
</style>
