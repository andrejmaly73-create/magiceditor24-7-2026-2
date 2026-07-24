import { StampRegion } from "./stamps"
import { clamp } from "./helpers"

export function inpaintRegions(
  imageData: ImageData,
  regions: StampRegion[],
  padding = 6
): ImageData {

  const w = imageData.width
  const h = imageData.height

  const data = imageData.data

  for (const region of regions) {

    const x0 = Math.max(0, region.x - padding)
    const y0 = Math.max(0, region.y - padding)

    const x1 = Math.min(w - 1, region.x + region.width + padding)
    const y1 = Math.min(h - 1, region.y + region.height + padding)

    for (let y = region.y; y < region.y + region.height; y++) {

      for (let x = region.x; x < region.x + region.width; x++) {

        let rs = 0
        let gs = 0
        let bs = 0
        let count = 0

        for (let yy = y0; yy <= y1; yy++) {

          for (let xx = x0; xx <= x1; xx++) {

            if (
              xx >= region.x &&
              xx < region.x + region.width &&
              yy >= region.y &&
              yy < region.y + region.height
            ) {
              continue
            }

            const i = (yy * w + xx) * 4

            rs += data[i]
            gs += data[i + 1]
            bs += data[i + 2]

            count++

          }

        }

        if (count === 0)
          continue

        const idx = (y * w + x) * 4

        data[idx] = clamp(rs / count)
        data[idx + 1] = clamp(gs / count)
        data[idx + 2] = clamp(bs / count)

      }

    }

  }

  return imageData

}