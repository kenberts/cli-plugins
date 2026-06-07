import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

export interface AnalysisInput {
  files: Array<{ path: string; content: string }>
}

export interface FileAnalysis {
  path: string
  totalLines: number
  codeLines: number
  commentLines: number
  blankLines: number
  markers: Array<{ type: string; line: number; text: string }>
}

export class AnalyzerPlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const analysis = input as AnalysisInput
    if (!analysis?.files || !Array.isArray(analysis.files)) {
      return { success: false, error: 'Analysis requires files array with path and content' }
    }

    const results = analysis.files.map((f) => this.analyzeFile(f.path, f.content))
    const totals = this.summarize(results)
    return { success: true, data: { files: results, totals } }
  }

  private analyzeFile(path: string, content: string): FileAnalysis {
    const lines = content.split('\n')
    const totalLines = lines.length
    let codeLines = 0
    let commentLines = 0
    let blankLines = 0
    const markers: FileAnalysis['markers'] = []

    const markerRegex = /\b(TODO|FIXME|HACK|XXX|OPTIMIZE)\b/i

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim()

      if (line === '') {
        blankLines++
      } else if (line.startsWith('//') || line.startsWith('*') || line.startsWith('/*')) {
        commentLines++
      } else {
        codeLines++
      }

      const match = line.match(markerRegex)
      if (match) {
        markers.push({ type: match[1].toUpperCase(), line: i + 1, text: line.trim() })
      }
    }

    return { path, totalLines, codeLines, commentLines, blankLines, markers }
  }

  private summarize(files: FileAnalysis[]) {
    const totalFiles = files.length
    const totalLines = files.reduce((sum, f) => sum + f.totalLines, 0)
    const codeLines = files.reduce((sum, f) => sum + f.codeLines, 0)
    const commentLines = files.reduce((sum, f) => sum + f.commentLines, 0)
    const blankLines = files.reduce((sum, f) => sum + f.blankLines, 0)
    const totalMarkers = files.reduce((sum, f) => sum + f.markers.length, 0)
    return { totalFiles, totalLines, codeLines, commentLines, blankLines, totalMarkers }
  }
}
