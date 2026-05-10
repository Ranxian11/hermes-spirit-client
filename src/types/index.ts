export interface ChatMessage {
  id: string
  role: 'user' | 'spirit'
  content: string
  time: string
}

export interface Task {
  id: string
  name: string
  desc: string
  status: 'pending' | 'running' | 'done' | 'failed'
}

export interface Model {
  id: string
  name: string
  rune: string
  desc: string
  selected: boolean
}

export interface Channel {
  id: string
  name: string
  type: 'public' | 'private'
  active: boolean
}

export interface Skill {
  id: string
  name: string
  icon: string
  enabled: boolean
}

export interface LogEntry {
  time: string
  level: 'info' | 'hint' | 'warn' | 'error'
  content: string
}

export interface Agent {
  id: string
  name: string
  code: string
  role: 'admin' | 'user'
  online: boolean
}

export interface HermesStatus {
  status: 'stopped' | 'starting' | 'running' | 'error'
  initialized: boolean
  port: number
  pid: number | null
}

export type ModuleId = 'chat' | 'task' | 'model' | 'channel' | 'skill' | 'log' | 'token' | 'agent' | 'terminal'

declare global {
  interface Window {
    api: {
      window: {
        minimize: () => void
        maximize: () => void
        close: () => void
      }
      hermes: {
        status: () => Promise<HermesStatus>
        start: () => Promise<{ ok: boolean; error?: string }>
        stop: () => Promise<{ ok: boolean }>
        chat: (message: string) => Promise<{ ok: boolean; data?: string; error?: string }>
        chatStream: (message: string) => Promise<{ ok: boolean; error?: string }>
        config: {
          get: () => Promise<Record<string, any>>
          set: (key: string, value: string) => Promise<boolean>
        }
        models: () => Promise<string[]>
        exec: (command: string) => Promise<string>
      }
      onToken: (callback: (token: string) => void) => void
      onStreamEnd: (callback: () => void) => void
      removeTokenListener: () => void
    }
  }
}
