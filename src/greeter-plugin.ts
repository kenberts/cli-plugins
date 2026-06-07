import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

export class GreeterPlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const name = typeof input === 'string' ? input : 'World'
    const message = `Hello, ${name}!`
    this.log(message)
    return { success: true, data: { message } }
  }

  validate(input: unknown): boolean {
    return typeof input === 'string' || input === undefined
  }
}
