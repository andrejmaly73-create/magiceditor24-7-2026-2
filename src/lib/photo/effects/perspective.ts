import { createCanvas } from "./helpers"

export function applyPerspectiveCorrection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  amount = 0.04
) {

  const { canvas, ctx: tmp } = createCanvas(width, height)

  tmp.drawImage(ctx.canvas, 0, 0)

  ctx.clearRect(0, 0, width, height)

  const centerX = width / 2

  for (let y = 0; y < height; y++) {

    const t = y / height

    // horná časť sa koriguje viac ako spodná
    const scale = 1 - amount * (1 - t)

    const rowWidth = width * scale
    const offsetX = (width - rowWidth) / 2

    ctx.drawImage(
      canvas,
      0,
      y,
      width,
      1,
      offsetX,
      y,
      rowWidth,
      1
    )

  }

}