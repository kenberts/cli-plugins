import { describe, it, expect } from 'vitest'
import { TemplatePlugin } from '../src/template-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'template', version: '1.0.0', config: {} }

describe('TemplatePlugin', () => {
  it('should render variables in template', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({ template: 'Hello, {{name}}!', variables: { name: 'Alice' } })
    expect(result.success).toBe(true)
    expect(result.data.result).toBe('Hello, Alice!')
  })

  it('should render multiple variables', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({
      template: '{{greeting}}, {{name}}! You are {{age}}.',
      variables: { greeting: 'Hi', name: 'Bob', age: 30 },
    })
    expect(result.data.result).toBe('Hi, Bob! You are 30.')
  })

  it('should leave unresolved variables as-is', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({ template: 'Hello, {{name}}!', variables: {} })
    expect(result.data.result).toBe('Hello, {{name}}!')
  })

  it('should handle empty template', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({ template: '', variables: { x: '1' } })
    expect(result.data.result).toBe('')
  })

  it('should reject non-string template', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({ template: 42, variables: {} })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Template must be a string')
  })

  it('should reject missing variables', async () => {
    const plugin = new TemplatePlugin(context)
    const result = await plugin.execute({ template: 'test', variables: null })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Variables must be a record of key-value pairs')
  })
})
