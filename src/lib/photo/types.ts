export interface OptimizeOptions {
  denoise: boolean
  perspective: boolean
  lens: boolean
  exposure: boolean
  whitebalance: boolean
  hdr: boolean
  sharpen: boolean
  reflections: boolean
  declutter: boolean
  lighting: boolean
  upscale: boolean
  crop: boolean
  stamps: boolean
  staging: boolean
}

export interface RenderResult {
  canvas: HTMLCanvasElement
  operations: string[]
}