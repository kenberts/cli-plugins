import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'
import { createCanvas, type SKRSContext2D } from '@napi-rs/canvas'

interface CanvasOptions {
  width?: number
  height?: number
  background?: string
  elements?: CanvasElement[]
}

interface CanvasElement {
  type: 'rect' | 'circle' | 'text' | 'line' | 'polygon'
  x?: number
  y?: number
  width?: number
  height?: number
  radius?: number
  text?: string
  color?: string
  fillColor?: string
  strokeColor?: string
  strokeWidth?: number
  fontSize?: number
  points?: Array<{ x: number; y: number }>
}

export class CanvasImagePlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { width = 400, height = 400, background = '#ffffff', elements = [] } = input as CanvasOptions

    const canvas = createCanvas(width, height)
    const ctx = canvas.getContext('2d')

    ctx.fillStyle = background
    ctx.fillRect(0, 0, width, height)

    for (const el of elements) {
      this.renderElement(ctx, el, width, height)
    }

    const buffer = canvas.toBuffer('image/png')
    const base64 = buffer.toString('base64')
    const mimeType = 'image/png'

    return { success: true, data: { base64, mimeType, width, height, dataUri: `data:${mimeType};base64,${base64}` } }
  }

  private renderElement(ctx: SKRSContext2D, el: CanvasElement, w: number, h: number): void {
    const x = el.x ?? 0
    const y = el.y ?? 0

    switch (el.type) {
      case 'rect': {
        ctx.fillStyle = el.fillColor ?? '#000'
        ctx.fillRect(x, y, el.width ?? w, el.height ?? h)
        if (el.strokeColor) {
          ctx.strokeStyle = el.strokeColor
          ctx.lineWidth = el.strokeWidth ?? 1
          ctx.strokeRect(x, y, el.width ?? w, el.height ?? h)
        }
        break
      }
      case 'circle': {
        ctx.fillStyle = el.fillColor ?? '#000'
        ctx.beginPath()
        ctx.arc(x, y, el.radius ?? 10, 0, Math.PI * 2)
        ctx.fill()
        if (el.strokeColor) {
          ctx.strokeStyle = el.strokeColor
          ctx.lineWidth = el.strokeWidth ?? 1
          ctx.stroke()
        }
        break
      }
      case 'text': {
        ctx.fillStyle = el.color ?? '#000'
        ctx.font = `${el.fontSize ?? 24}px Arial`
        ctx.textAlign = 'center'
        ctx.fillText(el.text ?? '', x, y)
        break
      }
      case 'line': {
        ctx.strokeStyle = el.strokeColor ?? '#000'
        ctx.lineWidth = el.strokeWidth ?? 1
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(el.width ?? w, el.height ?? h)
        ctx.stroke()
        break
      }
      case 'polygon': {
        if (!el.points?.length) break
        ctx.fillStyle = el.fillColor ?? '#000'
        ctx.beginPath()
        ctx.moveTo(el.points[0].x, el.points[0].y)
        for (let i = 1; i < el.points.length; i++) {
          ctx.lineTo(el.points[i].x, el.points[i].y)
        }
        ctx.closePath()
        ctx.fill()
        if (el.strokeColor) {
          ctx.strokeStyle = el.strokeColor
          ctx.lineWidth = el.strokeWidth ?? 1
          ctx.stroke()
        }
        break
      }
    }
  }
}
