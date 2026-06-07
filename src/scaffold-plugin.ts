import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface ScaffoldFile {
  path: string
  content: string
}

interface ScaffoldTemplate {
  name: string
  description: string
  files: ScaffoldFile[]
}

interface ScaffoldInput {
  template: string
  projectName: string
  variables?: Record<string, string>
}

export class ScaffoldPlugin extends PluginBase {
  private templates = new Map<string, ScaffoldTemplate>()

  constructor(context: PluginContext) {
    super(context)
    this.registerBuiltins()
  }

  async execute(input: unknown): Promise<PluginResult> {
    const { template, projectName, variables = {} } = input as ScaffoldInput

    if (!template) {
      return { success: false, error: 'Template name is required' }
    }
    if (!projectName) {
      return { success: false, error: 'Project name is required' }
    }

    const tmpl = this.templates.get(template)
    if (!tmpl) {
      return { success: false, error: `Template not found: ${template}. Available: ${this.listTemplates().join(', ')}` }
    }

    const rendered = tmpl.files.map((f) => ({
      path: f.path.replace(/{{name}}/g, projectName),
      content: this.renderVars(f.content, { name: projectName, ...variables }),
    }))

    return { success: true, data: { files: rendered, total: rendered.length } }
  }

  registerTemplate(template: ScaffoldTemplate): void {
    this.templates.set(template.name, template)
  }

  listTemplates(): string[] {
    return Array.from(this.templates.keys())
  }

  private registerBuiltins(): void {
    this.registerTemplate({
      name: 'ts-lib',
      description: 'TypeScript library with vitest',
      files: [
        { path: '{{name}}/package.json', content: JSON.stringify({ name: '{{name}}', version: '0.1.0', type: 'module', scripts: { build: 'tsc', test: 'vitest run' } }, null, 2) },
        { path: '{{name}}/tsconfig.json', content: JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ESNext', strict: true, outDir: 'dist' } }, null, 2) },
        { path: '{{name}}/src/index.ts', content: 'export const greet = (name: string): string => `Hello, ${name}!`\n' },
        { path: '{{name}}/tests/index.test.ts', content: 'import { describe, it, expect } from \'vitest\'\nimport { greet } from \'../src/index.js\'\n\ndescribe(\'greet\', () => {\n  it(\'should greet by name\', () => {\n    expect(greet(\'World\')).toBe(\'Hello, World!\')\n  })\n})\n' },
      ],
    })

    this.registerTemplate({
      name: 'cli-app',
      description: 'Node.js CLI application',
      files: [
        { path: '{{name}}/package.json', content: JSON.stringify({ name: '{{name}}', version: '0.1.0', type: 'module', bin: { '{{name}}': './dist/index.js' } }, null, 2) },
        { path: '{{name}}/src/index.ts', content: '#!/usr/bin/env node\nconsole.log(\'Hello from {{name}}!\')\n' },
        { path: '{{name}}/README.md', content: '# {{name}}\n\nA CLI application.\n' },
      ],
    })
  }

  private renderVars(template: string, vars: Record<string, string>): string {
    return template.replace(/{{(\w+)}}/g, (_, key: string) => vars[key] ?? `{{${key}}}`)
  }
}
