import { describe, it, expect } from 'vitest'
import { FilePlugin } from '../src/file-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'file', version: '1.0.0', config: {} }

describe('FilePlugin', () => {
  it('should read a file', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([{ action: 'read', path: '/test.txt' }])
    expect(result.success).toBe(true)
    expect(result.data).toEqual([{ path: '/test.txt', action: 'read', data: 'content of /test.txt' }])
  })

  it('should write a file', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([{ action: 'write', path: '/test.txt', content: 'hello' }])
    expect(result.success).toBe(true)
    expect(result.data).toEqual([{ path: '/test.txt', action: 'write', written: true }])
  })

  it('should delete a file', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([{ action: 'delete', path: '/test.txt' }])
    expect(result.success).toBe(true)
    expect(result.data).toEqual([{ path: '/test.txt', action: 'delete', deleted: true }])
  })

  it('should return error for unknown action', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([{ action: 'rename', path: '/test.txt' }])
    expect(result.success).toBe(true)
    expect(result.data[0].error).toBe('Unknown action: rename')
  })

  it('should reject non-array input', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute('not an array')
    expect(result.success).toBe(false)
    expect(result.error).toBe('Expected array of file operations')
  })

  it('should handle empty operations array', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([])
    expect(result.success).toBe(true)
    expect(result.data).toEqual([])
  })

  it('should handle multiple operations', async () => {
    const plugin = new FilePlugin(context)
    const result = await plugin.execute([
      { action: 'read', path: '/a.txt' },
      { action: 'write', path: '/b.txt', content: 'data' },
      { action: 'delete', path: '/c.txt' },
    ])
    expect(result.success).toBe(true)
    expect(result.data).toHaveLength(3)
  })
})
