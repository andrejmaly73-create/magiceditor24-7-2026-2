import { clamp } from "./helpers"

export function applyReflectionRemoval(
  imageData: ImageData,
  threshold = 235,
  strength = 0.55
): ImageData {

  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {

    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    const brightness = (r + g + b) / 3

    if (brightness > threshold) {

      const factor =
        1 - ((brightness - threshold) / (255 - threshold)) * strength

      const avg = brightness

      r = avg + (r - avg) * factor
      g = avg + (g - avg) * factor
      b = avg + (b - avg) * factor

      data[i] = clamp(r)
      data[i + 1] = clamp(g)
      data[i + 2] = clamp(b)

    }

  }

  return imageData

}