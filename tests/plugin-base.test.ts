import { describe, it, expect, vi } from 'vitest'
import { PluginBase, type PluginContext, type PluginResult } from '../src/plugin-base.js'

class TestPlugin extends PluginBase {
  async execute(input: unknown): Promise<PluginResult> {
    if (this.validate(input)) {
      return { success: true, data: input }
    }
    return { success: false, error: 'Invalid input' }
  }
}

const context: PluginContext = { name: 'test', version: '1.0.0', config: {} }

describe('PluginBase', () => {
  it('should return name from context', () => {
    const plugin = new TestPlugin(context)
    expect(plugin.name).toBe('test')
  })

  it('should log messages with plugin name prefix', () => {
    const spy = vi.spyOn(console, 'log')
    const plugin = new TestPlugin(context)
    plugin.log('hello')
    expect(spy).toHaveBeenCalledWith('[test] hello')
    spy.mockRestore()
  })

  it('should validate non-null input as true', () => {
    const plugin = new TestPlugin(context)
    expect(plugin.validate('string')).toBe(true)
    expect(plugin.validate(0)).toBe(true)
    expect(plugin.validate(false)).toBe(true)
    expect(plugin.validate({})).toBe(true)
    expect(plugin.validate([])).toBe(true)
  })

  it('should validate null/undefined input as false', () => {
    const plugin = new TestPlugin(context)
    expect(plugin.validate(null)).toBe(false)
    expect(plugin.validate(undefined)).toBe(false)
  })

  it('should handle errors and return error result', () => {
    const spy = vi.spyOn(console, 'log')
    const plugin = new TestPlugin(context)
    const error = new Error('something broke')
    const result = plugin.handleError(error)
    expect(result).toEqual({ success: false, error: 'something broke' })
    expect(spy).toHaveBeenCalledWith('[test] Error: something broke')
    spy.mockRestore()
  })

  it('should execute and return result', async () => {
    const plugin = new TestPlugin(context)
    const result = await plugin.execute('hello')
    expect(result).toEqual({ success: true, data: 'hello' })
  })
})
