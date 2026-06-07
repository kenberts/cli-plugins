# cli-plugins

Colección de plugins para OpenCode — componentes modulares con interfaz `execute(input) → PluginResult`.

## Plugins

| Plugin | Descripción |
|--------|-------------|
| `PluginBase` | Clase abstracta base con log, validación y manejo de errores |
| `GreeterPlugin` | Saluda con nombre personalizado |
| `FilePlugin` | Operaciones de archivo: read/write/delete |
| `PipelinePlugin` | Orquesta múltiples plugins en steps secuenciales |
| `AnalyzerPlugin` | Análisis de código: conteo de líneas, detección de TODO/FIXME |
| `CachePlugin` | Caché en memoria con TTL y evicción LRU |
| `TemplatePlugin` | Renderizado de templates con `{{variable}}` |
| `ValidatorPlugin` | Validación de datos contra esquemas (tipo, min/max, pattern, enum) |
| `ApiPlugin` | Cliente HTTP con retry exponencial |
| `ScaffoldPlugin` | Scaffolding de proyectos (`ts-lib`, `cli-app`) |

## API

```typescript
interface PluginResult {
  success: boolean
  data?: unknown
  error?: string
}

abstract class PluginBase {
  abstract execute(input: unknown): Promise<PluginResult>
  validate(input: unknown): boolean
  handleError(error: Error): PluginResult
  log(message: string): void
}
```

## Uso

```typescript
import { GreeterPlugin, PipelinePlugin } from 'cli-plugins'

const ctx = { name: 'app', version: '1.0.0', config: {} }
const greet = new GreeterPlugin(ctx)
const result = await greet.execute('World')
// { success: true, data: { message: 'Hello, World!' } }
```

## Desarrollo

```bash
npm install           # instalar dependencias
npx vitest run        # ejecutar tests
npx tsc --noEmit      # typecheck
npx vitest --coverage # cobertura
```

## Tests

10 test files, 64 tests, todos en `tests/*.test.ts` con vitest.

## Arquitectura Multi-Agente

Cada agente puede delegar a sub-agentes vía `@agent-name`:

- `@plugin-dev` → orquesta: architect → code-reviewer → tester → refactorer
- `@code-review` → bugs → debugger, calidad → refactorer, cobertura → tester
- `@tester` → fallos → debugger, revisión → code-review
