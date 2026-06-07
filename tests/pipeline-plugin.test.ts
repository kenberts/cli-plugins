import { describe, it, expect } from 'vitest'
import { PipelinePlugin } from '../src/pipeline-plugin.js'
import { GreeterPlugin } from '../src/greeter-plugin.js'
import type { PluginContext, PluginResult } from '../src/plugin-base.js'

const context: PluginContext = { name: 'pipeline', version: '1.0.0', config: {} }

describe('PipelinePlugin', () => {
  it('should execute a single step', async () => {
    const plugin = new PipelinePlugin(context)
    const result = await plugin.execute({
      steps: [{ plugin: 'greeter', input: 'Alice' }],
    })
    expect(result.success).toBe(true)
    expect(result.data).toEqual([
      { plugin: 'greeter', result: { success: true, data: { message: 'Hello, Alice!' } } },
    ])
  })

  it('should execute multiple steps in order', async () => {
    const plugin = new PipelinePlugin(context)
    const result = await plugin.execute({
      steps: [
        { plugin: 'greeter', input: 'Alice' },
        { plugin: 'greeter', input: 'Bob' },
      ],
    })
    expect(result.success).toBe(true)
    expect(result.data).toHaveLength(2)
    expect(result.data[0].result.data.message).toBe('Hello, Alice!')
    expect(result.data[1].result.data.message).toBe('Hello, Bob!')
  })

  it('should report error for unknown plugin', async () => {
    const plugin = new PipelinePlugin(context)
    const result = await plugin.execute({
      steps: [{ plugin: 'unknown', input: 'test' }],
    })
    expect(result.success).toBe(true)
    expect(result.data[0]).toEqual({ plugin: 'unknown', error: 'Plugin not found: unknown' })
  })

  it('should reject missing steps array', async () => {
    const plugin = new PipelinePlugin(context)
    const result = await plugin.execute({ steps: null })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Pipeline requires steps array')
  })

  it('should register and execute custom plugins', async () => {
    const plugin = new PipelinePlugin(context)
    const custom = new GreeterPlugin({ ...context, name: 'custom' })
    plugin.register('custom', custom)
    const result = await plugin.execute({
      steps: [{ plugin: 'custom', input: 'Test' }],
    })
    expect(result.success).toBe(true)
    expect(result.data[0].result.data.message).toBe('Hello, Test!')
  })

  it('should handle empty pipeline', async () => {
    const plugin = new PipelinePlugin(context)
    const result = await plugin.execute({ steps: [] })
    expect(result.success).toBe(true)
    expect(result.data).toEqual([])
  })
})
