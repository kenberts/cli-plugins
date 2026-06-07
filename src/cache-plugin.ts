import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface CacheEntry<T = unknown> {
  value: T
  expiresAt: number
}

interface CacheConfig {
  ttl?: number
  maxSize?: number
}

interface CacheSetInput {
  key: string
  value: unknown
  ttl?: number
}

interface CacheGetInput {
  key: string
}

interface CacheStats {
  size: number
  hits: number
  misses: number
  keys: string[]
}

export class CachePlugin extends PluginBase {
  private store = new Map<string, CacheEntry>()
  private accessOrder = new Map<string, number>()
  private hits = 0
  private misses = 0
  private defaultTTL: number
  private maxSize: number

  constructor(context: PluginContext, config: CacheConfig = {}) {
    super(context)
    this.defaultTTL = config.ttl ?? 60_000
    this.maxSize = config.maxSize ?? 100
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { action, ...params } = input as Record<string, unknown>

    switch (action) {
      case 'set':
        return this.set(params as unknown as CacheSetInput)
      case 'get':
        return this.get(params as unknown as CacheGetInput)
      case 'delete':
        return this.delete(String(params.key ?? ''))
      case 'clear':
        return this.clear()
      case 'stats':
        return this.stats()
      default:
        return { success: false, error: `Unknown action: ${action}` }
    }
  }

  private set(input: CacheSetInput): PluginResult {
    const key = String(input.key)
    const ttl = input.ttl ?? this.defaultTTL
    this.evictExpired()

    if (this.store.size >= this.maxSize && !this.store.has(key)) {
      this.evictLRU()
    }

    this.store.set(key, { value: input.value, expiresAt: Date.now() + ttl })
    this.recordAccess(key)
    return { success: true, data: { key } }
  }

  private get(input: CacheGetInput): PluginResult {
    this.evictExpired()
    const key = String(input.key)
    const entry = this.store.get(key)

    if (!entry) {
      this.misses++
      return { success: false, error: `Key not found: ${key}` }
    }

    this.hits++
    this.recordAccess(key)
    return { success: true, data: { key, value: entry.value } }
  }

  private delete(key: string): PluginResult {
    const existed = this.store.delete(key)
    this.accessOrder.delete(key)
    return { success: true, data: { key, deleted: existed } }
  }

  private clear(): PluginResult {
    this.store.clear()
    this.accessOrder.clear()
    return { success: true, data: { cleared: true } }
  }

  private stats(): PluginResult {
    this.evictExpired()
    const stats: CacheStats = {
      size: this.store.size,
      hits: this.hits,
      misses: this.misses,
      keys: Array.from(this.store.keys()),
    }
    return { success: true, data: stats }
  }

  private evictExpired(): void {
    const now = Date.now()
    for (const [key, entry] of this.store) {
      if (entry.expiresAt <= now) {
        this.store.delete(key)
        this.accessOrder.delete(key)
      }
    }
  }

  private evictLRU(): void {
    let oldest = Infinity
    let oldestKey: string | undefined
    for (const [key, time] of this.accessOrder) {
      if (time < oldest) {
        oldest = time
        oldestKey = key
      }
    }
    if (oldestKey) {
      this.store.delete(oldestKey)
      this.accessOrder.delete(oldestKey)
    }
  }

  private recordAccess(key: string): void {
    this.accessOrder.set(key, Date.now())
  }
}
