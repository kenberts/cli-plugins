export interface PluginContext {
  name: string
  version: string
  config: Record<string, unknown>
}

export interface PluginResult {
  success: boolean
  data?: unknown
  error?: string
}

export abstract class PluginBase {
  protected context: PluginContext

  constructor(context: PluginContext) {
    this.context = context
  }

  abstract execute(input: unknown): Promise<PluginResult>

  get name(): string {
    return this.context.name
  }

  log(message: string): void {
    console.log(`[${this.context.name}] ${message}`)
  }

  validate(input: unknown): boolean {
    return input !== null && input !== undefined
  }

  handleError(error: Error): PluginResult {
    this.log(`Error: ${error.message}`)
    return { success: false, error: error.message }
  }
}
