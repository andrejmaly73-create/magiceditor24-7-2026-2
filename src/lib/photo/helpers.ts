export function clamp(v: number): number {
  return Math.max(0, Math.min(255, v))
}

export function luminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

export function createCanvas(
  w: number,
  h: number
): {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
} {

  const canvas = document.createElement("canvas")

  canvas.width = w
  canvas.height = h

  const ctx = canvas.getContext("2d", {
    willReadFrequently: true
  })!

  return { canvas, ctx }

}