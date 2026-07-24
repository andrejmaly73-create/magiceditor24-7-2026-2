import { clamp } from "../helpers"

export function applyHDR(
  data: Uint8ClampedArray,
  strength = 1.0
) {

  for (let i = 0; i < data.length; i += 4) {

    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    // ---------- Shadow Recovery ----------

    const shadowBoost = 28 * strength

    if (r < 110)
      r += shadowBoost * (1 - r / 110)

    if (g < 110)
      g += shadowBoost * (1 - g / 110)

    if (b < 110)
      b += shadowBoost * (1 - b / 110)

    // ---------- Highlight Compression ----------

    if (r > 200)
      r = 200 + (r - 200) * 0.55

    if (g > 200)
      g = 200 + (g - 200) * 0.55

    if (b > 200)
      b = 200 + (b - 200) * 0.55

    // ---------- Midtone Contrast ----------

    r = ((r - 128) * 1.08) + 128
    g = ((g - 128) * 1.08) + 128
    b = ((b - 128) * 1.08) + 128

    data[i] = clamp(r)
    data[i + 1] = clamp(g)
    data[i + 2] = clamp(b)

  }

}