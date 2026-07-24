import { clamp } from "./helpers"

export function applySharpen(
  imageData: ImageData,
  amount = 0.65
): ImageData {

  const w = imageData.width
  const h = imageData.height

  const src = imageData.data

  const result = new ImageData(w, h)
  const dst = result.data

  // ---------- Blur pass ----------

  const blur = new Uint8ClampedArray(src.length)

  for (let y = 1; y < h - 1; y++) {

    for (let x = 1; x < w - 1; x++) {

      const idx = (y * w + x) * 4

      for (let c = 0; c < 3; c++) {

        let sum = 0

        for (let ky = -1; ky <= 1; ky++) {

          for (let kx = -1; kx <= 1; kx++) {

            const n =
              ((y + ky) * w + (x + kx)) * 4 + c

            sum += src[n]

          }

        }

        blur[idx + c] = sum / 9

      }

      blur[idx + 3] = src[idx + 3]

    }

  }

  // ---------- Unsharp ----------

  for (let i = 0; i < src.length; i += 4) {

    dst[i] =
      clamp(src[i] + (src[i] - blur[i]) * amount)

    dst[i + 1] =
      clamp(src[i + 1] + (src[i + 1] - blur[i + 1]) * amount)

    dst[i + 2] =
      clamp(src[i + 2] + (src[i + 2] - blur[i + 2]) * amount)

    dst[i + 3] = src[i + 3]

  }

  return result

}