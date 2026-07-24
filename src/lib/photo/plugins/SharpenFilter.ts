import { BaseFilter } from "./BaseFilter"
import { PhotoContext } from "../engine/context"
import { applySharpen } from "../effects/sharpen"

export class SharpenFilter extends BaseFilter {

  name = "Sharpen"

  enabled(context: PhotoContext): boolean {
    return context.options.sharpen
  }

  protected process(context: PhotoContext): void {
    context.imageData =
      applySharpen(context.imageData)
  }

}