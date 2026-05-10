import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {
  // 窗口控制
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close'),
  },

  // Hermes 管理
  hermes: {
    status: () => ipcRenderer.invoke('hermes:status'),
    start: () => ipcRenderer.invoke('hermes:start'),
    stop: () => ipcRenderer.invoke('hermes:stop'),
    chat: (message: string) => ipcRenderer.invoke('hermes:chat', message),
    chatStream: (message: string) => ipcRenderer.invoke('hermes:chat-stream', message),
    config: {
      get: () => ipcRenderer.invoke('hermes:config:get'),
      set: (key: string, value: string) => ipcRenderer.invoke('hermes:config:set', key, value),
    },
    models: () => ipcRenderer.invoke('hermes:models'),
    exec: (command: string) => ipcRenderer.invoke('hermes:exec', command),
  },

  // 流式对话事件
  onToken: (callback: (token: string) => void) => {
    ipcRenderer.on('hermes:token', (_event, token) => callback(token))
  },
  onStreamEnd: (callback: () => void) => {
    ipcRenderer.on('hermes:stream-end', () => callback())
  },
  removeTokenListener: () => {
    ipcRenderer.removeAllListeners('hermes:token')
    ipcRenderer.removeAllListeners('hermes:stream-end')
  },
})
