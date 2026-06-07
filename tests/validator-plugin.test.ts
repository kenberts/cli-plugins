import { describe, it, expect } from 'vitest'
import { ValidatorPlugin } from '../src/validator-plugin.js'
import type { PluginContext } from '../src/plugin-base.js'

const context: PluginContext = { name: 'validator', version: '1.0.0', config: {} }

describe('ValidatorPlugin', () => {
  it('should validate correct data', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { name: { type: 'string', required: true } } },
      data: { name: 'Alice' },
    })
    expect(result.success).toBe(true)
  })

  it('should reject missing required field', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { name: { type: 'string', required: true } } },
      data: {},
    })
    expect(result.success).toBe(false)
    expect(result.data.errors[0].message).toBe('name is required')
  })

  it('should reject wrong type', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { age: { type: 'number' } } },
      data: { age: 'twenty' },
    })
    expect(result.success).toBe(false)
    expect(result.data.errors[0].message).toContain('must be of type number')
  })

  it('should validate numeric min/max', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { age: { type: 'number', min: 0, max: 150 } } },
      data: { age: -1 },
    })
    expect(result.success).toBe(false)
    expect(result.data.errors[0].message).toBe('age must be >= 0')
  })

  it('should validate string pattern', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { email: { type: 'string', pattern: '^\\S+@\\S+\\.\\S+$' } } },
      data: { email: 'invalid' },
    })
    expect(result.success).toBe(false)
    expect(result.data.errors[0].message).toContain('pattern')
  })

  it('should validate enum values', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { role: { type: 'string', enum: ['admin', 'user'] } } },
      data: { role: 'guest' },
    })
    expect(result.success).toBe(false)
    expect(result.data.errors[0].message).toContain('admin, user')
  })

  it('should validate arrays', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({
      schema: { fields: { tags: { type: 'array' } } },
      data: { tags: ['a', 'b'] },
    })
    expect(result.success).toBe(true)
  })

  it('should reject missing schema fields', async () => {
    const plugin = new ValidatorPlugin(context)
    const result = await plugin.execute({ schema: {}, data: {} })
    expect(result.success).toBe(false)
    expect(result.error).toBe('Schema must have fields defined')
  })
})
