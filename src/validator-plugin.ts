import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

type RuleType = 'string' | 'number' | 'boolean' | 'array' | 'object'

interface FieldRule {
  type: RuleType
  required?: boolean
  min?: number
  max?: number
  pattern?: string
  enum?: unknown[]
}

interface Schema {
  fields: Record<string, FieldRule>
}

interface ValidationInput {
  schema: Schema
  data: Record<string, unknown>
}

interface ValidationError {
  field: string
  message: string
}

export class ValidatorPlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { schema, data } = input as ValidationInput
    if (!schema?.fields) {
      return { success: false, error: 'Schema must have fields defined' }
    }
    if (!data || typeof data !== 'object') {
      return { success: false, error: 'Data must be an object' }
    }

    const errors: ValidationError[] = []
    for (const [field, rule] of Object.entries(schema.fields)) {
      const value = data[field]
      this.validateField(field, rule, value, errors)
    }

    if (errors.length > 0) {
      return { success: false, data: { errors } }
    }
    return { success: true, data: { valid: true } }
  }

  private validateField(field: string, rule: FieldRule, value: unknown, errors: ValidationError[]): void {
    if (value === undefined || value === null) {
      if (rule.required) {
        errors.push({ field, message: `${field} is required` })
      }
      return
    }

    const actualType = Array.isArray(value) ? 'array' : typeof value
    if (actualType !== rule.type) {
      errors.push({ field, message: `${field} must be of type ${rule.type}, got ${actualType}` })
      return
    }

    if (rule.min !== undefined && typeof value === 'number' && value < rule.min) {
      errors.push({ field, message: `${field} must be >= ${rule.min}` })
    }

    if (rule.max !== undefined && typeof value === 'number' && value > rule.max) {
      errors.push({ field, message: `${field} must be <= ${rule.max}` })
    }

    if (rule.pattern && typeof value === 'string' && !new RegExp(rule.pattern).test(value)) {
      errors.push({ field, message: `${field} does not match pattern ${rule.pattern}` })
    }

    if (rule.enum && !rule.enum.includes(value)) {
      errors.push({ field, message: `${field} must be one of ${rule.enum.join(', ')}` })
    }
  }
}
