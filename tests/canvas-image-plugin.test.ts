import { describe, it, expect } from 'vitest'
import { CanvasImagePlugin } from '../src/canvas-image-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'canvas', version: '1.0.0', config: {} }

describe('CanvasImagePlugin', () => {
  it('should generate a blank canvas', async () => {
    const plugin = new CanvasImagePlugin(context)
    const result = await plugin.execute({ width: 100, height: 100 })
    expect(result.success).toBe(true)
    expect(result.data.width).toBe(100)
    expect(result.data.height).toBe(100)
    expect(result.data.base64).toBeTruthy()
    expect(result.data.mimeType).toBe('image/png')
    expect(result.data.dataUri).toContain('data:image/png;base64,')
  })

  it('should render a circle element', async () => {
    const plugin = new CanvasImagePlugin(context)
    const result = await plugin.execute({
      width: 200,
      height: 200,
      background: '#ffffff',
      elements: [{ type: 'circle', x: 100, y: 100, radius: 50, fillColor: '#ff0000' }],
    })
    expect(result.success).toBe(true)
    expect(result.data.base64).toBeTruthy()
  })

  it('should render a rect element', async () => {
    const plugin = new CanvasImagePlugin(context)
    const result = await plugin.execute({
      elements: [{ type: 'rect', x: 10, y: 10, width: 100, height: 50, fillColor: '#00ff00' }],
    })
    expect(result.success).toBe(true)
  })

  it('should render text element', async () => {
    const plugin = new CanvasImagePlugin(context)
    const result = await plugin.execute({
      elements: [{ type: 'text', x: 200, y: 200, text: 'Hello', color: '#000', fontSize: 32 }],
    })
    expect(result.success).toBe(true)
  })

  it('should render multiple elements', async () => {
    const plugin = new CanvasImagePlugin(context)
    const result = await plugin.execute({
      elements: [
        { type: 'rect', x: 0, y: 0, width: 400, height: 200, fillColor: '#333' },
        { type: 'circle', x: 200, y: 100, radius: 40, fillColor: '#fff' },
        { type: 'text', x: 200, y: 180, text: 'Banner', color: '#fff', fontSize: 20 },
      ],
    })
    expect(result.success).toBe(true)
  })
})
