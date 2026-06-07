import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface LogoOptions {
  type: 'geometric' | 'text' | 'icon'
  name?: string
  primaryColor?: string
  secondaryColor?: string
  size?: number
  icon?: 'gear' | 'star' | 'shield' | 'code' | 'box' | 'heart'
}

export class SvgLogoPlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const opts = input as LogoOptions
    const { type = 'geometric', name = 'LOGO', primaryColor = '#2563eb', secondaryColor = '#7c3aed', size = 400, icon = 'gear' } = opts

    let svg: string
    switch (type) {
      case 'geometric':
        svg = this.geometricLogo(name, primaryColor, secondaryColor, size)
        break
      case 'text':
        svg = this.textLogo(name, primaryColor, size)
        break
      case 'icon':
        svg = this.iconLogo(icon, primaryColor, secondaryColor, size)
        break
      default:
        return { success: false, error: `Unknown logo type: ${type}` }
    }

    return { success: true, data: { svg, type, size } }
  }

  private geometricLogo(name: string, primary: string, secondary: string, size: number): string {
    const cx = size / 2
    const cy = size / 2
    const r = size * 0.35
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primary}"/>
      <stop offset="100%" stop-color="${secondary}"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.08}" fill="url(#g)"/>
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(255,255,255,0.15)"/>
  <circle cx="${cx}" cy="${cy}" r="${r * 0.7}" fill="rgba(255,255,255,0.1)"/>
  <polygon points="${this.hexagonPoints(cx, cy, r * 0.5)}" fill="rgba(255,255,255,0.9)" transform="rotate(-30 ${cx} ${cy})"/>
  <text x="${cx}" y="${size * 0.88}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${size * 0.08}" font-weight="bold" fill="white" opacity="0.9">${this.escapeXml(name)}</text>
</svg>`
  }

  private textLogo(name: string, color: string, size: number): string {
    const fontSize = size * 0.25
    const subSize = size * 0.08
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${size * 0.04}" fill="${color}"/>
  <text x="${size / 2}" y="${size * 0.5}" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-size="${fontSize}" font-weight="bold" fill="white" letter-spacing="3">${this.escapeXml(name)}</text>
  <line x1="${size * 0.2}" y1="${size * 0.65}" x2="${size * 0.8}" y2="${size * 0.65}" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>
  <text x="${size / 2}" y="${size * 0.76}" text-anchor="middle" font-family="Arial,sans-serif" font-size="${subSize}" fill="rgba(255,255,255,0.7)">CLI PLUGIN</text>
</svg>`
  }

  private iconLogo(icon: string, primary: string, secondary: string, size: number): string {
    const cx = size / 2
    const cy = size / 2
    const r = size * 0.3
    const p = size * 0.12
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${primary}"/>
      <stop offset="100%" stop-color="${secondary}"/>
    </linearGradient>
  </defs>
  <circle cx="${cx}" cy="${cy}" r="${size * 0.45}" fill="url(#g)"/>
  <g fill="white" transform="translate(${cx - r}, ${cy - r})">
    ${this.renderIconPath(icon, r * 2, p)}
  </g>
</svg>`
  }

  private renderIconPath(icon: string, size: number, p: number): string {
    const s = size - p * 2
    const half = s / 2
    switch (icon) {
      case 'gear':
        return `<circle cx="${p + half}" cy="${p + half}" r="${half * 0.4}" fill="none" stroke="white" stroke-width="${s * 0.1}"/>
  <circle cx="${p + half}" cy="${p + half}" r="${half * 0.2}" fill="white"/>`
      case 'star':
        return `<polygon points="${this.starPoints(p + half, p + half, half * 0.5, half * 0.25, 5)}" fill="white"/>`
      case 'shield':
        return `<path d="M${p + half} ${p} L${p + s} ${p + half * 0.3} L${p + s} ${p + half * 1.2} L${p + half} ${p + s} L${p} ${p + half * 1.2} L${p} ${p + half * 0.3} Z" fill="white"/>`
      case 'code':
        return `<path d="M${p + s * 0.2} ${p + half} L${p + s * 0.4} ${p + s * 0.2} M${p + s * 0.2} ${p + half} L${p + s * 0.4} ${p + s * 0.8} M${p + s * 0.6} ${p + s * 0.2} L${p + s * 0.8} ${p + half} L${p + s * 0.6} ${p + s * 0.8}" fill="none" stroke="white" stroke-width="${s * 0.08}" stroke-linecap="round"/>`
      case 'box':
        return `<rect x="${p + s * 0.15}" y="${p + s * 0.15}" width="${s * 0.7}" height="${s * 0.7}" rx="${s * 0.08}" fill="none" stroke="white" stroke-width="${s * 0.07}"/><path d="M${p + s * 0.15} ${p + s * 0.4} L${p + half} ${p + s * 0.6} L${p + s * 0.85} ${p + s * 0.4}" fill="none" stroke="white" stroke-width="${s * 0.05}"/>`
      case 'heart':
        return `<path d="M${p + half} ${p + s * 0.8} L${p + s * 0.1} ${p + half * 0.6} Q${p} ${p + s * 0.1} ${p + half} ${p + s * 0.15} Q${p + s} ${p + s * 0.1} ${p + s * 0.9} ${p + half * 0.6} Z" fill="white"/>`
      default:
        return `<circle cx="${p + half}" cy="${p + half}" r="${half}" fill="white"/>`
    }
  }

  private hexagonPoints(cx: number, cy: number, r: number): string {
    const pts: string[] = []
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2
      pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`)
    }
    return pts.join(' ')
  }

  private starPoints(cx: number, cy: number, outerR: number, innerR: number, points: number): string {
    const pts: string[] = []
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR
      const angle = (Math.PI / points) * i - Math.PI / 2
      pts.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`)
    }
    return pts.join(' ')
  }

  private escapeXml(s: string): string {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  }
}
