import { clamp } from "./helpers"

export function applyDenoise(imageData: ImageData): ImageData {

  const w = imageData.width
  const h = imageData.height

  const src = imageData.data
  const result = new ImageData(w, h)
  const dst = result.data

  const threshold = 18

  for (let y = 1; y < h - 1; y++) {

    for (let x = 1; x < w - 1; x++) {

      const idx = (y * w + x) * 4

      for (let c = 0; c < 3; c++) {

        const center = src[idx + c]

        let sum = center
        let count = 1

        for (let ky = -1; ky <= 1; ky++) {

          for (let kx = -1; kx <= 1; kx++) {

            if (kx === 0 && ky === 0)
              continue

            const n =
              ((y + ky) * w + (x + kx)) * 4 + c

            const value = src[n]

            if (Math.abs(value - center) < threshold) {

              sum += value
              count++

            }

          }

        }

        dst[idx + c] = clamp(sum / count)

      }

      dst[idx + 3] = src[idx + 3]

    }

  }

  return result

}