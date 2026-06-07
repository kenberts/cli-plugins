import { describe, it, expect } from 'vitest'
import { AnalyzerPlugin } from '../src/analyzer-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'analyzer', version: '1.0.0', config: {} }

describe('AnalyzerPlugin', () => {
  it('should analyze a simple file', async () => {
    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({
      files: [{ path: 'test.ts', content: 'const x = 1\nconst y = 2' }],
    })
    expect(result.success).toBe(true)
    expect(result.data.files[0].totalLines).toBe(2)
    expect(result.data.files[0].codeLines).toBe(2)
    expect(result.data.files[0].blankLines).toBe(0)
    expect(result.data.files[0].commentLines).toBe(0)
  })

  it('should count blank and comment lines', async () => {
    const content = [
      '// header comment',
      '',
      'const x = 1',
      '',
      '// inline note',
      'const y = 2',
    ].join('\n')

    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({ files: [{ path: 'test.ts', content }] })
    const file = result.data.files[0]
    expect(file.totalLines).toBe(6)
    expect(file.codeLines).toBe(2)
    expect(file.commentLines).toBe(2)
    expect(file.blankLines).toBe(2)
  })

  it('should detect TODO and FIXME markers', async () => {
    const content = [
      '// TODO: refactor this',
      'const x = 1',
      '// FIXME: this is broken',
      'const y = 2',
    ].join('\n')

    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({ files: [{ path: 'test.ts', content }] })
    const file = result.data.files[0]
    expect(file.markers).toHaveLength(2)
    expect(file.markers[0]).toMatchObject({ type: 'TODO', line: 1 })
    expect(file.markers[1]).toMatchObject({ type: 'FIXME', line: 3 })
  })

  it('should detect HACK, XXX, OPTIMIZE markers', async () => {
    const content = [
      '// HACK: workaround',
      '// XXX: fragile code',
      '// OPTIMIZE: slow path',
    ].join('\n')

    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({ files: [{ path: 'test.ts', content }] })
    expect(result.data.files[0].markers).toHaveLength(3)
    expect(result.data.files[0].markers.map((m: { type: string }) => m.type)).toEqual(['HACK', 'XXX', 'OPTIMIZE'])
  })

  it('should compute totals across multiple files', async () => {
    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({
      files: [
        { path: 'a.ts', content: '// comment\n\nconst x = 1' },
        { path: 'b.ts', content: 'const y = 2\n// TODO: clean' },
      ],
    })
    const totals = result.data.totals
    expect(totals.totalFiles).toBe(2)
    expect(totals.totalLines).toBe(5)
    expect(totals.codeLines).toBe(2)
    expect(totals.commentLines).toBe(2)
    expect(totals.blankLines).toBe(1)
    expect(totals.totalMarkers).toBe(1)
  })

  it('should reject missing files array', async () => {
    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({})
    expect(result.success).toBe(false)
    expect(result.error).toBe('Analysis requires files array with path and content')
  })

  it('should handle empty files array', async () => {
    const plugin = new AnalyzerPlugin(context)
    const result = await plugin.execute({ files: [] })
    expect(result.success).toBe(true)
    expect(result.data.files).toEqual([])
    expect(result.data.totals.totalFiles).toBe(0)
  })
})
