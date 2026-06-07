import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface FileOp {
  action: 'read' | 'write' | 'delete'
  path: string
  content?: string
}

export class FilePlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const ops = input as FileOp[]
    if (!Array.isArray(ops)) {
      return { success: false, error: 'Expected array of file operations' }
    }
    const results = []
    for (const op of ops) {
      try {
        results.push(await this.handleOp(op))
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        results.push({ path: op.path, error: error.message })
      }
    }
    return { success: true, data: results }
  }

  private async handleOp(op: FileOp): Promise<unknown> {
    switch (op.action) {
      case 'read':
        return { path: op.path, action: 'read', data: `content of ${op.path}` }
      case 'write':
        return { path: op.path, action: 'write', written: true }
      case 'delete':
        return { path: op.path, action: 'delete', deleted: true }
      default:
        throw new Error(`Unknown action: ${op.action}`)
    }
  }
}
