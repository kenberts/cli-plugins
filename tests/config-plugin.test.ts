import { describe, it, expect } from 'vitest'
import { ConfigPlugin } from '../src/config-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'config', version: '1.0.0', config: {} }

describe('ConfigPlugin', () => {
  it('should set and get values', async () => {
    const plugin = new ConfigPlugin(context)
    await plugin.execute({ action: 'set', key: 'port', value: 3000 })
    const result = await plugin.execute({ action: 'get', key: 'port' })
    expect(result.success).toBe(true)
    expect(result.data.value).toBe(3000)
  })

  it('should return error for missing key', async () => {
    const plugin = new ConfigPlugin(context)
    const result = await plugin.execute({ action: 'get', key: 'nonexistent' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Key not found: nonexistent')
  })

  it('should merge defaults without overwriting', async () => {
    const plugin = new ConfigPlugin(context, { port: 3000 })
    const result = await plugin.execute({ action: 'merge', defaults: { port: 8080, host: 'localhost' } })
    expect(result.data.merged).toBe(1)
    const host = await plugin.execute({ action: 'get', key: 'host' })
    expect(host.data.value).toBe('localhost')
  })

  it('should delete keys', async () => {
    const plugin = new ConfigPlugin(context, { a: 1 })
    const del = await plugin.execute({ action: 'delete', key: 'a' })
    expect(del.data.deleted).toBe(true)
    const list = await plugin.execute({ action: 'list' })
    expect(list.data).toEqual({})
  })

  it('should list all entries', async () => {
    const plugin = new ConfigPlugin(context, { x: 10, y: 20 })
    const result = await plugin.execute({ action: 'list' })
    expect(result.data).toEqual({ x: 10, y: 20 })
  })

  it('should list via get with empty key', async () => {
    const plugin = new ConfigPlugin(context, { a: 1 })
    const result = await plugin.execute({ action: 'get', key: '' })
    expect(result.data).toEqual({ a: 1 })
  })
})
