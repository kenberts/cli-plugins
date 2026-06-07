import { describe, it, expect } from 'vitest'
import { LocalImageGenPlugin } from '../src/local-image-gen-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'image-gen', version: '1.0.0', config: {} }

describe('LocalImageGenPlugin', () => {
  it('should reject missing provider', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ prompt: 'test' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Provider is required: comfyui, a1111, or ollama')
  })

  it('should reject missing prompt', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ provider: 'comfyui' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Prompt is required')
  })

  it('should reject unknown provider', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ provider: 'unknown', prompt: 'test' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Unknown provider: unknown')
  })

  it('should return helpful message for ollama provider', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ provider: 'ollama', prompt: 'test' })
    expect(result.success).toBe(false)
    expect(result.data.note).toContain('does not support image generation')
    expect(result.data.alternatives).toHaveLength(2)
  })

  it('should handle connection error for comfyui', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ provider: 'comfyui', prompt: 'test', endpoint: 'http://127.0.0.1:1' })
    expect(result.success).toBe(false)
    expect(result.error).toContain('Cannot connect to ComfyUI')
  })

  it('should handle connection error for a1111', async () => {
    const plugin = new LocalImageGenPlugin(context)
    const result = await plugin.execute({ provider: 'a1111', prompt: 'test', endpoint: 'http://127.0.0.1:1' })
    expect(result.success).toBe(false)
    expect(result.error).toContain('Cannot connect to A1111')
  })
})
