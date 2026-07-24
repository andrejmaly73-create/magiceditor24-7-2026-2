import { OptimizeOptions, RenderResult } from "../types"
import { PhotoContext } from "./PhotoContext"
import { PhotoPipeline } from "./pipeline"

import { HDRFilter } from "../plugins/HDRFilter"
import { LightingFilter } from "../plugins/LightingFilter"
import { DenoiseFilter } from "../plugins/DenoiseFilter"
import { SharpenFilter } from "../plugins/SharpenFilter"
import { ReflectionFilter } from "../plugins/ReflectionFilter"

export class PhotoEngine {

  private pipeline = new PhotoPipeline()

  constructor() {

    this.pipeline.register(new HDRFilter())
    this.pipeline.register(new LightingFilter())
    this.pipeline.register(new DenoiseFilter())
    this.pipeline.register(new SharpenFilter())
    this.pipeline.register(new ReflectionFilter())

  }

  async optimize(
    canvas: HTMLCanvasElement,
    options: OptimizeOptions
  ): Promise<RenderResult> {

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true
    })

    if (!ctx) {
      throw new Error("Canvas context not available")
    }

    const imageData = ctx.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    )

    const context = new PhotoContext(
      canvas,
      ctx,
      imageData,
      options
    )

    await this.pipeline.execute(context)

    context.syncToCanvas()

    return {
      canvas: context.canvas,
      operations: context.operations
    }

  }

}