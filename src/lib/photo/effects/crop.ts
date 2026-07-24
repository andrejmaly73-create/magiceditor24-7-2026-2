export function applySmartCrop(
  canvas: HTMLCanvasElement,
  percent = 0.03
): HTMLCanvasElement {

  const w = canvas.width
  const h = canvas.height

  const cropX = Math.round(w * percent)
  const cropY = Math.round(h * percent)

  const out = document.createElement("canvas")

  out.width = w - cropX * 2
  out.height = h - cropY * 2

  const ctx = out.getContext("2d")!

  ctx.drawImage(

    canvas,

    cropX,
    cropY,

    out.width,
    out.height,

    0,
    0,

    out.width,
    out.height

  )

  return out

}