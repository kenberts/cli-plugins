import { describe, it, expect } from 'vitest'
import { GreeterPlugin } from '../src/greeter-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'greeter', version: '1.0.0', config: {} }

describe('GreeterPlugin', () => {
  it('should greet with provided name', async () => {
    const plugin = new GreeterPlugin(context)
    const result = await plugin.execute('Alice')
    expect(result).toEqual({ success: true, data: { message: 'Hello, Alice!' } })
  })

  it('should default to World when no input', async () => {
    const plugin = new GreeterPlugin(context)
    const result = await plugin.execute(undefined)
    expect(result).toEqual({ success: true, data: { message: 'Hello, World!' } })
  })

  it('should accept string input', () => {
    const plugin = new GreeterPlugin(context)
    expect(plugin.validate('Alice')).toBe(true)
  })

  it('should accept undefined input', () => {
    const plugin = new GreeterPlugin(context)
    expect(plugin.validate(undefined)).toBe(true)
  })

  it('should reject non-string input', () => {
    const plugin = new GreeterPlugin(context)
    expect(plugin.validate(42)).toBe(false)
    expect(plugin.validate(null)).toBe(false)
    expect(plugin.validate({})).toBe(false)
  })
})
