import { BaseFilter } from "./BaseFilter"
import { PhotoContext } from "../engine/context"
import { applyReflectionRemoval } from "../effects/reflection"

export class ReflectionFilter extends BaseFilter {

  name = "Reflection"

  enabled(context: PhotoContext): boolean {
    return context.options.reflections
  }

  protected process(context: PhotoContext): void {
    context.imageData =
      applyReflectionRemoval(context.imageData)
  }

}