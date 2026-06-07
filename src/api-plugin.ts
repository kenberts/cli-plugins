import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface RequestConfig {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers?: Record<string, string>
  body?: unknown
  retries?: number
  retryDelay?: number
}

export class ApiPlugin extends PluginBase {
  private maxRetries: number
  private baseDelay: number

  constructor(context: PluginContext, config: { retries?: number; retryDelay?: number } = {}) {
    super(context)
    this.maxRetries = config.retries ?? 3
    this.baseDelay = config.retryDelay ?? 1000
  }

  async execute(input: unknown): Promise<PluginResult> {
    const config = input as RequestConfig
    if (!config?.url) {
      return { success: false, error: 'URL is required' }
    }

    return this.requestWithRetry(config)
  }

  private async requestWithRetry(config: RequestConfig, attempt = 0): Promise<PluginResult> {
    try {
      const response = await this.fetch(config)
      return { success: true, data: response }
    } catch (err) {
      if (attempt < (config.retries ?? this.maxRetries) - 1) {
        const delay = (config.retryDelay ?? this.baseDelay) * Math.pow(2, attempt)
        this.log(`Retry ${attempt + 1} after ${delay}ms`)
        await this.sleep(delay)
        return this.requestWithRetry(config, attempt + 1)
      }
      const error = err instanceof Error ? err : new Error(String(err))
      return { success: false, error: error.message }
    }
  }

  private async fetch(config: RequestConfig): Promise<unknown> {
    const { url, method = 'GET', headers = {}, body } = config
    const options: RequestInit = { method, headers }
    if (body && method !== 'GET') {
      options.body = JSON.stringify(body)
    }
    const response = await fetch(url, options)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }
    return response.json()
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }
}
