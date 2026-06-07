import { describe, it, expect } from 'vitest'
import { CachePlugin } from '../src/cache-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'cache', version: '1.0.0', config: {} }

describe('CachePlugin', () => {
  it('should set and get a value', async () => {
    const plugin = new CachePlugin(context, { ttl: 60_000 })
    await plugin.execute({ action: 'set', key: 'a', value: 42 })
    const result = await plugin.execute({ action: 'get', key: 'a' })
    expect(result.success).toBe(true)
    expect(result.data.value).toBe(42)
  })

  it('should miss for unknown keys', async () => {
    const plugin = new CachePlugin(context)
    const result = await plugin.execute({ action: 'get', key: 'nonexistent' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Key not found: nonexistent')
  })

  it('should delete a key', async () => {
    const plugin = new CachePlugin(context)
    await plugin.execute({ action: 'set', key: 'x', value: 1 })
    const del = await plugin.execute({ action: 'delete', key: 'x' })
    expect(del.data.deleted).toBe(true)
    const get = await plugin.execute({ action: 'get', key: 'x' })
    expect(get.success).toBe(false)
  })

  it('should clear all keys', async () => {
    const plugin = new CachePlugin(context)
    await plugin.execute({ action: 'set', key: 'a', value: 1 })
    await plugin.execute({ action: 'set', key: 'b', value: 2 })
    await plugin.execute({ action: 'clear' })
    const stats = await plugin.execute({ action: 'stats' })
    expect(stats.data.size).toBe(0)
  })

  it('should report stats', async () => {
    const plugin = new CachePlugin(context)
    await plugin.execute({ action: 'set', key: 'a', value: 1 })
    await plugin.execute({ action: 'get', key: 'a' })
    await plugin.execute({ action: 'get', key: 'b' })
    const stats = await plugin.execute({ action: 'stats' })
    expect(stats.data.hits).toBe(1)
    expect(stats.data.misses).toBe(1)
    expect(stats.data.size).toBe(1)
  })

  it('should expire entries after TTL', async () => {
    const plugin = new CachePlugin(context, { ttl: 10 })
    await plugin.execute({ action: 'set', key: 'a', value: 1 })
    await new Promise((r) => setTimeout(r, 20))
    const result = await plugin.execute({ action: 'get', key: 'a' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Key not found: a')
  })

  it('should evict LRU when max size reached', async () => {
    const plugin = new CachePlugin(context, { ttl: 60_000, maxSize: 2 })
    await plugin.execute({ action: 'set', key: 'a', value: 1 })
    await plugin.execute({ action: 'set', key: 'b', value: 2 })
    await plugin.execute({ action: 'set', key: 'c', value: 3 })
    const res = await plugin.execute({ action: 'get', key: 'a' })
    expect(res.success).toBe(false)
  })

  it('should reject unknown action', async () => {
    const plugin = new CachePlugin(context)
    const result = await plugin.execute({ action: 'invalid' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Unknown action: invalid')
  })
})
