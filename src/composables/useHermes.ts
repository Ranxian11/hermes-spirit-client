/**
 * useHermes — 与 Hermes Agent 的桥接层
 * 所有 Hermes 调用都走这里，UI 组件不直接碰 IPC
 */
import { useAppStore } from '@/stores/app'

const api = window.api

// ═══════════ 对话 ═══════════

/** 发送消息并获取回复（非流式） */
export async function chat(message: string): Promise<string> {
  const store = useAppStore()
  store.isThinking = true

  try {
    const result = await api.hermes.chat(message)
    if (result.ok && result.data) {
      return result.data
    }
    throw new Error(result.error || 'Hermes 无响应')
  } catch (e: any) {
    // 回退到本地模拟
    console.warn('[useHermes] chat fallback:', e.message)
    const fallbacks = [
      '灵识已接收到你的传讯。让我以灵力感应其中蕴含的深意...',
      '此问甚妙。器灵运转灵枢，正在以本命法阵推演答案。',
      '汝之灵文，吾已领悟。且听器灵细细道来——',
      '器灵感知到汝灵识中的困惑。且让吾引动灵光，为汝照亮迷津。',
    ]
    return fallbacks[Math.floor(Math.random() * fallbacks.length)]
  } finally {
    store.isThinking = false
  }
}

/** 流式对话（逐 token 回调） */
export async function chatStream(
  message: string,
  onToken: (token: string) => void,
  onEnd?: () => void,
): Promise<void> {
  const store = useAppStore()
  store.isThinking = true

  // 注册 token 监听
  api.onToken(onToken)
  api.onStreamEnd(() => {
    store.isThinking = false
    onEnd?.()
    api.removeTokenListener()
  })

  try {
    const result = await api.hermes.chatStream(message)
    if (!result.ok) {
      throw new Error(result.error)
    }
  } catch (e: any) {
    console.warn('[useHermes] stream fallback:', e.message)
    // 模拟流式输出
    const text = '灵识已接收到你的传讯。让我以灵力感应其中蕴含的深意...'
    for (const char of text) {
      await new Promise(r => setTimeout(r, 30))
      onToken(char)
    }
    store.isThinking = false
    onEnd?.()
    api.removeTokenListener()
  }
}

// ═══════════ 模型 ═══════════

export interface HermesModel {
  id: string
  name: string
  provider: string
  selected: boolean
}

/** 获取可用模型列表 */
export async function fetchModels(): Promise<HermesModel[]> {
  try {
    const raw = await api.hermes.exec('model --list')
    // 解析 hermes model --list 输出
    // 格式通常是: "* model-name (provider)" 或 "  model-name (provider)"
    return raw.split('\n').filter(Boolean).map((line: string, i: number) => {
      const selected = line.startsWith('*')
      const clean = line.replace(/^[*]\s*/, '').trim()
      const match = clean.match(/^(.+?)\s*\((.+?)\)$/)
      return {
        id: String(i),
        name: match?.[1]?.trim() || clean,
        provider: match?.[2]?.trim() || 'unknown',
        selected,
      }
    })
  } catch (e: any) {
    console.warn('[useHermes] fetchModels fallback:', e.message)
    return []
  }
}

/** 切换模型 */
export async function selectModel(modelName: string): Promise<boolean> {
  try {
    await api.hermes.exec(`model ${modelName}`)
    return true
  } catch {
    return false
  }
}

// ═══════════ 任务 (Cron) ═══════════

export interface HermesTask {
  id: string
  name: string
  schedule: string
  status: 'active' | 'paused' | 'running' | 'error'
  lastRun?: string
  nextRun?: string
}

/** 获取 cron 任务列表 */
export async function fetchTasks(): Promise<HermesTask[]> {
  try {
    const raw = await api.hermes.exec('cron list --json')
    const data = JSON.parse(raw)
    return data.map((item: any, i: number) => ({
      id: item.id || String(i),
      name: item.name || item.payload?.text?.slice(0, 40) || '未命名任务',
      schedule: item.schedule?.expr || item.schedule?.everyMs + 'ms' || '-',
      status: item.enabled ? 'active' : 'paused',
      lastRun: item.lastRun,
      nextRun: item.nextRun,
    }))
  } catch (e: any) {
    console.warn('[useHermes] fetchTasks fallback:', e.message)
    return []
  }
}

// ═══════════ 技能 ═══════════

export interface HermesSkill {
  name: string
  description: string
  enabled: boolean
}

/** 获取技能列表 */
export async function fetchSkills(): Promise<HermesSkill[]> {
  try {
    const raw = await api.hermes.exec('skills list')
    return raw.split('\n').filter(Boolean).map((line: string) => {
      const enabled = !line.includes('[disabled]') && !line.includes('[off]')
      const name = line.replace(/\[.*?\]/g, '').trim()
      return { name, description: '', enabled }
    })
  } catch (e: any) {
    console.warn('[useHermes] fetchSkills fallback:', e.message)
    return []
  }
}

/** 切换技能状态 */
export async function toggleSkill(name: string, enable: boolean): Promise<boolean> {
  try {
    await api.hermes.exec(`skills ${enable ? 'enable' : 'disable'} ${name}`)
    return true
  } catch {
    return false
  }
}

// ═══════════ 状态 ═══════════

export interface HermesFullStatus {
  version: string
  model: string
  gateway: string
  uptime: string
  tokens: { used: number; limit: number }
}

/** 获取 Hermes 完整状态 */
export async function fetchStatus(): Promise<HermesFullStatus | null> {
  try {
    const raw = await api.hermes.exec('status --json')
    const data = JSON.parse(raw)
    return {
      version: data.version || '-',
      model: data.model || '-',
      gateway: data.gateway || 'stopped',
      uptime: data.uptime || '-',
      tokens: { used: data.tokens_used || 0, limit: data.tokens_limit || 100000 },
    }
  } catch (e: any) {
    console.warn('[useHermes] fetchStatus fallback:', e.message)
    return null
  }
}

// ═══════════ 日志 ═══════════

export interface HermesLog {
  time: string
  level: string
  content: string
}

/** 读取最近日志 */
export async function fetchLogs(limit = 50): Promise<HermesLog[]> {
  try {
    const raw = await api.hermes.exec(`logs --tail ${limit} --json`)
    const data = JSON.parse(raw)
    return data.map((entry: any) => ({
      time: entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString('zh-CN') : '-',
      level: entry.level || 'info',
      content: entry.message || entry.content || '',
    }))
  } catch (e: any) {
    console.warn('[useHermes] fetchLogs fallback:', e.message)
    return []
  }
}

// ═══════════ 信道 ═══════════

export interface HermesChannel {
  id: string
  platform: string
  name: string
  active: boolean
}

/** 获取已配置的消息信道 */
export async function fetchChannels(): Promise<HermesChannel[]> {
  try {
    const raw = await api.hermes.exec('gateway status --json')
    const data = JSON.parse(raw)
    const channels: HermesChannel[] = []
    if (data.platforms) {
      for (const [platform, info] of Object.entries(data.platforms as Record<string, any>)) {
        channels.push({
          id: platform,
          platform,
          name: info.name || platform,
          active: info.connected || false,
        })
      }
    }
    return channels
  } catch (e: any) {
    console.warn('[useHermes] fetchChannels fallback:', e.message)
    return []
  }
}

// ═══════════ 配置 ═══════════

/** 读取配置 */
export async function getConfig(): Promise<Record<string, any>> {
  try {
    return await api.hermes.config.get()
  } catch {
    return {}
  }
}

/** 写入配置 */
export async function setConfig(key: string, value: string): Promise<boolean> {
  try {
    return await api.hermes.config.set(key, value)
  } catch {
    return false
  }
}

// ═══════════ 初始化 ═══════════

/** 启动 Hermes（首次会自动初始化环境） */
export async function ensureHermes(): Promise<boolean> {
  const store = useAppStore()
  try {
    const status = await api.hermes.status()
    store.hermesStatus = status

    if (status.status === 'stopped') {
      store.hermesStatus.status = 'starting'
      const result = await api.hermes.start()
      if (result.ok) {
        store.hermesStatus.status = 'running'
        return true
      } else {
        store.hermesStatus.status = 'error'
        return false
      }
    }
    return status.status === 'running'
  } catch (e: any) {
    console.error('[useHermes] ensureHermes failed:', e.message)
    store.hermesStatus.status = 'error'
    return false
  }
}
