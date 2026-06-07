import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface TemplateInput {
  template: string
  variables: Record<string, string | number | boolean>
}

export class TemplatePlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { template, variables } = input as TemplateInput
    if (typeof template !== 'string') {
      return { success: false, error: 'Template must be a string' }
    }
    if (!variables || typeof variables !== 'object') {
      return { success: false, error: 'Variables must be a record of key-value pairs' }
    }

    const result = this.render(template, variables)
    return { success: true, data: { result } }
  }

  private render(template: string, variables: Record<string, string | number | boolean>): string {
    return template.replace(/{{(\w+)}}/g, (_, key: string) => {
      if (key in variables) {
        return String(variables[key])
      }
      return `{{${key}}}`
    })
  }
}
