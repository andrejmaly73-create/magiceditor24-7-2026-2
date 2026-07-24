import { BaseFilter } from "./BaseFilter"
import { PhotoContext } from "../engine/context"
import { applyDenoise } from "../effects/denoise"

export class DenoiseFilter extends BaseFilter {

  name = "Denoise"

  enabled(context: PhotoContext): boolean {
    return context.options.denoise
  }

  protected process(context: PhotoContext): void {
    context.imageData =
      applyDenoise(context.imageData)
  }

}