import { describe, it, expect } from 'vitest'
import { SvgLogoPlugin } from '../src/svg-logo-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'svg-logo', version: '1.0.0', config: {} }

describe('SvgLogoPlugin', () => {
  it('should generate a geometric logo', async () => {
    const plugin = new SvgLogoPlugin(context)
    const result = await plugin.execute({ type: 'geometric', name: 'Test', primaryColor: '#ff0000' })
    expect(result.success).toBe(true)
    expect(result.data.svg).toContain('<svg')
    expect(result.data.svg).toContain('#ff0000')
    expect(result.data.svg).toContain('Test')
    expect(result.data.type).toBe('geometric')
  })

  it('should generate a text logo', async () => {
    const plugin = new SvgLogoPlugin(context)
    const result = await plugin.execute({ type: 'text', name: 'MyApp' })
    expect(result.success).toBe(true)
    expect(result.data.svg).toContain('MyApp')
    expect(result.data.svg).toContain('CLI PLUGIN')
  })

  it('should generate an icon logo', async () => {
    const plugin = new SvgLogoPlugin(context)
    const result = await plugin.execute({ type: 'icon', icon: 'star' })
    expect(result.success).toBe(true)
    expect(result.data.svg).toContain('<svg')
  })

  it('should support all icon types', async () => {
    const plugin = new SvgLogoPlugin(context)
    for (const icon of ['gear', 'star', 'shield', 'code', 'box', 'heart'] as const) {
      const result = await plugin.execute({ type: 'icon', icon })
      expect(result.success).toBe(true)
    }
  })

  it('should use default values when not provided', async () => {
    const plugin = new SvgLogoPlugin(context)
    const result = await plugin.execute({ type: 'geometric', name: 'LOGO' })
    expect(result.data.size).toBe(400)
    expect(result.data.svg).toContain('#2563eb')
  })

  it('should reject unknown logo type', async () => {
    const plugin = new SvgLogoPlugin(context)
    const result = await plugin.execute({ type: 'invalid' })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Unknown logo type: invalid')
  })
})
