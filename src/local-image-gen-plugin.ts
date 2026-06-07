import { PluginBase, PluginContext, PluginResult } from './plugin-base.js'

interface LocalImageGenInput {
  provider: 'comfyui' | 'a1111' | 'ollama'
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  steps?: number
  endpoint?: string
  model?: string
}

export class LocalImageGenPlugin extends PluginBase {
  constructor(context: PluginContext) {
    super(context)
  }

  async execute(input: unknown): Promise<PluginResult> {
    const cfg = input as LocalImageGenInput
    if (!cfg.provider) {
      return { success: false, error: 'Provider is required: comfyui, a1111, or ollama' }
    }
    if (!cfg.prompt) {
      return { success: false, error: 'Prompt is required' }
    }

    switch (cfg.provider) {
      case 'comfyui':
        return this.comfyui(cfg)
      case 'a1111':
        return this.a1111(cfg)
      case 'ollama':
        return this.ollamaVision(cfg)
      default:
        return { success: false, error: `Unknown provider: ${cfg.provider}` }
    }
  }

  private async comfyui(cfg: LocalImageGenInput): Promise<PluginResult> {
    const endpoint = cfg.endpoint ?? 'http://127.0.0.1:8188'
    try {
      const response = await fetch(`${endpoint}/prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cfg.prompt,
          extra_data: { extra_pnginfo: { workflow: {} } },
        }),
      })
      if (!response.ok) {
        return { success: false, error: `ComfyUI error: HTTP ${response.status}` }
      }
      const data = await response.json()
      return { success: true, data: { promptId: data.prompt_id, provider: 'comfyui', status: 'queued' } }
    } catch (err) {
      return { success: false, error: `Cannot connect to ComfyUI at ${endpoint}: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  private async a1111(cfg: LocalImageGenInput): Promise<PluginResult> {
    const endpoint = cfg.endpoint ?? 'http://127.0.0.1:7860'
    try {
      const response = await fetch(`${endpoint}/sdapi/v1/txt2img`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: cfg.prompt,
          negative_prompt: cfg.negativePrompt ?? '',
          width: cfg.width ?? 512,
          height: cfg.height ?? 512,
          steps: cfg.steps ?? 20,
        }),
      })
      if (!response.ok) {
        return { success: false, error: `A1111 error: HTTP ${response.status}` }
      }
      const data = await response.json()
      return {
        success: true,
        data: { images: data.images, provider: 'a1111', info: data.info ? JSON.parse(data.info) : undefined },
      }
    } catch (err) {
      return { success: false, error: `Cannot connect to A1111 at ${endpoint}: ${err instanceof Error ? err.message : String(err)}` }
    }
  }

  private async ollamaVision(cfg: LocalImageGenInput): Promise<PluginResult> {
    return {
      success: false,
      data: {
        note: 'Ollama does not support image generation, only vision (image understanding). Install ComfyUI or A1111 for local image generation.',
        alternatives: [
          { provider: 'comfyui', endpoint: 'http://127.0.0.1:8188', setup: 'pip install comfyui' },
          { provider: 'a1111', endpoint: 'http://127.0.0.1:7860', setup: 'git clone https://github.com/AUTOMATIC1111/stable-diffusion-webui' },
        ],
      },
    }
  }
}
