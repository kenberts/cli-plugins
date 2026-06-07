import { describe, it, expect } from 'vitest'
import { ScaffoldPlugin } from '../src/scaffold-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'scaffold', version: '1.0.0', config: {} }

describe('ScaffoldPlugin', () => {
  it('should scaffold from built-in ts-lib template', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: 'ts-lib', projectName: 'my-lib' })
    expect(result.success).toBe(true)
    expect(result.data.total).toBe(4)
    expect(result.data.files[0].path).toBe('my-lib/package.json')
    expect(result.data.files[2].path).toBe('my-lib/src/index.ts')
  })

  it('should scaffold from built-in cli-app template', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: 'cli-app', projectName: 'my-cli' })
    expect(result.success).toBe(true)
    expect(result.data.total).toBe(3)
    expect(result.data.files[1].path).toBe('my-cli/src/index.ts')
  })

  it('should render custom variables in templates', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: 'ts-lib', projectName: 'demo', variables: { author: 'me' } })
    expect(result.success).toBe(true)
    expect(result.data.files[0].content).toContain('demo')
  })

  it('should reject missing template name', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: '', projectName: 'p' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Template name is required')
  })

  it('should reject missing project name', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: 'ts-lib', projectName: '' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Project name is required')
  })

  it('should reject unknown template', async () => {
    const plugin = new ScaffoldPlugin(context)
    const result = await plugin.execute({ template: 'unknown', projectName: 'p' })
    expect(result.success).toBe(false)
    expect(result.error).toContain('Template not found')
  })

  it('should list available templates', () => {
    const plugin = new ScaffoldPlugin(context)
    const templates = plugin.listTemplates()
    expect(templates).toContain('ts-lib')
    expect(templates).toContain('cli-app')
  })

  it('should register custom templates', () => {
    const plugin = new ScaffoldPlugin(context)
    plugin.registerTemplate({
      name: 'custom',
      description: 'Custom template',
      files: [{ path: '{{name}}/test.txt', content: 'hello {{name}}' }],
    })
    expect(plugin.listTemplates()).toContain('custom')
  })
})
