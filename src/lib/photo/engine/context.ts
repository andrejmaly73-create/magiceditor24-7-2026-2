// src/lib/photo/engine/context.ts

import { OptimizeOptions } from "../types"

export interface IPhotoContext {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  imageData: ImageData
  options: OptimizeOptions
  operations: string[]
}
import type { PhotoContext } from "./PhotoContext"

export interface PhotoFilter {
  name: string
  enabled(context: PhotoContext): boolean
  execute(context: PhotoContext): void | Promise<void>
}