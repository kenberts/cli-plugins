import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'
import { GreeterPlugin } from './greeter-plugin.js'

export class PipelinePlugin extends PluginBase {
  private plugins: Map<string, PluginBase> = new Map()

  constructor(context: PluginContext) {
    super(context)
    this.register('greeter', new GreeterPlugin(context))
  }

  register(name: string, plugin: PluginBase): void {
    this.plugins.set(name, plugin)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const pipeline = input as { steps: Array<{ plugin: string; input: unknown }> }
    if (!pipeline?.steps) {
      return { success: false, error: 'Pipeline requires steps array' }
    }
    const results = []
    for (const step of pipeline.steps) {
      const plugin = this.plugins.get(step.plugin)
      if (!plugin) {
        results.push({ plugin: step.plugin, error: `Plugin not found: ${step.plugin}` })
        continue
      }
      const result = await plugin.execute(step.input)
      results.push({ plugin: step.plugin, result })
    }
    return { success: true, data: results }
  }
}
