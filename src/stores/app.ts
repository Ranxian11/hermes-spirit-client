import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ChatMessage, Task, Model, Channel, Skill, LogEntry, Agent, HermesStatus, ModuleId } from '@/types'

export const useAppStore = defineStore('app', () => {
  // ═══════════ 模块切换 ═══════════
  const activeModule = ref<ModuleId>('chat')
  const rightSidebarOpen = ref(false)

  // ═══════════ Hermes 状态 ═══════════
  const hermesStatus = ref<HermesStatus>({
    status: 'stopped',
    initialized: false,
    port: 19119,
    pid: null,
  })

  const statusText = computed(() => {
    switch (hermesStatus.value.status) {
      case 'running': return '灵脉连通'
      case 'starting': return '灵脉唤醒中'
      case 'error': return '灵脉断裂'
      default: return '灵脉休眠'
    }
  })

  const statusColor = computed(() => {
    switch (hermesStatus.value.status) {
      case 'running': return 'var(--status-ok)'
      case 'starting': return 'var(--status-thinking)'
      case 'error': return 'var(--status-err)'
      default: return 'var(--text-dim)'
    }
  })

  // ═══════════ 对话 ═══════════
  const messages = ref<ChatMessage[]>([])
  const isThinking = ref(false)
  const currentStream = ref('')

  // ═══════════ 任务 ═══════════
  const tasks = ref<Task[]>([
    { id: '1', name: '灵脉探测 · 东域三十六洞天', desc: '完成东域灵气浓度全息扫描', status: 'done' },
    { id: '2', name: '符文解析 · 太古禁制第七层', desc: '深度解读上古封印符文结构', status: 'running' },
    { id: '3', name: '丹方推演 · 九转还魂丹', desc: '基于古方进行灵药配比优化', status: 'pending' },
    { id: '4', name: '阵法构建 · 五行逆转大阵', desc: '灵力不足导致阵法崩溃', status: 'failed' },
    { id: '5', name: '典籍编纂 · 万灵图录卷三', desc: '整理南荒异兽资料并编入图录', status: 'pending' },
  ])

  // ═══════════ 模型 ═══════════
  const models = ref<Model[]>([
    { id: '1', name: '玄灵 · 初阶', rune: '符文标识：天乾一', desc: '基础对话与任务执行能力，适合日常灵识交互', selected: true },
    { id: '2', name: '玄灵 · 中阶', rune: '符文标识：地坤二', desc: '深度推理与复杂任务编排，支持多步链式思考', selected: false },
    { id: '3', name: '玄灵 · 高阶', rune: '符文标识：雷震三', desc: '全域能力解锁，支持代码、创作、分析等综合场景', selected: false },
    { id: '4', name: '玄灵 · 极境', rune: '符文标识：风巽四', desc: '顶级推理与创造能力，突破灵识边界', selected: false },
    { id: '5', name: '墨灵 · 速写', rune: '符文标识：水坎五', desc: '极速响应，轻量级灵识交互，低消耗高效率', selected: false },
    { id: '6', name: '金灵 · 铸器', rune: '符文标识：火离六', desc: '专精代码生成与调试，器灵专属编程助手', selected: false },
  ])

  // ═══════════ 信道 ═══════════
  const channels = ref<Channel[]>([
    { id: '1', name: '灵虚广场', type: 'public', active: true },
    { id: '2', name: '论道雅集', type: 'public', active: false },
    { id: '3', name: '万宝阁', type: 'public', active: false },
    { id: '4', name: '密室 · 张长老', type: 'private', active: false },
    { id: '5', name: '密室 · 李执事', type: 'private', active: false },
  ])

  // ═══════════ 技能 ═══════════
  const skills = ref<Skill[]>([
    { id: '1', name: '灵识感知', icon: '🔮', enabled: true },
    { id: '2', name: '雷法引渡', icon: '⚡', enabled: true },
    { id: '3', name: '典籍检索', icon: '📜', enabled: true },
    { id: '4', name: '剑意纵横', icon: '🗡', enabled: false },
    { id: '5', name: '灵网探知', icon: '🌐', enabled: true },
    { id: '6', name: '炼丹辅助', icon: '🏺', enabled: false },
    { id: '7', name: '护体结界', icon: '🛡', enabled: true },
    { id: '8', name: '时空回溯', icon: '🌀', enabled: false },
    { id: '9', name: '千里传音', icon: '📡', enabled: true },
  ])

  // ═══════════ 日志 ═══════════
  const logs = ref<LogEntry[]>([
    { time: '08:01:22', level: 'info', content: '灵识初始化完成，器灵玄灵已就位' },
    { time: '08:01:23', level: 'hint', content: '灵脉连通成功，延迟 12ms' },
    { time: '08:02:45', level: 'info', content: '用户「青云子」通过灵契认证进入系统' },
    { time: '08:05:11', level: 'warn', content: '灵能消耗已达今日阈值 75%，请注意节约' },
    { time: '08:07:33', level: 'info', content: '模型切换：灵枢·初阶 → 灵枢·高阶' },
    { time: '08:10:02', level: 'error', content: '阵法构建任务失败：灵力储备不足 (err_code: 0xAE07)' },
    { time: '08:12:44', level: 'hint', content: '新信道「论道雅集」已开放，当前在线 23 人' },
    { time: '08:15:18', level: 'info', content: '技能「灵识感知」升级至 Lv.3，感知范围扩大 40%' },
    { time: '08:18:06', level: 'warn', content: '检测到异常灵力波动，已启动护体结界' },
    { time: '08:20:31', level: 'info', content: '符文解析任务进度更新：67% → 第五层禁制已破解' },
  ])

  // ═══════════ 仙僚 ═══════════
  const agents = ref<Agent[]>([
    { id: '1', name: '青云子', code: '#LY-0042', role: 'admin', online: true },
    { id: '2', name: '紫霞仙子', code: '#LY-0087', role: 'user', online: true },
    { id: '3', name: '玄天道人', code: '#LY-0103', role: 'user', online: true },
    { id: '4', name: '苍松老祖', code: '#LY-0015', role: 'admin', online: false },
    { id: '5', name: '玉玲珑', code: '#LY-0256', role: 'user', online: true },
    { id: '6', name: '无名散修', code: '#LY-0489', role: 'user', online: false },
  ])

  // ═══════════ 浮动消息 ═══════════
  const floatMsg = ref<string | null>(null)
  let floatTimer: ReturnType<typeof setTimeout> | null = null

  function showFloat(text: string) {
    floatMsg.value = text
    if (floatTimer) clearTimeout(floatTimer)
    floatTimer = setTimeout(() => { floatMsg.value = null }, 3000)
  }

  // ═══════════ Actions ═══════════

  function switchModule(mod: ModuleId) {
    activeModule.value = mod
  }

  function toggleRightSidebar() {
    rightSidebarOpen.value = !rightSidebarOpen.value
  }

  function selectModel(id: string) {
    models.value.forEach(m => { m.selected = m.id === id })
    const selected = models.value.find(m => m.id === id)
    if (selected) showFloat(`灵枢已切换 · ${selected.name}`)
  }

  function toggleSkill(id: string) {
    const skill = skills.value.find(s => s.id === id)
    if (skill) {
      skill.enabled = !skill.enabled
      showFloat(`${skill.name} · 技能已${skill.enabled ? '启用' : '禁用'}`)
    }
  }

  function addMessage(role: 'user' | 'spirit', content: string) {
    const now = new Date()
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
    messages.value.push({
      id: Date.now().toString(),
      role,
      content,
      time,
    })
  }

  return {
    activeModule, rightSidebarOpen,
    hermesStatus, statusText, statusColor,
    messages, isThinking, currentStream,
    tasks, models, channels, skills, logs, agents,
    floatMsg, showFloat,
    switchModule, toggleRightSidebar, selectModel, toggleSkill, addMessage,
  }
})
