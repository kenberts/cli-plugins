# Documentation

## Plugins Overview

| Plugin | File | Tests | Coverage |
|--------|------|-------|----------|
| PluginBase | `src/plugin-base.ts` | 6 | Base class |
| GreeterPlugin | `src/greeter-plugin.ts` | 5 | 100% |
| FilePlugin | `src/file-plugin.ts` | 7 | 100% |
| PipelinePlugin | `src/pipeline-plugin.ts` | 6 | 100% |
| AnalyzerPlugin | `src/analyzer-plugin.ts` | 7 | 100% |
| CachePlugin | `src/cache-plugin.ts` | 8 | 100% |
| TemplatePlugin | `src/template-plugin.ts` | 6 | 100% |
| ValidatorPlugin | `src/validator-plugin.ts` | 8 | 100% |
| ApiPlugin | `src/api-plugin.ts` | 3 | Network-dependent |
| ScaffoldPlugin | `src/scaffold-plugin.ts` | 8 | 100% |

## Architecture

All plugins extend `PluginBase` and follow the contract:

```
execute(input: unknown) → Promise<{ success, data?, error? }>
```

Errors are returned as `{ success: false, error: string }` — never thrown.

## Adding a New Plugin

1. Create `src/my-plugin.ts` extending `PluginBase`
2. Add export to `src/index.ts`
3. Create `tests/my-plugin.test.ts`
4. Run `npx vitest run && npx tsc --noEmit`
5. Invoke `@code-review` to audit
