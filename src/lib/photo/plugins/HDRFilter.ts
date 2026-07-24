import { BaseFilter } from "./BaseFilter"
import { PhotoContext } from "../engine/context"
import { applyHDR } from "../filters/hdr"

export class HDRFilter extends BaseFilter {

  name = "HDR"

  enabled(context: PhotoContext): boolean {
    return context.options.hdr
  }

  protected process(context: PhotoContext): void {
    applyHDR(context.imageData.data)
  }

}