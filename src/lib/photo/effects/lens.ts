import { createCanvas, clamp } from "./helpers"

export function applyLensCorrection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strength = 0.015
) {

  const { canvas, ctx: tmp } = createCanvas(width, height)

  tmp.drawImage(ctx.canvas, 0, 0)

  const cx = width / 2
  const cy = height / 2

  ctx.clearRect(0, 0, width, height)

  for (let y = 0; y < height; y++) {

    for (let x = 0; x < width; x++) {

      const dx = (x - cx) / cx
      const dy = (y - cy) / cy

      const r2 = dx * dx + dy * dy

      const scale = 1 + strength * r2

      const sx = cx + dx * cx * scale
      const sy = cy + dy * cy * scale

      ctx.drawImage(
        canvas,
        sx,
        sy,
        1,
        1,
        x,
        y,
        1,
        1
      )

    }

  }

}
export function removeVignette(
  imageData: ImageData,
  strength = 0.25
) {

  const w = imageData.width
  const h = imageData.height

  const data = imageData.data

  const cx = w / 2
  const cy = h / 2

  const max =
    Math.sqrt(cx * cx + cy * cy)

  for (let y = 0; y < h; y++) {

    for (let x = 0; x < w; x++) {

      const dx = x - cx
      const dy = y - cy

      const dist =
        Math.sqrt(dx * dx + dy * dy) / max

      const gain =
        1 + dist * dist * strength

      const idx =
        (y * w + x) * 4

      data[idx] =
        clamp(data[idx] * gain)

      data[idx + 1] =
        clamp(data[idx + 1] * gain)

      data[idx + 2] =
        clamp(data[idx + 2] * gain)

    }

  }

}