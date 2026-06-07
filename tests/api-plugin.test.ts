import { describe, it, expect, vi } from 'vitest'
import { ApiPlugin } from '../src/api-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'api', version: '1.0.0', config: {} }

describe('ApiPlugin', () => {
  it('should reject missing URL', async () => {
    const plugin = new ApiPlugin(context)
    const result = await plugin.execute({})
    expect(result.success).toBe(false)
    expect(result.error).toBe('URL is required')
  })

  it('should handle network errors', async () => {
    const plugin = new ApiPlugin(context, { retries: 1, retryDelay: 10 })
    const result = await plugin.execute({ url: 'http://127.0.0.1:1/nonexistent' })
    expect(result.success).toBe(false)
    expect(result.error).toBeTruthy()
  })

  it('should handle non-OK responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('HTTP 404: Not Found'))
    const plugin = new ApiPlugin(context, { retries: 1, retryDelay: 10 })
    const result = await plugin.execute({ url: 'http://example.com/404' })
    expect(result.success).toBe(false)
  })
})
