import { BaseFilter } from "./BaseFilter"
import { PhotoContext } from "../engine/context"
import { applyLightingEnhancement } from "../filters/lighting"

export class LightingFilter extends BaseFilter {

  name = "Lighting"

  enabled(context: PhotoContext): boolean {
    return context.options.lighting
  }

  protected process(context: PhotoContext): void {
    context.imageData =
      applyLightingEnhancement(context.imageData)
  }

}