import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface ConfigInput {
  action: 'get' | 'set' | 'merge' | 'delete' | 'list'
  key?: string
  value?: unknown
  defaults?: Record<string, unknown>
}

export class ConfigPlugin extends PluginBase {
  private config: Map<string, unknown>

  constructor(context: PluginContext, initial?: Record<string, unknown>) {
    super(context)
    this.config = new Map(Object.entries(initial ?? {}))
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { action, key, value, defaults } = input as ConfigInput

    switch (action) {
      case 'get':
        return this.get(String(key ?? ''))
      case 'set':
        return this.set(String(key ?? ''), value)
      case 'merge':
        return this.merge((defaults ?? {}) as Record<string, unknown>)
      case 'delete':
        return this.delete(String(key ?? ''))
      case 'list':
        return this.list()
      default:
        return { success: false, error: `Unknown action: ${action}` }
    }
  }

  private get(key: string): PluginResult {
    if (key === '') {
      return this.list()
    }
    if (!this.config.has(key)) {
      return { success: false, error: `Key not found: ${key}` }
    }
    return { success: true, data: { key, value: this.config.get(key) } }
  }

  private set(key: string, value: unknown): PluginResult {
    this.config.set(key, value)
    return { success: true, data: { key, value } }
  }

  private merge(defaults: Record<string, unknown>): PluginResult {
    let merged = 0
    for (const [key, val] of Object.entries(defaults)) {
      if (!this.config.has(key)) {
        this.config.set(key, val)
        merged++
      }
    }
    return { success: true, data: { merged, total: this.config.size } }
  }

  private delete(key: string): PluginResult {
    const existed = this.config.delete(key)
    return { success: true, data: { key, deleted: existed } }
  }

  private list(): PluginResult {
    const entries: Record<string, unknown> = {}
    for (const [key, val] of this.config) {
      entries[key] = val
    }
    return { success: true, data: entries }
  }
}
