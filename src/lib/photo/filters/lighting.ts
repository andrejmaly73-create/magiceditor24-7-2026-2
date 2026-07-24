import { clamp, luminance } from "../helpers"

export function applyLightingEnhancement(
  imageData: ImageData,
  strength = 0.18
): ImageData {

  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {

    const lum = luminance(
      data[i],
      data[i + 1],
      data[i + 2]
    )

    // zosvetľujeme iba tmavšie pixely
    if (lum < 170) {

      const gain =
        1 + (1 - lum / 170) * strength

      data[i] = clamp(data[i] * gain)
      data[i + 1] = clamp(data[i + 1] * gain)
      data[i + 2] = clamp(data[i + 2] * gain)

    }

  }

  return imageData

}