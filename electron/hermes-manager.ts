import { app } from 'electron'
import { spawn, execFile, ChildProcess } from 'child_process'
import path from 'path'
import fs from 'fs'
import http from 'http'

const HERMES_API_PORT = 19119

export class HermesManager {
  private process: ChildProcess | null = null
  private initialized = false
  private _status: 'stopped' | 'starting' | 'running' | 'error' = 'stopped'

  // ═══════════ 路径管理 ═══════════

  private get appData(): string {
    return path.join(app.getPath('localAppData'), 'hermes-spirit')
  }

  private get runtimePath(): string {
    return app.isPackaged
      ? path.join(process.resourcesPath, 'runtime')
      : path.join(__dirname, '..', 'runtime')
  }

  private get pythonExe(): string {
    return path.join(this.runtimePath, 'python', 'python.exe')
  }

  private get gitDir(): string {
    return path.join(this.runtimePath, 'git')
  }

  private get hermesDir(): string {
    return path.join(this.runtimePath, 'hermes-agent')
  }

  private get venvDir(): string {
    return path.join(this.appData, 'venv')
  }

  private get venvPython(): string {
    return path.join(this.venvDir, 'Scripts', 'python.exe')
  }

  private get venvHermes(): string {
    return path.join(this.venvDir, 'Scripts', 'hermes.exe')
  }

  private get markerFile(): string {
    return path.join(this.appData, '.initialized')
  }

  // ═══════════ 状态 ═══════════

  getStatus() {
    return {
      status: this._status,
      initialized: fs.existsSync(this.markerFile),
      port: HERMES_API_PORT,
      pid: this.process?.pid ?? null,
    }
  }

  // ═══════════ 初始化 ═══════════

  async initialize(): Promise<void> {
    if (this.initialized) return
    if (fs.existsSync(this.markerFile)) {
      this.initialized = true
      return
    }

    fs.mkdirSync(this.appData, { recursive: true })
    fs.mkdirSync(this.venvDir, { recursive: true })

    // Step 1: 创建 venv
    console.log('[Hermes] Creating virtual environment...')
    await this.exec(this.pythonExe, ['-m', 'venv', this.venvDir])

    // Step 2: 安装 Hermes 依赖
    console.log('[Hermes] Installing Hermes Agent (this may take a few minutes)...')
    const pipExe = path.join(this.venvDir, 'Scripts', 'pip.exe')
    await this.exec(pipExe, [
      'install', '-e', `${this.hermesDir}[all]`,
      '--quiet', '--no-warn-script-location',
    ], { timeout: 600_000 }) // 10 分钟超时

    // Step 3: 配置目录
    const dirs = ['cron', 'sessions', 'logs', 'memories', 'skills', 'pairing', 'hooks']
    for (const d of dirs) {
      fs.mkdirSync(path.join(this.appData, d), { recursive: true })
    }

    // Step 4: 标记完成
    fs.writeFileSync(this.markerFile, new Date().toISOString())
    this.initialized = true
    console.log('[Hermes] Initialization complete.')
  }

  // ═══════════ 启动 ═══════════

  async start(): Promise<void> {
    if (this._status === 'running') return

    this._status = 'starting'
    await this.initialize()

    return new Promise((resolve, reject) => {
      const env = {
        ...process.env,
        HERMES_HOME: this.appData,
        PYTHONUTF8: '1',
        PATH: `${path.join(this.gitDir, 'cmd')};${process.env.PATH}`,
      }

      this.process = spawn(this.venvHermes, ['web', '--port', String(HERMES_API_PORT)], {
        cwd: this.hermesDir,
        env,
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })

      this.process.stdout?.on('data', (data: Buffer) => {
        const msg = data.toString()
        console.log('[Hermes]', msg)
        if (msg.includes('Uvicorn running') || msg.includes('Started server')) {
          this._status = 'running'
          resolve()
        }
      })

      this.process.stderr?.on('data', (data: Buffer) => {
        console.error('[Hermes:err]', data.toString())
      })

      this.process.on('error', (err) => {
        this._status = 'error'
        reject(err)
      })

      this.process.on('exit', (code) => {
        this._status = 'stopped'
        this.process = null
        console.log(`[Hermes] Exited with code ${code}`)
      })

      // 超时保护
      setTimeout(() => {
        if (this._status === 'starting') {
          this._status = 'running' // 假设已启动
          resolve()
        }
      }, 15000)
    })
  }

  // ═══════════ 停止 ═══════════

  async stop(): Promise<void> {
    if (this.process) {
      this.process.kill()
      this.process = null
    }
    this._status = 'stopped'
  }

  // ═══════════ 对话 ═══════════

  async chat(message: string): Promise<string> {
    if (this._status !== 'running') {
      await this.start()
    }

    return new Promise((resolve, reject) => {
      const proc = spawn(this.venvHermes, ['chat', '-q', message], {
        cwd: this.hermesDir,
        env: {
          ...process.env,
          HERMES_HOME: this.appData,
          PYTHONUTF8: '1',
          PATH: `${path.join(this.gitDir, 'cmd')};${process.env.PATH}`,
        },
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })

      let output = ''
      let error = ''

      proc.stdout?.on('data', (data: Buffer) => {
        output += data.toString()
      })

      proc.stderr?.on('data', (data: Buffer) => {
        error += data.toString()
      })

      proc.on('close', (code) => {
        if (code === 0) {
          resolve(output.trim())
        } else {
          reject(new Error(error || `Exit code ${code}`))
        }
      })

      proc.on('error', reject)
    })
  }

  // 流式对话
  async chatStream(message: string, onToken: (token: string) => void): Promise<void> {
    if (this._status !== 'running') {
      await this.start()
    }

    return new Promise((resolve, reject) => {
      const proc = spawn(this.venvHermes, ['chat', '-q', message], {
        cwd: this.hermesDir,
        env: {
          ...process.env,
          HERMES_HOME: this.appData,
          PYTHONUTF8: '1',
          PATH: `${path.join(this.gitDir, 'cmd')};${process.env.PATH}`,
        },
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })

      let buffer = ''

      proc.stdout?.on('data', (data: Buffer) => {
        buffer += data.toString()
        // 逐行回传
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''
        for (const line of lines) {
          if (line.trim()) {
            onToken(line + '\n')
          }
        }
      })

      proc.stderr?.on('data', (data: Buffer) => {
        onToken(`[error] ${data.toString()}`)
      })

      proc.on('close', () => {
        if (buffer.trim()) onToken(buffer)
        resolve()
      })

      proc.on('error', reject)
    })
  }

  // ═══════════ 命令执行 ═══════════

  async execCommand(command: string): Promise<string> {
    if (this._status !== 'running') {
      await this.start()
    }

    return new Promise((resolve, reject) => {
      const proc = spawn(this.venvHermes, command.split(' '), {
        cwd: this.hermesDir,
        env: {
          ...process.env,
          HERMES_HOME: this.appData,
          PYTHONUTF8: '1',
          PATH: `${path.join(this.gitDir, 'cmd')};${process.env.PATH}`,
        },
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      })

      let output = ''
      proc.stdout?.on('data', (d: Buffer) => { output += d.toString() })
      proc.stderr?.on('data', (d: Buffer) => { output += d.toString() })

      proc.on('close', () => resolve(output.trim()))
      proc.on('error', reject)
    })
  }

  // ═══════════ 配置管理 ═══════════

  async getConfig(): Promise<Record<string, any>> {
    try {
      const configPath = path.join(this.appData, 'config.yaml')
      if (fs.existsSync(configPath)) {
        const yaml = await import('yaml')
        return yaml.parse(fs.readFileSync(configPath, 'utf-8')) || {}
      }
    } catch {}
    return {}
  }

  async setConfig(key: string, value: string): Promise<boolean> {
    try {
      await this.execCommand(`config set ${key} ${value}`)
      return true
    } catch {
      return false
    }
  }

  // ═══════════ 模型列表 ═══════════

  async listModels(): Promise<string[]> {
    try {
      const output = await this.execCommand('model --list')
      return output.split('\n').filter(Boolean)
    } catch {
      return []
    }
  }

  // ═══════════ 工具函数 ═══════════

  private exec(
    command: string,
    args: string[],
    opts: { timeout?: number } = {}
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      execFile(command, args, {
        timeout: opts.timeout ?? 120_000,
        windowsHide: true,
        env: {
          ...process.env,
          PYTHONUTF8: '1',
          PATH: `${path.join(this.gitDir, 'cmd')};${process.env.PATH}`,
        },
      }, (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`${error.message}\n${stderr}`))
        } else {
          resolve(stdout)
        }
      })
    })
  }
}
