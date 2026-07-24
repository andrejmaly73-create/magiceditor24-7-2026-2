import { PhotoContext } from "../engine/PhotoContext"
import { OptimizeOptions } from "../types"

export class PhotoContext implements IPhotoContext {

  public operations: string[] = []

  constructor(
    public canvas: HTMLCanvasElement,
    public ctx: CanvasRenderingContext2D,
    public imageData: ImageData,
    public options: OptimizeOptions
  ) {}

  syncToCanvas(): void {
    this.ctx.putImageData(this.imageData, 0, 0)
  }

  syncFromCanvas(): void {
    this.imageData = this.ctx.getImageData(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    )
  }

  addOperation(name: string): void {
    this.operations.push(name)
  }

  clearOperations(): void {
    this.operations = []
  }

}